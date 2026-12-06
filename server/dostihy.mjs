// Dukáty a dostihy spolu: každá holčička hraje na svém tabletu, server je jen propojí.
//
//   • profil: POST /api/dostihy/hrac {jmeno} → {id, token}; dál se tablet hlásí hlavičkou X-Hrac: <id>.<token>
//     (server si pamatuje jen otisk tokenu). Stejný „kód obnovy“ id.token vrátí postup na jiném tabletu.
//   • záloha postupu: PUT/GET /api/dostihy/zaloha (každý hráč svůj soubor v DATA_DIR/dostihy/zalohy/)
//   • klub přes kód: POST /klub/novy → {kod}, POST /klub/vstup {kod}, POST /klub/opustit, GET /klub
//   • zprávy v klubu: POST /zpravy {text}, DELETE /zpravy (smaže celý chat klubu, v rodičovském nastavení)
//   • dárky: POST /dar {komu, dukaty} (nejvýš 100 najednou a 300 za den), POST /dar/vyzvednout {id}
//   • výzva týdne: POST /vyzva {obtiznost, pocet} (těžké truhly 4–5 se sčítají za celý klub), POST /vyzva/odmena
//   • živé události: GET /proud?hrac=<id>.<token> (Server-Sent Events: klub, zprava, dar, vyzva, zavod, pozice)
//   • společný dostih: POST /zavod/novy, /zavod/<id>/pridat, /odejit, /start, /pozice
//     Server určí semínko a čas startu; soupeře (počítačové koně) počítá každý tablet sám a stejně (stejné semínko),
//     svého koně řídí každá sama a polohu posílá ~8× za sekundu, server ji jen přepošle ostatním.
// Dukáty počítá hra na tabletu (server nehlídá, kolik kdo má), server jen omezuje dárky.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

const MAX_CLENU = 8, MAX_ZPRAV = 200, MAX_TEXT = 200, MAX_DAR = 100, MAX_DAR_DEN = 300, MAX_LIDI_V_ZAVODE = 4;
const MAX_ZALOHA = 512 * 1024;
const ZNAKY_KODU = 'ABCDEFHJKMNPRSTUVXYZ2345678'; // bez 0/O, 1/I/L, G/6, W (špatně se píše)
const ZAVOD_PLATI_MS = 15 * 60 * 1000;
const VYZVA_ODMENA = { dukaty: 30, podkovy: 2 }, VYZVA_NA_CLENA = 6, VYZVA_MIN = 10, VYZVA_MAX_HRAC = 80;
// pondělí tohoto týdne (výzva klubu platí od pondělí do neděle)
const tyden = () => { const d = new Date(); const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7)); return t.toISOString().slice(0, 10); };

