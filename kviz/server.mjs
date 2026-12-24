// Rodinný kvíz: jednorázová hra ve stylu Kahootu. Bez závislostí, jen Node.js ≥ 22.
//
// Moderátor (televize / notebook) ukáže QR kód, hráči na mobilu zadají jméno. Moderátor pouští otázky,
// hráči odpovídají na mobilu (otázku i obrázek vidí i tam, takže jde hrát i na dálku), po každé otázce je
// vyhodnocení a pořadí, na konci stupně vítězů.
//
// Otázky a obrázky se NEDÁVAJÍ do repa (je veřejné): moderátor je vytvoří nebo nahraje v editoru na své
// obrazovce a server je uloží do DATA_DIR (PVC). Bez nahraných otázek hra nabídne ukázkovou sadu ukazka.json.
//
// Proměnné prostředí:
//   PORT=8082, DATA_DIR=./data, BASE=/kviz (cesta, pod kterou hra běží; Ingress prefix nestříhá),
//   HESLO (heslo moderátora; bez něj si heslo nastaví první, kdo otevře moderátorskou obrazovku),
//   WEB_DIR=./web, UKAZKA=./ukazka.json
//
// Komunikace: hráč i moderátor drží otevřené GET <BASE>/api/udalosti (Server-Sent Events) a dostávají celý stav
// po každé změně; akce posílají jako POST s JSON. Hráč se pozná podle tajného tokenu (localStorage), takže když
// mobil zhasne nebo se obnoví stránka, vrátí se do hry se svými body.
import http from 'node:http';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, statSync, createReadStream } from 'node:fs';
import { join, resolve, extname, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8082;
const DATA_DIR = resolve(process.env.DATA_DIR || join(HERE, 'data'));
const BASE = ('/' + (process.env.BASE ?? '/kviz').replace(/^\/+|\/+$/g, '')).replace(/^\/$/, '');
const WEB_DIR = resolve(process.env.WEB_DIR || join(HERE, 'web'));
const UKAZKA = resolve(process.env.UKAZKA || join(HERE, 'ukazka.json'));
const ENV_HESLO = process.env.HESLO || '';

const ODPOCET_MS = 3000;          // „Připrav se…“ před každou otázkou (otázka už je vidět, odpovědi ještě ne)
const VYCHOZI_CAS = 20;           // sekund na otázku, když otázka neřekne jinak
const MAX_HRACU = 60;
const MAX_TELO = 200 * 1024, MAX_OBRAZEK = 4 * 1024 * 1024, MAX_BALICEK = 40 * 1024 * 1024;

const OBRAZKY = join(DATA_DIR, 'obrazky');
mkdirSync(OBRAZKY, { recursive: true });
const OTAZKY_FILE = join(DATA_DIR, 'otazky.json'), HESLO_FILE = join(DATA_DIR, 'heslo'), STAV_FILE = join(DATA_DIR, 'hra.json');

const zapisJson = (f, o) => { writeFileSync(f + '.tmp', JSON.stringify(o)); renameSync(f + '.tmp', f); };
const ctiJson = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };

/* ---------------- otázky ---------------- */
const OBR_RE = /^[a-f0-9]{24}\.(jpg|png|webp|gif)$/;
const jeUrl = (s) => /^https:\/\/[^\s"'<>]+$/i.test(s);

// Zkontroluje a uklidí sadu otázek. Vrací { sada, chyby }.
function cistaSada(vstup) {
  const chyby = [];
  const nazev = String(vstup?.nazev || 'Rodinný kvíz').slice(0, 80);
  const otazky = [];
  (Array.isArray(vstup?.otazky) ? vstup.otazky : []).forEach((o, i) => {
    const text = String(o?.text || '').trim().slice(0, 300);
    const moznosti = (Array.isArray(o?.moznosti) ? o.moznosti : []).map((m) => String(m ?? '').trim().slice(0, 120)).filter(Boolean).slice(0, 4);
    let spravne = (Array.isArray(o?.spravne) ? o.spravne : [o?.spravne]).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < moznosti.length);
    spravne = [...new Set(spravne)].sort();
    const obr = String(o?.obrazek || '');
    const obrazek = OBR_RE.test(obr) || jeUrl(obr) ? obr : '';
    const cas = Math.min(120, Math.max(5, Math.round(Number(o?.cas) || VYCHOZI_CAS)));
    if (!text) { chyby.push(`otázka ${i + 1}: chybí text`); return; }
    if (moznosti.length < 2) { chyby.push(`otázka ${i + 1}: potřebuje aspoň 2 možnosti`); return; }
    if (!spravne.length) { chyby.push(`otázka ${i + 1}: není označená správná odpověď`); return; }
    otazky.push({ text, obrazek, moznosti, spravne, cas });
  });
  return { sada: { nazev, otazky }, chyby };
}
let sada = cistaSada(ctiJson(OTAZKY_FILE) || ctiJson(UKAZKA) || {}).sada;
const ukazkova = () => !existsSync(OTAZKY_FILE);

