// Mini server pro online souboje třídy (TOP 5 pro každou sadu zadání a režim). Bez závislostí, jen Node.js ≥ 22.
//
// Hra neposílá skóre, ale seznam odpovědí; body spočítá server sám podle sady zadání (stejné soubory sady/*.json
// a stejný parser sada.js jako hra).
// Každý souboj začíná podepsaným jednorázovým lístkem (POST /api/souboj/start), na konci (POST /api/souboj/konec)
// server ověří lístek, délku hry a tempo odpovědí. Cílem je, aby dítě skóre nepodvrhlo z konzole prohlížeče.
//
// Proměnné prostředí:
//   PORT=8081, DATA_DIR=/data (výsledky + tajný klíč pro podpis lístků), SOUBOJ_CAS=300 (délka souboje v s),
//   ADMIN_TOKEN (heslo učitele pro mazání; bez něj je mazání vypnuté),
//   SADY=../web/sady (adresář se sadami zadání, index.json + <id>.json), SADA_JS=../web/sada.js (sdílený parser),
//   STATIC_DIR (jen pro lokální zkoušení: servíruje i soubory hry, např. STATIC_DIR=../web)
//   POHADKY_SEZNAM (adresa seznamu pohádek z domácího serveru i s tajným kódem; bez ní jsou /api/pohadky vypnuté),
//   POHADKY_SLOZKA="Bob a Bobek" (jediná složka, kterou hra smí vidět)
//
// Pohádky pro komnaty hradu ve hře Strážcy klýčú: GET /api/pohadky vrátí díly jedné složky (bez tajného kódu i bez
// adresy Nextcloudu), GET /api/pohadky/video/<n> přepošle n-tý díl (s podporou Range, takže jde přetáčet).
// Prohlížeč tak nikdy neuvidí tajný kód ani odkaz na celou sdílenou složku, jen díly Boba a Bobka.
import http from 'node:http';
import { createDuel } from './fermata-duel.mjs';
import { fermataCoach } from './fermata-coach.mjs';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve, extname, normalize, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT) || 8081;
const DATA_DIR = process.env.DATA_DIR || './data';
const CAS = Math.max(10, Number(process.env.SOUBOJ_CAS) || 300);
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const STATIC_DIR = process.env.STATIC_DIR ? resolve(process.env.STATIC_DIR) : '';
const MODES = ['strelba', 'mece', 'karty', 'bludiste'];
const TOP_N = 5, KEEP_N = 100;              // ukazuje se 5, uchovává se 100 nejlepších jmen na režim
const MIN_GAP_MS = 60;                       // odpověď dřív než 60 ms po předchozí se nezapočítá (ani oběma rukama to rychleji nejde)
const MAX_RATE = 2.5;                        // víc správných odpovědí než 2,5 za sekundu se nezapočítá
const MAX_ANSWERS_RATE = 6;                  // ještě víc odpovědí = zjevný podvrh, výsledek se odmítne
const POHADKY_SEZNAM = process.env.POHADKY_SEZNAM || '';
const POHADKY_SLOZKA = (process.env.POHADKY_SLOZKA || 'Bob a Bobek').trim().toLocaleLowerCase('cs');
const TICKET_TTL_MS = 45 * 60 * 1000;        // lístek platí 45 min (hra jde pauznout)

/* ---- sady zadání: stejné soubory a stejný parser jako hra (web/sada.js, web/sady/) ---- */
const HERE = dirname(fileURLToPath(import.meta.url));
const { pripravSadu, vyhodnot, ID_RE } = await import(pathToFileURL(resolve(HERE, process.env.SADA_JS || '../web/sada.js')).href);
const SADY_DIR = resolve(HERE, process.env.SADY || '../web/sady');
const SADY = new Map();
for (const id of JSON.parse(readFileSync(join(SADY_DIR, 'index.json'), 'utf8'))){
  if (!ID_RE.test(id)) { console.error(`sada "${id}": neplatné id, přeskakuji`); continue; }
  try {
    const s = pripravSadu(JSON.parse(readFileSync(join(SADY_DIR, id + '.json'), 'utf8')));
    if (s.id !== id) throw new Error(`id v souboru je "${s.id}"`);
    if (s.chyby.length) console.warn(`sada ${id}:`, s.chyby.join('; '));
    SADY.set(id, s);
  } catch (e) { console.error(`sada ${id}: ${e.message}, přeskakuji`); }
}
if (!SADY.size) throw new Error(`v ${SADY_DIR} není žádná použitelná sada`);
const DEFAULT_SADA = SADY.keys().next().value;
const sadaOf = (id) => SADY.has(id || DEFAULT_SADA) ? (id || DEFAULT_SADA) : null;
const dbKey = (sada, mode) => `${sada}:${mode}`;