export function dostihy({ dataDir, send }) {
  const DIR = join(dataDir, 'dostihy'), ZALOHY = join(DIR, 'zalohy'), SOUBOR = join(DIR, 'db.json');
  mkdirSync(ZALOHY, { recursive: true });
  let db = { hraci: {}, kluby: {} };
  try { db = { ...db, ...JSON.parse(readFileSync(SOUBOR, 'utf8')) }; } catch { /* první spuštění */ }
  let casUlozeni = null;
  const uloz = () => {
    clearTimeout(casUlozeni);
    casUlozeni = setTimeout(() => { writeFileSync(SOUBOR + '.tmp', JSON.stringify(db)); renameSync(SOUBOR + '.tmp', SOUBOR); }, 1500);
  };

  const otisk = (t) => createHash('sha256').update(String(t)).digest('hex');
  const novyKod = () => { let k; do { k = [...randomBytes(6)].map((b) => ZNAKY_KODU[b % ZNAKY_KODU.length]).join(''); } while (db.kluby[k]); return k; };
  const cistyText = (s, n) => String(s ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  const cisteJmeno = (s) => cistyText(s, 16).replace(/[^\p{L}\p{N} .'-]/gu, '').trim() || null;
  const den = () => new Date().toISOString().slice(0, 10);

  function overHrace(pas) {
    const [id, token] = String(pas || '').split('.');
    const h = db.hraci[id];
    if (!h || !token) return null;
    const a = Buffer.from(otisk(token)), b = Buffer.from(h.otisk);
    return a.length === b.length && timingSafeEqual(a, b) ? { id, ...h } : null;
  }
  const hracZ = (req, url) => overHrace(req.headers['x-hrac'] || url.searchParams.get('hrac'));

  function cti(req, limit = 64 * 1024) {
    return new Promise((ok, fail) => {
      let size = 0; const kusy = [];
      req.on('data', (c) => { size += c.length; if (size > limit) { fail(new Error('moc velké')); req.destroy(); } else kusy.push(c); });
      req.on('end', () => { try { ok(JSON.parse(Buffer.concat(kusy).toString('utf8') || '{}')); } catch { fail(new Error('špatný JSON')); } });
      req.on('error', fail);
    });
  }

  /* ---- živé spojení (SSE) ---- */
  const proudy = new Map(); // id hráče → Set(res)
  const online = (id) => (proudy.get(id)?.size || 0) > 0;
  function posli(id, udalost, data) {
    const txt = `event: ${udalost}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const res of proudy.get(id) || []) res.write(txt);
  }
  const klubu = (kod, udalost, data, krome = null) => { for (const id of db.kluby[kod]?.clenove || []) if (id !== krome) posli(id, udalost, data); };
  setInterval(() => { for (const set of proudy.values()) for (const res of set) res.write(': tep\n\n'); }, 20000).unref();

  const verejny = (id) => { const h = db.hraci[id]; return h && { id, jmeno: h.jmeno, vizitka: h.vizitka || null, online: online(id), videno: h.videno || 0 }; };
  // klubová výzva týdne: spolu vyřešit dost těžkých truhel (obtížnost 4–5), pak si každá vyzvedne odměnu
  function vyzvaKlubu(k) {
    if (!k.vyzva || k.vyzva.tyden !== tyden()) k.vyzva = { tyden: tyden(), pocty: {}, vyzvednuto: [], splneno: false };
    const v = k.vyzva, cil = Math.max(VYZVA_MIN, VYZVA_NA_CLENA * k.clenove.length);
    const soucet = Object.values(v.pocty).reduce((a, b) => a + b, 0);
    return { tyden: v.tyden, cil, soucet, pocty: v.pocty, splneno: v.splneno || soucet >= cil, vyzvednuto: v.vyzvednuto, odmena: VYZVA_ODMENA };
  }
  function infoKlubu(h) {
    const k = db.kluby[h.klub];
    if (!k) return { klub: null };
    return {
      klub: h.klub,
      clenove: k.clenove.map(verejny).filter(Boolean),
      zpravy: k.zpravy.slice(-60),
      dary: k.dary.filter((d) => d.komu === h.id && !d.vyzvednuto),
      vyzva: vyzvaKlubu(k),
      zavody: [...zavody.values()].filter((z) => z.klub === h.klub && z.stav !== 'konec').map(verejnyZavod),
    };
  }
  function opustKlub(id) {
    const h = db.hraci[id], k = db.kluby[h?.klub];
    if (!k) return;
    k.clenove = k.clenove.filter((x) => x !== id);
    klubu(h.klub, 'clen', { odesel: id });
    if (!k.clenove.length) delete db.kluby[h.klub];
    h.klub = null;
    uloz();
  }

  /* ---- společné dostihy (jen v paměti) ---- */
  const zavody = new Map();
  const verejnyZavod = (z) => ({ id: z.id, klub: z.klub, zakladatel: z.zakladatel, liga: z.liga, nazev: z.nazev, souperi: z.souperi, lide: z.lide, stav: z.stav, seed: z.seed, startAt: z.startAt, vysledky: z.vysledky });
  const ohlasZavod = (z) => klubu(z.klub, 'zavod', verejnyZavod(z));
  setInterval(() => { const ted = Date.now(); for (const [id, z] of zavody) if (ted - z.t > ZAVOD_PLATI_MS) zavody.delete(id); }, 60000).unref();
  const cistyKun = (k) => {
    if (!k || typeof k !== 'object') throw new Error('chybí kůň');
    const cislo = (v, max) => Math.max(0, Math.min(max, Number(v) || 0));
    const st = k.st || {};
    return {
      jmeno: cisteJmeno(k.jmeno) || 'Koník',
      st: { rychlost: cislo(st.rychlost, 10), kondice: cislo(st.kondice, 10), skok: cislo(st.skok, 10), krasa: cislo(st.krasa, 10) },
      vzhled: k.vzhled && typeof k.vzhled === 'object' ? JSON.parse(JSON.stringify(k.vzhled).slice(0, 4000)) : {},
      jezdec: k.jezdec && typeof k.jezdec === 'object' ? JSON.parse(JSON.stringify(k.jezdec).slice(0, 1000)) : {},
    };
  };

  // požadavky, které chodí často (poloha koně v dostihu) nebo dlouho visí (proud) → mimo omezovač požadavků
  const bezLimitu = (path) => path === '/api/dostihy/proud' || /^\/api\/dostihy\/zavod\/[\w-]+\/pozice$/.test(path);

  async function obsluz(req, res, url, path) {
    if (!path.startsWith('/api/dostihy/')) return false;
    const cesta = path.slice('/api/dostihy'.length), m = req.method;

    if (m === 'GET' && cesta === '/cas') return send(res, 200, { t: Date.now() }), true;

    if (m === 'POST' && cesta === '/hrac') {
      const { jmeno } = await cti(req);
      const j = cisteJmeno(jmeno);
      if (!j) return send(res, 400, { chyba: 'chybí jméno' }), true;
      if (Object.keys(db.hraci).length > 5000) return send(res, 503, { chyba: 'server je plný' }), true;
      let id; do id = randomBytes(5).toString('hex'); while (db.hraci[id]);
      const token = randomBytes(18).toString('base64url');
      db.hraci[id] = { jmeno: j, otisk: otisk(token), klub: null, vytvoren: Date.now(), videno: Date.now() };
      uloz();
      return send(res, 200, { id, token, jmeno: j }), true;
    }

    const h = hracZ(req, url);
    if (!h) return send(res, 401, { chyba: 'neznámý hráč' }), true;
    const ja = db.hraci[h.id];
    ja.videno = Date.now();

    if (m === 'GET' && cesta === '/proud') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      const set = proudy.get(h.id) || new Set(); set.add(res); proudy.set(h.id, set);
      res.write(`retry: 3000\nevent: ahoj\ndata: ${JSON.stringify({ t: Date.now(), id: h.id, jmeno: ja.jmeno, ...infoKlubu({ ...ja, id: h.id }) })}\n\n`);
      if (set.size === 1 && ja.klub) klubu(ja.klub, 'clen', verejny(h.id), h.id);
      res.on('close', () => {
        set.delete(res);
        if (!set.size) { proudy.delete(h.id); if (ja.klub) klubu(ja.klub, 'clen', verejny(h.id)); }
      });
      return true;
    }
    if (m === 'GET' && cesta === '/ja') return send(res, 200, { id: h.id, jmeno: ja.jmeno, t: Date.now(), ...infoKlubu({ ...ja, id: h.id }) }), true;
    if (m === 'POST' && cesta === '/jmeno') {
      const j = cisteJmeno((await cti(req)).jmeno);
      if (!j) return send(res, 400, { chyba: 'chybí jméno' }), true;
      ja.jmeno = j; uloz();
      if (ja.klub) klubu(ja.klub, 'clen', verejny(h.id));
      return send(res, 200, { jmeno: j }), true;
    }

    // záloha: celý stav hry + veřejná vizitka (jméno koně, vzhled, poháry), kterou vidí kamarádky v klubu
    const soubor = join(ZALOHY, h.id + '.json');
    if (m === 'PUT' && cesta === '/zaloha') {
      const { stav, vizitka } = await cti(req, MAX_ZALOHA);
      if (!stav || typeof stav !== 'object') return send(res, 400, { chyba: 'chybí stav' }), true;
      writeFileSync(soubor + '.tmp', JSON.stringify({ t: Date.now(), stav })); renameSync(soubor + '.tmp', soubor);
      if (vizitka && typeof vizitka === 'object') {
        const v = JSON.stringify(vizitka);
        if (v.length < 8000) { ja.vizitka = vizitka; uloz(); if (ja.klub) klubu(ja.klub, 'clen', verejny(h.id), h.id); }
      }
      return send(res, 200, { ok: true, t: Date.now() }), true;
    }
    if (m === 'GET' && cesta === '/zaloha') {
      if (!existsSync(soubor)) return send(res, 404, { chyba: 'záloha zatím není' }), true;
      return send(res, 200, { jmeno: ja.jmeno, ...JSON.parse(readFileSync(soubor, 'utf8')) }), true;
    }
    if (m === 'DELETE' && cesta === '/hrac') {
      opustKlub(h.id);
      delete db.hraci[h.id]; uloz();
      try { unlinkSync(soubor); } catch { /* nebyla */ }
      return send(res, 200, { ok: true }), true;
    }

    // klub
    if (m === 'POST' && cesta === '/klub/novy') {
      opustKlub(h.id);
      const kod = novyKod();
      db.kluby[kod] = { clenove: [h.id], zpravy: [], dary: [], n: 0, vytvoren: Date.now() };
      ja.klub = kod; uloz();
      return send(res, 200, infoKlubu({ ...ja, id: h.id })), true;
    }
    if (m === 'POST' && cesta === '/klub/vstup') {
      const kod = String((await cti(req)).kod || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const k = db.kluby[kod];
      if (!k) return send(res, 404, { chyba: 'Klub s tímhle kódem není. Zkontroluj písmenka.' }), true;
      if (ja.klub !== kod) {
        if (k.clenove.length >= MAX_CLENU) return send(res, 400, { chyba: `V klubu už je ${MAX_CLENU} holek, víc se nevejde.` }), true;
        opustKlub(h.id);
        k.clenove.push(h.id); ja.klub = kod; uloz();
        klubu(kod, 'clen', verejny(h.id), h.id);
      }
      return send(res, 200, infoKlubu({ ...ja, id: h.id })), true;
    }
    if (m === 'POST' && cesta === '/klub/opustit') { opustKlub(h.id); return send(res, 200, { klub: null }), true; }
    if (m === 'GET' && cesta === '/klub') return send(res, 200, infoKlubu({ ...ja, id: h.id })), true;

    const k = db.kluby[ja.klub];
    if (!k) return send(res, 400, { chyba: 'Nejsi v žádném klubu.' }), true;

    if (m === 'POST' && cesta === '/zpravy') {
      const { text } = await cti(req);
      const t = cistyText(text, MAX_TEXT);
      if (!t) return send(res, 400, { chyba: 'prázdná zpráva' }), true;
      const zprava = { n: ++k.n, od: h.id, jmeno: ja.jmeno, text: t, t: Date.now() };
      k.zpravy.push(zprava); if (k.zpravy.length > MAX_ZPRAV) k.zpravy.splice(0, k.zpravy.length - MAX_ZPRAV);
      uloz();
      klubu(ja.klub, 'zprava', zprava);
      return send(res, 200, zprava), true;
    }
    if (m === 'DELETE' && cesta === '/zpravy') {
      k.zpravy = []; uloz();
      klubu(ja.klub, 'smazano', {});
      return send(res, 200, { ok: true }), true;
    }

    if (m === 'POST' && cesta === '/vyzva') {
      const { obtiznost, pocet = 1 } = await cti(req);
      const v0 = vyzvaKlubu(k);
      if (Number(obtiznost) < 4) return send(res, 200, v0), true;
      const n = Math.max(1, Math.min(10, Math.floor(Number(pocet) || 1)));
      const moje = k.vyzva.pocty[h.id] || 0;
      k.vyzva.pocty[h.id] = Math.min(VYZVA_MAX_HRAC, moje + n);
      const v = vyzvaKlubu(k);
      if (v.splneno && !k.vyzva.splneno) k.vyzva.splneno = true;
      uloz();
      klubu(ja.klub, 'vyzva', { ...v, splneno: k.vyzva.splneno || v.splneno, prave: !v0.splneno && v.splneno });
      return send(res, 200, v), true;
    }
    if (m === 'POST' && cesta === '/vyzva/odmena') {
      const v = vyzvaKlubu(k);
      if (!v.splneno) return send(res, 400, { chyba: 'Výzva ještě není splněná.' }), true;
      if (k.vyzva.vyzvednuto.includes(h.id)) return send(res, 409, { chyba: 'Odměnu už máš.' }), true;
      k.vyzva.vyzvednuto.push(h.id); uloz();
      return send(res, 200, { ...VYZVA_ODMENA, vyzva: vyzvaKlubu(k) }), true;
    }
    if (m === 'POST' && cesta === '/dar') {
      const { komu, dukaty, vzkaz } = await cti(req);
      const n = Math.floor(Number(dukaty));
      if (!k.clenove.includes(komu) || komu === h.id) return send(res, 400, { chyba: 'Kamarádka není v klubu.' }), true;
      if (!(n >= 1 && n <= MAX_DAR)) return send(res, 400, { chyba: `Najednou jde poslat 1 až ${MAX_DAR} dukátů.` }), true;
      if (ja.darDen !== den()) { ja.darDen = den(); ja.darSuma = 0; }
      if (ja.darSuma + n > MAX_DAR_DEN) return send(res, 400, { chyba: `Za jeden den jde darovat nejvýš ${MAX_DAR_DEN} dukátů (dnes zbývá ${MAX_DAR_DEN - ja.darSuma}).` }), true;
      ja.darSuma += n;
      const dar = { id: randomBytes(6).toString('hex'), od: h.id, jmeno: ja.jmeno, komu, dukaty: n, vzkaz: cistyText(vzkaz, 60), t: Date.now(), vyzvednuto: false };
      k.dary.push(dar);
      k.dary = k.dary.filter((d) => !d.vyzvednuto || Date.now() - d.t < 7 * 864e5).slice(-200);
      uloz();
      posli(komu, 'dar', dar);
      return send(res, 200, { dar, zbyva: MAX_DAR_DEN - ja.darSuma }), true;
    }
    if (m === 'POST' && cesta === '/dar/vyzvednout') {
      const { id } = await cti(req);
      const d = k.dary.find((x) => x.id === id && x.komu === h.id);
      if (!d) return send(res, 404, { chyba: 'dárek není' }), true;
      if (d.vyzvednuto) return send(res, 409, { chyba: 'už vyzvednuto' }), true;
      d.vyzvednuto = true; uloz();
      posli(d.od, 'dekuji', { od: h.id, jmeno: ja.jmeno, dukaty: d.dukaty });
      return send(res, 200, { dukaty: d.dukaty }), true;
    }

    // společný dostih
    if (m === 'POST' && cesta === '/zavod/novy') {
      const { liga, nazev, souperi, kun } = await cti(req);
      for (const z of zavody.values()) if (z.zakladatel === h.id && z.stav === 'lobby') zavody.delete(z.id);
      const z = {
        id: randomBytes(5).toString('hex'), klub: ja.klub, zakladatel: h.id, t: Date.now(), stav: 'lobby', seed: null, startAt: null,
        liga: cistyText(liga, 30), nazev: cistyText(nazev, 60),
        souperi: (Array.isArray(souperi) ? souperi : []).slice(0, 4).map((s) => ({
          jmeno: cisteJmeno(s.jmeno) || 'Kůň', barva: cistyText(s.barva, 9), dres: cistyText(s.dres, 9),
          rychlost: Math.max(0, Math.min(12, +s.rychlost || 0)), kondice: Math.max(0, Math.min(12, +s.kondice || 0)), skok: Math.max(0, Math.min(12, +s.skok || 0)),
        })),
        lide: [{ id: h.id, jmeno: ja.jmeno, kun: cistyKun(kun) }],
        vysledky: {},
      };
      zavody.set(z.id, z);
      ohlasZavod(z);
      return send(res, 200, verejnyZavod(z)), true;
    }
    const mz = /^\/zavod\/([\w-]+)\/(pridat|odejit|start|pozice|cil)$/.exec(cesta);
    if (m === 'POST' && mz) {
      const z = zavody.get(mz[1]);
      if (!z || z.klub !== ja.klub) return send(res, 404, { chyba: 'Tenhle dostih už není.' }), true;
      const co = mz[2], jsem = z.lide.some((l) => l.id === h.id);
      if (co === 'pozice') {
        if (!jsem || z.stav !== 'bezi') { res.writeHead(204); res.end(); return true; }
        const p = await cti(req, 2048);
        const data = JSON.stringify({ zavod: z.id, od: h.id, ...p });
        if (data.length < 600) for (const l of z.lide) if (l.id !== h.id) posli(l.id, 'pozice', JSON.parse(data));
        res.writeHead(204); res.end();
        return true;
      }
      if (co === 'pridat') {
        const { kun } = await cti(req);
        if (z.stav !== 'lobby') return send(res, 400, { chyba: 'Dostih už začal.' }), true;
        if (!jsem) {
          if (z.lide.length >= MAX_LIDI_V_ZAVODE) return send(res, 400, { chyba: `Do dostihu se vejdou ${MAX_LIDI_V_ZAVODE} holky.` }), true;
          z.lide.push({ id: h.id, jmeno: ja.jmeno, kun: cistyKun(kun) });
        }
      } else if (co === 'odejit') {
        if (z.stav === 'lobby') {
          z.lide = z.lide.filter((l) => l.id !== h.id);
          if (!z.lide.length || z.zakladatel === h.id) z.stav = 'konec';
        }
      } else if (co === 'start') {
        if (z.zakladatel !== h.id) return send(res, 403, { chyba: 'Dostih spouští ta, kdo ho založila.' }), true;
        if (z.stav !== 'lobby') return send(res, 400, { chyba: 'Dostih už běží.' }), true;
        z.stav = 'bezi'; z.seed = randomBytes(4).readUInt32LE(0); z.startAt = Date.now() + 5000; z.t = Date.now();
      } else if (co === 'cil') {
        const { cas, misto } = await cti(req);
        if (jsem) z.vysledky[h.id] = { cas: Number(cas) || null, misto: Number(misto) || null };
        if (z.lide.every((l) => z.vysledky[l.id])) z.stav = 'konec';
      }
      ohlasZavod(z);
      return send(res, 200, verejnyZavod(z)), true;
    }
    return send(res, 404, { chyba: 'nenalezeno' }), true;
  }

  // vypnutí serveru: hned uložit a zavřít živá spojení (jinak by na ně server.close čekal donekonečna)
  function zavri() {
    clearTimeout(casUlozeni);
    try { writeFileSync(SOUBOR + '.tmp', JSON.stringify(db)); renameSync(SOUBOR + '.tmp', SOUBOR); } catch (e) { console.error('dostihy: uložení při vypnutí', e.message); }
    for (const set of proudy.values()) for (const res of set) res.end();
  }

  return { obsluz, bezLimitu, zavri };
}