/* ---------------- heslo moderátora ---------------- */
const hashHesla = (h, sul) => scryptSync(String(h), sul, 32).toString('hex');
function hesloNastaveno() { return !!ENV_HESLO || existsSync(HESLO_FILE); }
function overHeslo(h) {
  if (ENV_HESLO) { const a = Buffer.from(String(h)), b = Buffer.from(ENV_HESLO); return a.length === b.length && timingSafeEqual(a, b); }
  const z = ctiJson(HESLO_FILE); if (!z) return false;
  const a = Buffer.from(hashHesla(h, z.sul), 'hex'), b = Buffer.from(z.hash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}
const relaceModeratora = new Set();      // tokeny přihlášených moderátorských obrazovek (po restartu se přihlásí znovu)

/* ---------------- hra ---------------- */
// faze: 'lobby' → 'otazka' → 'odhaleni' → 'poradi' → 'otazka' … → 'konec'
let hra = {
  faze: 'lobby', index: -1, start: 0, konec: 0,
  hraci: new Map(),            // token → { id, jmeno, body, serie, odpovedi: { [index]: { volba, ms, body, spravne } }, pripojen }
  otazky: null,                // kopie sady v okamžiku startu hry (úprava otázek běžící hru nerozbije)
  predchoziPoradi: new Map(),  // id → pořadí před poslední otázkou (šipky nahoru/dolů)
};
let casovac = null;

function ulozHru() {
  zapisJson(STAV_FILE, {
    faze: hra.faze, index: hra.index, start: hra.start, konec: hra.konec, otazky: hra.otazky, nazev: hra.nazev,
    hraci: [...hra.hraci].map(([t, h]) => [t, { ...h, pripojen: 0 }]),
    predchoziPoradi: [...hra.predchoziPoradi],
  });
}
(function nactiHru() {
  const z = ctiJson(STAV_FILE); if (!z) return;
  hra.faze = z.faze; hra.index = z.index; hra.start = z.start; hra.konec = z.konec; hra.otazky = z.otazky; hra.nazev = z.nazev;
  hra.hraci = new Map(z.hraci || []); hra.predchoziPoradi = new Map(z.predchoziPoradi || []);
  // otázka přerušená restartem serveru se rovnou vyhodnotí
  if (hra.faze === 'otazka') hra.faze = 'odhaleni';
})();

const otazka = () => (hra.otazky || [])[hra.index];
const seznamHracu = () => [...hra.hraci.values()];
function poradi() {
  const s = seznamHracu().sort((a, b) => b.body - a.body || a.jmeno.localeCompare(b.jmeno, 'cs'));
  let misto = 0, posledni = null;
  return s.map((h, i) => { if (h.body !== posledni) { misto = i + 1; posledni = h.body; } return { id: h.id, jmeno: h.jmeno, body: h.body, misto, serie: h.serie }; });
}

function body(ms, cas, serie) {
  // Kahoot: 1000 bodů za okamžitou odpověď, 500 za odpověď na poslední chvíli; navíc 100 za každou další
  // správnou odpověď v řadě (nejvýš +500).
  const zaklad = Math.round(1000 * (1 - Math.min(1, ms / (cas * 1000)) / 2));
  return zaklad + Math.min(500, 100 * Math.max(0, serie - 1));
}

function spustOtazku(index) {
  clearTimeout(casovac);
  hra.predchoziPoradi = new Map(poradi().map((p) => [p.id, p.misto]));
  hra.index = index; hra.faze = 'otazka';
  hra.start = Date.now() + ODPOCET_MS;
  hra.konec = hra.start + otazka().cas * 1000;
  casovac = setTimeout(ukonciOtazku, hra.konec - Date.now() + 300);
  zmena();
}
function ukonciOtazku() {
  if (hra.faze !== 'otazka') return;
  clearTimeout(casovac);
  hra.faze = 'odhaleni';
  hra.konec = Math.min(hra.konec, Date.now());
  for (const h of hra.hraci.values()) if (!h.odpovedi[hra.index]) h.serie = 0;   // kdo neodpověděl, přichází o sérii
  zmena();
}
function odpovez(h, volba) {
  const o = otazka(), ted = Date.now();
  if (hra.faze !== 'otazka' || !o) return 'otázka už skončila';
  if (ted < hra.start - 200) return 'ještě ne';
  if (ted > hra.konec + 500) return 'pozdě';
  if (h.odpovedi[hra.index]) return 'už odpovězeno';
  if (!Number.isInteger(volba) || volba < 0 || volba >= o.moznosti.length) return 'neplatná volba';
  const ms = Math.max(0, ted - hra.start), spravne = o.spravne.includes(volba);
  h.serie = spravne ? h.serie + 1 : 0;
  const ziskano = spravne ? body(ms, o.cas, h.serie) : 0;
  h.body += ziskano;
  h.odpovedi[hra.index] = { volba, ms, body: ziskano, spravne };
  // když už odpověděli všichni připojení hráči, není na co čekat
  const aktivni = seznamHracu().filter((x) => x.pripojen > 0 || x.odpovedi[hra.index]);
  if (aktivni.length && aktivni.every((x) => x.odpovedi[hra.index])) { clearTimeout(casovac); casovac = setTimeout(ukonciOtazku, 800); }
  zmena();
  return null;
}

/* ---------------- stav pro klienty ---------------- */
function verejnaOtazka(proModeratora) {
  const o = otazka(); if (!o) return null;
  const odhalit = hra.faze !== 'otazka' || proModeratora === 'vse';
  const q = { cislo: hra.index + 1, pocet: hra.otazky.length, text: o.text, obrazek: o.obrazek, moznosti: o.moznosti, cas: o.cas, start: hra.start, konec: hra.konec };
  if (odhalit) {
    q.spravne = o.spravne;
    q.rozlozeni = o.moznosti.map((_, i) => seznamHracu().filter((h) => h.odpovedi[hra.index]?.volba === i).length);
  }
  return q;
}
function stavModeratora() {
  const por = poradi();
  return {
    kdo: 'moderator', ted: Date.now(), faze: hra.faze, nazev: (hra.otazky && hra.nazev) || sada.nazev,
    pocetOtazek: (hra.otazky || sada.otazky).length, ukazkova: ukazkova(),
    otazka: verejnaOtazka(), odpovedelo: hra.index >= 0 ? seznamHracu().filter((h) => h.odpovedi[hra.index]).length : 0,
    hraci: seznamHracu().map((h) => ({ id: h.id, jmeno: h.jmeno, body: h.body, pripojen: h.pripojen > 0, odpovedel: !!h.odpovedi[hra.index] })),
    poradi: por.map((p) => ({ ...p, predtim: hra.predchoziPoradi.get(p.id) || null, ziskano: hra.hraci.get(tokenPodleId(p.id))?.odpovedi[hra.index]?.body ?? 0 })),
  };
}
function tokenPodleId(id) { for (const [t, h] of hra.hraci) if (h.id === id) return t; return null; }
function stavHrace(token) {
  const h = hra.hraci.get(token);
  if (!h) return { kdo: 'hrac', ted: Date.now(), faze: 'neznamy' };
  const por = poradi(), ja = por.find((p) => p.id === h.id);
  const o = verejnaOtazka();
  const s = {
    kdo: 'hrac', ted: Date.now(), faze: hra.faze, nazev: hra.nazev || sada.nazev, otazka: o, pocetHracu: por.length,
    ja: { jmeno: h.jmeno, body: h.body, misto: ja?.misto, serie: h.serie, predtim: hra.predchoziPoradi.get(h.id) || null },
  };
  if (hra.index >= 0) {
    const odp = h.odpovedi[hra.index];
    s.ja.odpoved = odp ? (hra.faze === 'otazka' ? { volba: odp.volba } : odp) : null;
  }
  if (hra.faze === 'poradi' || hra.faze === 'konec' || hra.faze === 'odhaleni') {
    s.poradi = por.slice(0, hra.faze === 'konec' ? 100 : 5).map(({ jmeno, body, misto }) => ({ jmeno, body, misto }));
    // nad kým jsem / kdo je těsně přede mnou
    const i = por.findIndex((p) => p.id === h.id);
    if (i > 0) s.ja.predemnou = { jmeno: por[i - 1].jmeno, rozdil: por[i - 1].body - h.body };
  }
  if (hra.faze === 'konec') {
    const odp = Object.values(h.odpovedi);
    s.ja.spravnych = odp.filter((x) => x.spravne).length;
    s.ja.nejrychlejsi = odp.filter((x) => x.spravne).reduce((m, x) => Math.min(m, x.ms), Infinity);
    if (!Number.isFinite(s.ja.nejrychlejsi)) s.ja.nejrychlejsi = null;
  }
  return s;
}

/* ---------------- SSE ---------------- */
const posluchaci = new Set();       // { res, kdo: 'moderator' | token }
function posli(p) {
  const data = p.kdo === 'moderator' ? stavModeratora() : stavHrace(p.kdo);
  p.res.write(`data: ${JSON.stringify(data)}\n\n`);
}
let planovano = false;
function zmena() {
  ulozHru();
  if (planovano) return;
  planovano = true;
  setImmediate(() => { planovano = false; for (const p of posluchaci) posli(p); });
}
setInterval(() => { for (const p of posluchaci) p.res.write(': drzim\n\n'); }, 15000).unref();

/* ---------------- HTTP ---------------- */
function send(res, code, obj) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(obj));
}
function telo(req, max = MAX_TELO) {
  return new Promise((ok, fail) => {
    let size = 0; const kusy = [];
    req.on('data', (c) => { size += c.length; if (size > max) { fail(Object.assign(new Error('moc velké'), { kod: 413 })); req.destroy(); } else kusy.push(c); });
    req.on('end', () => ok(Buffer.concat(kusy)));
    req.on('error', fail);
  });
}
const json = async (req, max) => { const b = await telo(req, max); try { return JSON.parse(b.toString('utf8') || '{}'); } catch { throw Object.assign(new Error('špatný JSON'), { kod: 400 }); } };