/* ---- úložiště ---- */
mkdirSync(DATA_DIR, { recursive: true });
// Dukáty a dostihy spolu (profily, klub, zprávy, dárky, společný dostih) – samostatný modul vedle tohoto souboru
const { dostihy } = await import(pathToFileURL(resolve(HERE, 'dostihy.mjs')).href);
const dostihyApi = dostihy({ dataDir: DATA_DIR, send: (...a) => send(...a) });
// Příprava na talentovky (muzikál): synchronizace postupu mezi zařízeními pod kódem
const { muzikal } = await import(pathToFileURL(resolve(HERE, 'muzikal.mjs')).href);
const muzikalApi = muzikal({ dataDir: DATA_DIR, send: (...a) => send(...a) });
// Kockový ostrov: ten istý ostrov na viacerých tabletoch (kód)
const { kocky } = await import(pathToFileURL(resolve(HERE, 'kocky.mjs')).href);
const kockyApi = kocky({ dataDir: DATA_DIR, send: (...a) => send(...a) });
const SCORES_FILE = join(DATA_DIR, 'vysledky.json'), KEY_FILE = join(DATA_DIR, 'klic');
const SECRET = (() => {
  if (existsSync(KEY_FILE)) return readFileSync(KEY_FILE, 'utf8').trim();
  const k = randomBytes(32).toString('hex'); writeFileSync(KEY_FILE, k, { mode: 0o600 }); return k;
})();
let db = (() => { try { return JSON.parse(readFileSync(SCORES_FILE, 'utf8')); } catch { return {}; } })();
// starší výsledky (před sadami zadání) byly jen pod názvem režimu a patří vyjmenovaným slovům
let migrated = false;
for (const m of MODES) if (Array.isArray(db[m])){ if (SADY.has('vyjmenovana') && !db[dbKey('vyjmenovana', m)]) db[dbKey('vyjmenovana', m)] = db[m]; delete db[m]; migrated = true; }
const list = (sada, mode) => db[dbKey(sada, mode)] || (db[dbKey(sada, mode)] = []);
function save(){ const tmp = SCORES_FILE + '.tmp'; writeFileSync(tmp, JSON.stringify(db)); renameSync(tmp, SCORES_FILE); }
if (migrated) save();
const top = (sada, mode) => list(sada, mode).slice(0, TOP_N).map(({ name, score, good, bad }) => ({ name, score, good, bad }));

/* ---- lístky ---- */
const sign = (s) => createHmac('sha256', SECRET).update(s).digest('base64url');
function makeTicket(sada, mode){
  const body = `${randomBytes(9).toString('base64url')}.${sada}.${mode}.${Date.now()}.${CAS}`;
  return `${body}.${sign(body)}`;
}
const used = new Map();   // id → expirace (jednorázovost lístků)
function checkTicket(ticket, sada, mode){
  const p = String(ticket || '').split('.');
  if (p.length !== 6) return 'neplatný lístek';
  const body = p.slice(0, 5).join('.'), sig = Buffer.from(p[5]), want = Buffer.from(sign(body));
  if (sig.length !== want.length || !timingSafeEqual(sig, want)) return 'neplatný lístek';
  const [id, sd, m, start, cas] = [p[0], p[1], p[2], Number(p[3]), Number(p[4])];
  if (m !== mode || sd !== sada) return 'lístek je pro jiný režim nebo jiné zadání';
  const age = Date.now() - start;
  if (age > TICKET_TTL_MS) return 'lístek vypršel';
  if (age < cas * 1000 - 3000) return 'hra skončila moc brzy';
  if (used.has(id)) return 'lístek už byl použit';
  const now = Date.now(); for (const [k, exp] of used) if (exp < now) used.delete(k);
  used.set(id, start + TICKET_TTL_MS);
  return { cas };
}