function typObrazku(b) {
  if (b[0] === 0xff && b[1] === 0xd8) return 'jpg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png';
  if (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP') return 'webp';
  if (b.slice(0, 3).toString() === 'GIF') return 'gif';
  return null;
}
function ulozObrazek(b) {
  const typ = typObrazku(b); if (!typ) return null;
  const jmeno = createHash('sha256').update(b).digest('hex').slice(0, 24) + '.' + typ;
  const f = join(OBRAZKY, jmeno);
  if (!existsSync(f)) writeFileSync(f, b);
  return jmeno;
}

const TYPY = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon' };
function souborem(res, f, cache) {
  let st; try { st = statSync(f); } catch { return false; }
  if (!st.isFile()) return false;
  res.writeHead(200, { 'content-type': TYPY[extname(f)] || 'application/octet-stream', 'content-length': st.size, 'cache-control': cache });
  createReadStream(f).pipe(res);
  return true;
}

const cisteJmeno = (j) => String(j || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
const novyToken = () => randomBytes(18).toString('base64url');
const jeModerator = (req, url) => relaceModeratora.has(req.headers['x-moderator'] || url.searchParams.get('moderator') || '');

async function api(req, res, url, cesta) {
  const m = req.method;

  /* -- hráč -- */
  if (cesta === '/udalosti' && m === 'GET') {
    const kdo = jeModerator(req, url) ? 'moderator' : String(url.searchParams.get('hrac') || '');
    res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store', 'x-accel-buffering': 'no', connection: 'keep-alive' });
    res.write('retry: 1500\n\n');
    // neznámý hráč (vyhozený, nebo se mezitím smazali všichni) dostane fázi 'neznamy' a klient se přihlásí znovu
    if (kdo !== 'moderator' && !hra.hraci.has(kdo)) { res.end(`data: ${JSON.stringify(stavHrace(kdo))}\n\n`); return; }
    const p = { res, kdo };
    posluchaci.add(p);
    const h = hra.hraci.get(kdo);
    if (h) { h.pripojen++; zmena(); }
    posli(p);
    req.on('close', () => { posluchaci.delete(p); if (h) { h.pripojen = Math.max(0, h.pripojen - 1); zmena(); } });
    return;
  }
  if (cesta === '/pripojit' && m === 'POST') {
    const { jmeno: j, token: staryToken } = await json(req);
    if (staryToken && hra.hraci.has(staryToken)) { send(res, 200, { token: staryToken }); return; }
    const jmeno = cisteJmeno(j);
    if (!jmeno) { send(res, 400, { chyba: 'Napiš své jméno.' }); return; }
    if (hra.hraci.size >= MAX_HRACU) { send(res, 409, { chyba: 'Hra je plná.' }); return; }
    if (seznamHracu().some((h) => h.jmeno.toLocaleLowerCase('cs') === jmeno.toLocaleLowerCase('cs'))) { send(res, 409, { chyba: 'Tohle jméno už někdo má, přidej třeba písmeno.' }); return; }
    const token = novyToken();
    hra.hraci.set(token, { id: randomBytes(6).toString('hex'), jmeno, body: 0, serie: 0, odpovedi: {}, pripojen: 0 });
    zmena();
    send(res, 200, { token });
    return;
  }
  if (cesta === '/odpoved' && m === 'POST') {
    const { token, volba } = await json(req);
    const h = hra.hraci.get(String(token || ''));
    if (!h) { send(res, 404, { chyba: 'hráč neexistuje' }); return; }
    const chyba = odpovez(h, Number(volba));
    send(res, chyba ? 409 : 200, chyba ? { chyba } : { ok: true });
    return;
  }
  if (cesta === '/odejit' && m === 'POST') {
    const { token } = await json(req);
    if (hra.hraci.delete(String(token || ''))) zmena();
    send(res, 200, { ok: true });
    return;
  }

  /* -- moderátor: přihlášení -- */
  if (cesta === '/moderator' && m === 'GET') { send(res, 200, { hesloNastaveno: hesloNastaveno(), prihlasen: jeModerator(req, url) }); return; }
  if (cesta === '/prihlasit' && m === 'POST') {
    const { heslo } = await json(req);
    if (!hesloNastaveno()) {
      if (String(heslo || '').length < 4) { send(res, 400, { chyba: 'Heslo musí mít aspoň 4 znaky.' }); return; }
      const sul = randomBytes(16).toString('hex');
      zapisJson(HESLO_FILE, { sul, hash: hashHesla(heslo, sul) });
    } else if (!overHeslo(heslo || '')) { await new Promise((r) => setTimeout(r, 800)); send(res, 403, { chyba: 'Špatné heslo.' }); return; }
    const t = novyToken(); relaceModeratora.add(t);
    send(res, 200, { token: t });
    return;
  }
  if (!jeModerator(req, url)) { send(res, 403, { chyba: 'Nejsi přihlášený moderátor.' }); return; }

  /* -- moderátor: otázky -- */
  if (cesta === '/otazky' && m === 'GET') { send(res, 200, { ...sada, ukazkova: ukazkova() }); return; }
  if (cesta === '/otazky' && m === 'PUT') {
    const { sada: s, chyby } = cistaSada(await json(req, MAX_TELO * 5));
    if (!s.otazky.length) { send(res, 400, { chyba: 'Žádná platná otázka.', chyby }); return; }
    sada = s; zapisJson(OTAZKY_FILE, sada); zmena();
    send(res, 200, { ok: true, pocet: s.otazky.length, chyby });
    return;
  }
  if (cesta === '/obrazek' && m === 'POST') {
    const jmeno = ulozObrazek(await telo(req, MAX_OBRAZEK));
    if (!jmeno) { send(res, 400, { chyba: 'Tohle není obrázek (JPG, PNG, WebP, GIF).' }); return; }
    send(res, 200, { obrazek: jmeno });
    return;
  }
  // balíček = otázky i s obrázky v jednom JSON (obrázky jako data:…;base64), pro zálohu a přenos
  if (cesta === '/balicek' && m === 'POST') {
    const b = await json(req, MAX_BALICEK);
    for (const o of Array.isArray(b?.otazky) ? b.otazky : []) {
      const d = /^data:image\/[a-z+]+;base64,(.+)$/s.exec(String(o?.obrazek || ''));
      if (d) o.obrazek = ulozObrazek(Buffer.from(d[1], 'base64')) || '';
    }
    const { sada: s, chyby } = cistaSada(b);
    if (!s.otazky.length) { send(res, 400, { chyba: 'V balíčku není žádná platná otázka.', chyby }); return; }
    sada = s; zapisJson(OTAZKY_FILE, sada); zmena();
    send(res, 200, { ok: true, pocet: s.otazky.length, chyby });
    return;
  }
  if (cesta === '/balicek' && m === 'GET') {
    const otazky = sada.otazky.map((o) => {
      if (!OBR_RE.test(o.obrazek)) return o;
      try { const typ = extname(o.obrazek).slice(1).replace('jpg', 'jpeg'); return { ...o, obrazek: `data:image/${typ};base64,` + readFileSync(join(OBRAZKY, o.obrazek)).toString('base64') }; } catch { return { ...o, obrazek: '' }; }
    });
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'content-disposition': 'attachment; filename="kviz-balicek.json"', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ nazev: sada.nazev, otazky }));
    return;
  }

  /* -- moderátor: řízení hry -- */
  if (cesta === '/rizeni' && m === 'POST') {
    const { akce, id } = await json(req);
    switch (akce) {
      case 'start':
        if (!sada.otazky.length) { send(res, 409, { chyba: 'Nejsou žádné otázky.' }); return; }
        hra.otazky = structuredClone(sada.otazky); hra.nazev = sada.nazev;
        for (const h of hra.hraci.values()) { h.body = 0; h.serie = 0; h.odpovedi = {}; }
        spustOtazku(0); break;
      case 'dalsi':      // podle fáze: ukončit otázku → pořadí → další otázka → konec
        if (hra.faze === 'otazka') ukonciOtazku();
        else if (hra.faze === 'odhaleni') { hra.faze = 'poradi'; zmena(); }
        else if (hra.faze === 'poradi') {
          if (hra.index + 1 < hra.otazky.length) spustOtazku(hra.index + 1);
          else { hra.faze = 'konec'; zmena(); }
        }
        break;
      case 'konec': clearTimeout(casovac); if (hra.otazky) { hra.faze = 'konec'; zmena(); } break;
      case 'lobby':      // nová hra se stejnými hráči (body se vynulují až při startu)
        clearTimeout(casovac); hra.faze = 'lobby'; hra.index = -1; hra.otazky = null; hra.predchoziPoradi = new Map();
        for (const h of hra.hraci.values()) { h.body = 0; h.serie = 0; h.odpovedi = {}; }
        zmena(); break;
      case 'vyhodit': { const t = tokenPodleId(id); if (t) { hra.hraci.delete(t); zmena(); } break; }
      case 'vyhoditVse':
        clearTimeout(casovac); hra.hraci.clear(); hra.faze = 'lobby'; hra.index = -1; hra.otazky = null; zmena(); break;
      default: send(res, 400, { chyba: 'neznámá akce' }); return;
    }
    send(res, 200, { ok: true });
    return;
  }
  send(res, 404, { chyba: 'nenalezeno' });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    let p = url.pathname;
    if (p === '/healthz') { send(res, 200, { ok: true }); return; }
    if (BASE) {
      if (p === BASE) { res.writeHead(301, { location: BASE + '/' + url.search }); res.end(); return; }
      if (!p.startsWith(BASE + '/')) { send(res, 404, { chyba: 'nenalezeno' }); return; }
      p = p.slice(BASE.length);
    }
    if (p.startsWith('/api/')) { await api(req, res, url, p.slice(4).replace(/\/+$/, '')); return; }
    if (p.startsWith('/obrazky/')) {
      const jmeno = p.slice(9);
      if (OBR_RE.test(jmeno) && souborem(res, join(OBRAZKY, jmeno), 'public, max-age=31536000, immutable')) return;
      send(res, 404, { chyba: 'obrázek nenalezen' }); return;
    }
    if (p === '/moderator') p = '/moderator.html';
    if (p.endsWith('/')) p += 'index.html';
    const f = normalize(join(WEB_DIR, decodeURIComponent(p)));
    if (f.startsWith(WEB_DIR + '/') && souborem(res, f, 'no-cache')) return;
    send(res, 404, { chyba: 'nenalezeno' });
  } catch (e) {
    if (!res.headersSent) send(res, e.kod || 500, { chyba: e.kod ? e.message : 'chyba serveru' });
    if (!e.kod) console.error(e);
  }
});
server.requestTimeout = 0;            // SSE spojení trvají celou hru
server.listen(PORT, () => console.log(`kvíz na :${PORT}${BASE}/ (moderátor ${BASE}/moderator)`));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { for (const p of posluchaci) p.res.end(); server.close(() => process.exit(0)); server.closeIdleConnections(); });