/* ---- výpočet skóre z odpovědí ---- */
// odpověď = [čas ve hře v ms, text, akce]; Střelnice/Meče: text = zobrazený tvar, akce 'R' (pravá = správně) / 'L';
// Doplňovačka: text = správný tvar položky, akce = vystřelená možnost.
// Bludiště: text = tvar u cesty, kterou hráč na křižovatce zvolil, akce vždy 'R' (= „tohle je správně“).
function evaluate(sada, mode, answers, cas){
  if (!Array.isArray(answers)) return 'chybí odpovědi';
  if (answers.length > cas * MAX_ANSWERS_RATE + 5) return 'příliš mnoho odpovědí';
  let good = 0, bad = 0, last = -Infinity;
  for (const a of answers){
    if (!Array.isArray(a) || a.length !== 3) return 'špatný formát odpovědi';
    const [t, text, act] = a;
    if (typeof t !== 'number' || t < 0 || t > cas * 1000 + 2000 || t < last) return 'špatný čas odpovědi';
    if (t - last < MIN_GAP_MS) continue;   // nepočítá se, ale celý výsledek kvůli tomu nezahodíme (dva bloky jedním švihem)
    last = t;
    const right = vyhodnot(SADY.get(sada), mode, text, act);
    if (right === null) return 'neznámé slovo';
    right ? good++ : bad++;
  }
  good = Math.min(good, Math.floor(cas * MAX_RATE));
  return { good, bad, score: good - bad };
}

function cleanName(n){
  const s = String(n || '').normalize('NFC').replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12);
  return s || null;
}
function record(sada, mode, name, res){
  const lst = list(sada, mode), key = name.toLocaleLowerCase('cs');
  const old = lst.findIndex(e => e.name.toLocaleLowerCase('cs') === key);
  const entry = { name, ...res, t: Date.now() };
  if (old >= 0){ if (lst[old].score >= res.score) return rank(lst, lst[old]); lst.splice(old, 1); }
  lst.push(entry); lst.sort((a, b) => b.score - a.score || a.t - b.t); lst.length = Math.min(lst.length, KEEP_N);
  save();
  return rank(lst, entry);
}
const rank = (lst, e) => { const i = lst.indexOf(e); return i < 0 ? null : i + 1; };

/* ---- jednoduchý limit požadavků (celá třída bývá za jednou IP, proto velkoryse) ---- */
const hits = new Map();
function limited(ip){
  const now = Date.now(), h = hits.get(ip) || { n: 0, t: now };
  if (now - h.t > 60000){ h.n = 0; h.t = now; }
  h.n++; hits.set(ip, h);
  if (hits.size > 5000) hits.clear();
  return h.n > 300;
}

/* ---- pohádky z domácího serveru (komnaty hradu ve hře Strážcy klýčú) ---- */
let pohadky = { t: 0, dily: null };
const prirozene = new Intl.Collator('cs', { numeric: true, sensitivity: 'base' });
async function dilyPohadek(){
  if (pohadky.dily && Date.now() - pohadky.t < 5 * 60 * 1000) return pohadky.dily;
  let r;
  try {
    r = await fetch(POHADKY_SEZNAM, { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error(`seznam pohádek: HTTP ${r.status}`);
  } catch (e) {
    if (pohadky.dily) { console.warn('pohádky: beru starší seznam,', e.message); return pohadky.dily; } // domácí server zrovna spí
    throw e;
  }
  const j = await r.json(), a = j.attributes || j;
  const slozka = (a.folders || []).find(f => String(f.name).trim().toLocaleLowerCase('cs') === POHADKY_SLOZKA);
  if (!slozka) throw new Error('složka s pohádkou v seznamu není');
  const soubory = [...(slozka.files || []), ...(slozka.seasons || []).flatMap(s => s.files || [])].filter(f => f && f.path && !f.pending);
  soubory.sort((x, y) => (x.ep != null && y.ep != null ? x.ep - y.ep : 0) || prirozene.compare(x.name || x.path, y.name || y.path));
  const kodujCestu = (c) => String(c).split('/').map(encodeURIComponent).join('/');
  const dily = soubory.map(f => ({
    nazev: f.title || String(f.name || f.path).replace(/\.[^.]+$/, '').replace(/^[\d\s._-]+/, '').trim() || String(f.name),
    ep: f.ep ?? null,
    url: String(a.base).replace(/\/?$/, '/') + kodujCestu(f.path).replace(/^\//, ''),
  }));
  pohadky = { t: Date.now(), dily };
  return dily;
}
const TYPY_VIDEA = { '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm', '.mkv': 'video/x-matroska' };
async function videoPohadky(req, res, n){
  const dil = (await dilyPohadek())[n];
  if (!dil) return send(res, 404, { chyba: 'takový díl není' });
  const hlavicky = {};
  if (req.headers.range) hlavicky.Range = req.headers.range;
  if (req.headers['if-range']) hlavicky['If-Range'] = req.headers['if-range'];
  const ctrl = new AbortController();
  // req 'close' v Node přijde hned po přečtení (prázdného) těla požadavku → hlídá se odpověď
  res.on('close', () => { if (!res.writableFinished) ctrl.abort(); });
  const r = await fetch(dil.url, { headers: hlavicky, signal: ctrl.signal });
  if (r.status === 416) { res.writeHead(416, { 'Content-Range': r.headers.get('content-range') || '' }); ctrl.abort(); return res.end(); }
  if (!r.ok) { ctrl.abort(); return send(res, 502, { chyba: `video: HTTP ${r.status}` }); }
  // Safari video odmítne, když typ není video/* (Nextcloud občas posílá application/octet-stream) nebo chybí délka
  let typ = r.headers.get('content-type') || '';
  if (!/^video\//.test(typ)) typ = TYPY_VIDEA[extname(new URL(dil.url).pathname).toLowerCase()] || 'video/mp4';
  const ven = { 'Content-Type': typ, 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=3600' };
  const rozsah = r.headers.get('content-range');
  let delka = r.headers.get('content-length');
  if (rozsah) {
    ven['Content-Range'] = rozsah;
    const m = /bytes (\d+)-(\d+)\//.exec(rozsah);
    if (!delka && m) delka = String(Number(m[2]) - Number(m[1]) + 1);
  }
  if (delka) ven['Content-Length'] = delka;
  for (const h of ['etag', 'last-modified']) if (r.headers.get(h)) ven[h] = r.headers.get(h);
  res.writeHead(r.status, ven);
  if (req.method === 'HEAD' || !r.body) { ctrl.abort(); return res.end(); }
  try { for await (const kus of r.body) if (!res.write(kus)) await new Promise(ok => res.once('drain', ok)); res.end(); }
  catch { res.destroy(); }
}

/* ---- HTTP ---- */
function send(res, code, obj){
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}
function readJson(req){
  return new Promise((ok, fail) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > 64 * 1024){ fail(new Error('moc velké')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch { fail(new Error('špatný JSON')); } });
    req.on('error', fail);
  });
}
function isAdmin(req){
  if (!ADMIN_TOKEN) return false;
  const got = Buffer.from(String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')), want = Buffer.from(ADMIN_TOKEN);
  return got.length === want.length && timingSafeEqual(got, want);
}

const duel = createDuel();
const coach = fermataCoach({ send });
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'), path = url.pathname.replace(/\/+$/, '');
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  try {
    if (path === '/healthz') return send(res, 200, { ok: true });
    // video se stahuje po kouscích (Range) → mimo omezovač požadavků
    const video = /^\/api\/pohadky\/video\/(\d{1,4})$/.exec(path);
    if (video && (req.method === 'GET' || req.method === 'HEAD')){
      if (!POHADKY_SEZNAM) return send(res, 404, { chyba: 'pohádky nejsou nastavené' });
      return await videoPohadky(req, res, Number(video[1]));
    }
    if (dostihyApi.bezLimitu(path) && await dostihyApi.obsluz(req, res, url, path)) return;
    if (limited(ip)) return send(res, 429, { chyba: 'moc požadavků, zkus to za chvíli' });

    if (await dostihyApi.obsluz(req, res, url, path)) return;
    if (path === '/api/fermata/duel' && req.method === 'POST') {
      let input;
      try { input = await readJson(req); } catch { return send(res, 400, {error: 'Chybná data hry.'}); }
      return send(res, ...duel(input));
    }
    if (path === '/api/fermata/kouc') return await coach(req, res);
    if (await muzikalApi.obsluz(req, res, url, path)) return;
    if (await kockyApi.obsluz(req, res, url, path)) return;
    if (req.method === 'GET' && path === '/api/pohadky'){
      if (!POHADKY_SEZNAM) return send(res, 404, { chyba: 'pohádky nejsou nastavené' });
      try {
        const dily = await dilyPohadek();
        return send(res, 200, { dily: dily.map((d, i) => ({ nazev: d.nazev, ep: d.ep, video: `/api/pohadky/video/${i}` })) });
      } catch (e) { console.error(e.message); return send(res, 502, { chyba: 'seznam pohádek teď nejde načíst' }); }
    }
    // sada (id sady zadání) je nepovinná, bez ní platí první sada ze sady/index.json
    if (req.method === 'GET' && path === '/api/top'){
      const mode = url.searchParams.get('rezim'), sada = sadaOf(url.searchParams.get('sada'));
      if (!MODES.includes(mode)) return send(res, 400, { chyba: 'neznámý režim' });
      if (!sada) return send(res, 400, { chyba: 'neznámá sada zadání' });
      return send(res, 200, { rezim: mode, sada, cas: CAS, top: top(sada, mode) });
    }
    if (req.method === 'POST' && path === '/api/souboj/start'){
      const { rezim, sada: sd } = await readJson(req), sada = sadaOf(sd);
      if (!MODES.includes(rezim)) return send(res, 400, { chyba: 'neznámý režim' });
      if (!sada) return send(res, 400, { chyba: 'neznámá sada zadání' });
      return send(res, 200, { listek: makeTicket(sada, rezim), sada, cas: CAS });
    }
    if (req.method === 'POST' && path === '/api/souboj/konec'){
      const { rezim, listek, jmeno, odpovedi, sada: sd } = await readJson(req), sada = sadaOf(sd);
      if (!MODES.includes(rezim)) return send(res, 400, { chyba: 'neznámý režim' });
      if (!sada) return send(res, 400, { chyba: 'neznámá sada zadání' });
      const name = cleanName(jmeno);
      if (!name) return send(res, 400, { chyba: 'chybí jméno' });
      const t = checkTicket(listek, sada, rezim);
      if (typeof t === 'string') return send(res, 400, { chyba: t });
      const r = evaluate(sada, rezim, odpovedi, t.cas);
      if (typeof r === 'string') return send(res, 400, { chyba: r });
      const poradi = record(sada, rezim, name, r);
      return send(res, 200, { ...r, jmeno: name, poradi, top: top(sada, rezim) });
    }
    // učitel: DELETE /api/admin/top?rezim=strelba[&sada=vyjmenovana][&jmeno=Pepa]  (bez rezim / sada = všechny),
    // hlavička Authorization: Bearer <ADMIN_TOKEN>
    if (path === '/api/admin/top'){
      if (!isAdmin(req)) return send(res, 403, { chyba: 'chybí nebo nesedí heslo učitele' });
      const mode = url.searchParams.get('rezim'), jm = url.searchParams.get('jmeno'), sd = url.searchParams.get('sada');
      if (mode && !MODES.includes(mode)) return send(res, 400, { chyba: 'neznámý režim' });
      if (sd && !SADY.has(sd)) return send(res, 400, { chyba: 'neznámá sada zadání' });
      const keys = [...SADY.keys()].filter(s => !sd || s === sd).flatMap(s => MODES.filter(m => !mode || m === mode).map(m => dbKey(s, m)));
      if (req.method === 'GET') return send(res, 200, Object.fromEntries(keys.map(k => [k, db[k] || []])));
      if (req.method !== 'DELETE') return send(res, 405, { chyba: 'použij GET nebo DELETE' });
      let smazano = 0;
      for (const k of keys){
        const before = (db[k] || []).length;
        db[k] = jm ? (db[k] || []).filter(e => e.name.toLocaleLowerCase('cs') !== jm.toLocaleLowerCase('cs')) : [];
        smazano += before - db[k].length;
      }
      save();
      return send(res, 200, { smazano });
    }
    if (STATIC_DIR && req.method === 'GET' && !path.startsWith('/api')){
      const file = normalize(join(STATIC_DIR, decodeURIComponent(url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname)));
      if (file.startsWith(STATIC_DIR) && existsSync(file) && statSync(file).isFile()){
        const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
        res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
        return res.end(readFileSync(file));
      }
    }
    send(res, 404, { chyba: 'nenalezeno' });
  } catch (e) {
    if (res.headersSent) return res.destroy(); // např. rozběhnutý proud událostí – druhá odpověď by shodila celý server
    send(res, 400, { chyba: e.message || 'chyba' });
  }
});
if (POHADKY_SEZNAM) dilyPohadek().catch(e => console.warn('pohádky:', e.message)); // seznam načíst předem, ať první otevření komnat nečeká
server.listen(PORT, () => console.log(`vrskola-api na :${PORT}, souboj ${CAS} s, sady: ${[...SADY.values()].map(s => `${s.id} (${s.items.length})`).join(', ')}, mazání ${ADMIN_TOKEN ? 'zapnuté' : 'vypnuté'}, pohádky ${POHADKY_SEZNAM ? 'zapnuté' : 'vypnuté'}`));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { dostihyApi.zavri(); server.close(() => process.exit(0)); server.closeIdleConnections(); });
