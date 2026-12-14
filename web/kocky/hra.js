// Kockový ostrov – hlavná slučka: ostrov → stanica (5 úloh) → odmena v kockách → stavanie vlastného domu.
import { vytvorSvet, STANICE, POZEMOK } from './svet.js';
import { hrajKolo, kubkoSVG, h, zatras, MAX_UROVEN, nastavPostavu2D } from './stanice.js';
import { POSTAVY, POSTAVY_ID, FIGURKY, ZVIERATA, figurkaIkona, postavaSVG } from './postavy.js';
import { kockaURL, STAVEBNE, MATERIALY } from './textury.js';
import { ODMENY } from './data.js';
import { zvuk, povedz, odomkni, nastavTicho, ztlmene, umlkni, prednacitaj } from './zvuk.js';
import { migruj, batoh, pridaj, nastavUroven } from './stav.js';
import * as sync from './sync.js';

const KLUC = 'kocky-v1';
function nacitaj() {
  try { return migruj(JSON.parse(localStorage.getItem(KLUC))); } catch { return migruj(null); }
}
let stav = nacitaj();
let kocky = batoh(stav);   // čo je v batohu (odvodené zo stavu)
const ulozLokalne = () => { try { localStorage.setItem(KLUC, JSON.stringify(stav)); } catch {} };
const uloz = () => { kocky = batoh(stav); ulozLokalne(); sync.odesli(); };

const $ = (id) => document.getElementById(id);
const svet = vytvorSvet($('svet'));
svet.nastavDom(stav.dom);

// ---------- ostrov ----------
const znacky = {};
for (const [id, s] of Object.entries(STANICE)) {
  if (id === 'dom') continue;
  const b = h('button', 'znacka ' + id, { 'aria-label': id }, h('span', 'ikona', {}, s.ikona), h('span', 'hviezdy'));
  b.addEventListener('click', () => chodNaStanicu(id));
  $('znacky').append(b);
  znacky[id] = b;
}
const domZnacka = h('button', 'znacka dom', { 'aria-label': 'Môj dom' }, h('span', 'ikona', {}, '🏠'));
domZnacka.addEventListener('click', () => chodDomov());
$('znacky').append(domZnacka); znacky.dom = domZnacka;

function kreslHviezdy() {
  for (const id of ['stavba', 'bana', 'pismenka', 'cesta']) {
    znacky[id].querySelector('.hviezdy').textContent = '⭐'.repeat(stav.uroven[id] || 1);
  }
  $('pocet-kociek').textContent = Object.values(kocky).reduce((a, b) => a + b, 0);
}

svet.poSnimke(() => {
  if ($('ostrov-ui').hidden) return;
  for (const [id, b] of Object.entries(znacky)) {
    const s = STANICE[id];
    const p = id === 'dom' ? svet.premietni(POZEMOK.x + POZEMOK.velkost / 2, POZEMOK.y + 7, POZEMOK.z + POZEMOK.velkost / 2)
      : svet.premietni(s.x + 0.5, id === 'bana' ? 7.5 : 6.5, s.z + 0.5);
    b.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
    b.style.visibility = p.vidno ? 'visible' : 'hidden';
  }
});

let zaneprazdneny = false;
function ukazOstrov() {
  svet.rezim('ostrov'); svet.pozastav(false);
  $('ostrov-ui').hidden = false; $('dom-ui').hidden = true; $('stanica').hidden = true; $('odmena').hidden = true;
  kreslHviezdy();
  zaneprazdneny = false;
}

async function chodNaStanicu(id) {
  if (zaneprazdneny) return;
  zaneprazdneny = true; zvuk.klik(); umlkni();
  znacky[id].classList.add('stlacena');
  await svet.kubkoKStanici(id);
  znacky[id].classList.remove('stlacena');
  hrajStanicu(id);
}

async function hrajStanicu(id) {
  $('ostrov-ui').hidden = true; $('odmena').hidden = true;
  const el = $('stanica'); el.hidden = false;
  svet.pozastav(true);
  const prvyRaz = !stav.videl[id];
  stav.videl[id] = true; uloz();
  const uroven = stav.uroven[id] || 1;
  const info = {};
  const chyby = await hrajKolo(id, uroven, el, { prvyRaz, info });
  el.hidden = true;
  if (chyby == null) { ukazOstrov(); povedz('kam'); return; }
  // odmena
  stav.kola[id] = (stav.kola[id] || 0) + 1;
  const ziskane = [];
  for (let i = 0; i < 6; i++) { const m = ODMENY[id][Math.floor(Math.random() * ODMENY[id].length)]; ziskane.push(m); pridaj(stav, m); }
  // figúrka do dediny: z Cestičky zvieratko, ku ktorému došiel naposledy, inak náhodná
  const figurka = id === 'cesta' && info.zviera ? info.zviera : FIGURKY[Math.floor(Math.random() * FIGURKY.length)];
  pridaj(stav, 'f:' + figurka);
  let novaUroven = false;
  if (chyby <= 1 && uroven < MAX_UROVEN) { nastavUroven(stav, id, uroven + 1); novaUroven = true; }
  uloz();
  ukazOdmenu(id, ziskane, novaUroven, figurka);
}

function ukazOdmenu(id, ziskane, novaUroven, figurka) {
  const el = $('odmena');
  const kocky = h('div', 'odmena-kocky', {}, ziskane.map((m, i) => { const k = h('img', 'kocka', { src: kockaURL(m), alt: MATERIALY[m].nazov }); k.style.animationDelay = `${0.3 + i * 0.25}s`; return k; }));
  const ostrov = h('button', 'tl-velke', { 'aria-label': 'Na ostrov' }, '🏝️');
  const znova = h('button', 'tl-velke', { 'aria-label': 'Ešte raz' }, '🔁');
  const dom = h('button', 'tl-velke hlavne', { 'aria-label': 'Stavať dom' }, '🏠');
  ostrov.addEventListener('click', () => { umlkni(); ukazOstrov(); povedz('kam'); });
  znova.addEventListener('click', () => { umlkni(); hrajStanicu(id); });
  dom.addEventListener('click', () => { umlkni(); ukazDom(); });
  el.replaceChildren(h('div', 'odmena-obsah', {},
    h('div', 'odmena-kubko', {}, kubkoSVG()),
    h('div', 'truhla-velka', {}, '🎁'),
    kocky,
    h('div', 'odmena-figurka', {}, figurkaIkona(figurka, 'odmena-fig')),
    novaUroven ? h('div', 'nova-uroven', {}, '⭐'.repeat(stav.uroven[id])) : null,
    h('div', 'odmena-tl', {}, ostrov, znova, dom)));
  el.hidden = false;
  zvuk.fanfara();
  ziskane.forEach((_, i) => setTimeout(() => zvuk.cink(), 300 + i * 250));
  povedz(novaUroven ? ['kolo', 'figurkaOdmena', 'levelUp'] : ['kolo', 'figurkaOdmena']);
}

// ---------- dom ----------
let vybrana = null, kopanie = false, chodenie = false;
function kreslListu() {
  const l = $('lista-kocky'); l.replaceChildren();
  const vsetko = [...STAVEBNE, ...FIGURKY.map((f) => 'f:' + f)];
  const mam = vsetko.filter((m) => (kocky[m] || 0) > 0);
  if (!mam.includes(vybrana)) vybrana = mam[0] || null;
  for (const m of vsetko) {
    const n = kocky[m] || 0;
    if (!n && !Object.values(stav.dom).includes(m)) continue;
    const fig = m.startsWith('f:');
    const b = h('button', 'slot' + (fig ? ' fig' : '') + (m === vybrana && !kopanie ? ' vybrana' : '') + (n ? '' : ' prazdny'), { 'aria-label': fig ? m.slice(2) : MATERIALY[m].nazov },
      fig ? figurkaIkona(m.slice(2), 'slot-fig') : h('img', '', { src: kockaURL(m), alt: '' }), h('b', '', {}, String(n)));
    b.addEventListener('click', () => {
      if (!n) { zatras(b); povedz('domDosli'); return; }
      vybrana = m; kopanie = false; chodenie = false; zvuk.klik(); kreslListu(); kreslNastroj();
    });
    l.append(b);
  }
}
function kreslNastroj() {
  $('rezim-klad').classList.toggle('aktivny', !kopanie && !chodenie); $('rezim-kop').classList.toggle('aktivny', kopanie && !chodenie);
  $('rezim-chod').classList.toggle('aktivny', chodenie);
  svet.sledujPostavu(chodenie);
  $('spat-krok').classList.toggle('prazdny', !historia.length);
}
// posledné položené kocky (na tlačidlo späť)
const historia = [];
function zoberKocku(k, zvukom = true) {
  const m = stav.dom[k]; if (!m) return false;
  delete stav.dom[k]; stav.domZmena = Date.now();
  const i = historia.lastIndexOf(k); if (i >= 0) historia.splice(i, 1);
  if (zvukom) zvuk.zober();
  uloz(); svet.nastavDom(stav.dom); kreslListu(); kreslNastroj();
  return true;
}

function ukazDom() {
  $('ostrov-ui').hidden = true; $('odmena').hidden = true; $('stanica').hidden = true; $('dom-ui').hidden = false;
  svet.rezim('dom'); svet.pozastav(false);
  kopanie = false; chodenie = false; historia.length = 0; kreslListu(); kreslNastroj();
  const oprava = [];
  if ((stav.videl.oprava || 0) < 3) { oprava.push('domOprava'); stav.videl.oprava = (stav.videl.oprava || 0) + 1; }
  if ((stav.videl.posun || 0) < 3) { oprava.push('domPosun'); stav.videl.posun = (stav.videl.posun || 0) + 1; }
  if (!stav.videl.dom) { stav.videl.dom = true; uloz(); povedz(['domIntro', 'domPoloz', ...oprava]); } else { uloz(); povedz(['domPoloz', ...oprava]); }
}
async function chodDomov() {
  if (zaneprazdneny) return;
  zaneprazdneny = true; zvuk.klik(); umlkni();
  await svet.kubkoKStanici('dom');
  zaneprazdneny = false;
  ukazDom();
}

svet.naTuk((e) => {
  if ($('dom-ui').hidden) return;
  if (chodenie) { const c = svet.domCiel(e); if (c) { svet.chod(c); zvuk.klik(); } return; }
  const z = svet.domZasah(e, kopanie);
  if (!z || z.mimo) { if (z?.mimo) zvuk.zle(); return; }
  if (z.zober) { zoberKocku(z.zober.join(',')); return; }
  if (!vybrana || !(kocky[vybrana] > 0)) { povedz('domDosli'); zatras($('lista')); return; }
  const k = z.poloz.join(',');
  if (stav.dom[k]) return;
  stav.dom[k] = vybrana; stav.domZmena = Date.now(); zvuk.poloz(); historia.push(k);
  uloz();
  if (!kocky[vybrana]) povedz('domDosli'); svet.nastavDom(stav.dom); kreslListu(); kreslNastroj();
});
// podržať prst na kocke = zobrať ju (v ktoromkoľvek režime)
svet.naDrz((e) => {
  if ($('dom-ui').hidden) return;
  const z = svet.domZasah(e, true);
  if (z?.zober && zoberKocku(z.zober.join(','))) { navigator.vibrate?.(40); povedz('domSpat'); }
});
svet.naPohyb((e) => {
  if ($('dom-ui').hidden || e.pointerType !== 'mouse') return;
  const z = svet.domZasah(e, kopanie);
  svet.ukazRamik(z?.poloz || z?.zober || null);
});

$('rezim-chod').addEventListener('click', () => { chodenie = true; zvuk.klik(); kreslNastroj(); kreslListu(); povedz('domChod'); });
svet.naKrok(() => zvuk.krok());
$('rezim-klad').addEventListener('click', () => { kopanie = false; chodenie = false; zvuk.klik(); kreslNastroj(); kreslListu(); povedz('domStavanie'); });
$('rezim-kop').addEventListener('click', () => { kopanie = true; chodenie = false; zvuk.klik(); kreslNastroj(); kreslListu(); povedz('domKopanie'); });
$('spat-krok').addEventListener('click', () => {
  while (historia.length && !stav.dom[historia.at(-1)]) historia.pop();
  if (!historia.length) { zatras($('spat-krok')); return; }
  zoberKocku(historia.at(-1)); povedz('domSpat');
});
$('dom-spat').addEventListener('click', () => { umlkni(); ukazOstrov(); povedz('kam'); });
$('dom-otoc-l').addEventListener('click', () => { svet.otocDom(-Math.PI / 4); zvuk.klik(); });
$('dom-otoc-p').addEventListener('click', () => { svet.otocDom(Math.PI / 4); zvuk.klik(); });
$('tl-dom').addEventListener('click', () => chodDomov());

// ---------- zvuk ----------
const kreslZvuk = () => { $('tl-zvuk').textContent = ztlmene ? '🔇' : '🔊'; };
$('tl-zvuk').addEventListener('click', () => { nastavTicho(!ztlmene); kreslZvuk(); });
kreslZvuk();

// ---------- pre rodičov (podržať ⚙️) ----------
let drz = null;
$('tl-rodic').addEventListener('pointerdown', () => { $('tl-rodic').classList.add('drzi'); drz = setTimeout(ukazRodicom, 1500); });
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) $('tl-rodic').addEventListener(ev, () => { clearTimeout(drz); $('tl-rodic').classList.remove('drzi'); });
const NAZVY = { stavba: '🧱 Stavenisko (počty, farby, vzory, obrázky)', bana: '⛏️ Baňa (počítanie, porovnávanie, + a −)', pismenka: '🔤 Písmenká (prvá hláska)', cesta: '🐑 Cestička (smery, plánovanie)' };
function ukazRodicom() {
  const el = $('rodic-panel');
  const riadky = Object.entries(NAZVY).map(([id, nazov]) => {
    const u = h('b', '', {}, String(stav.uroven[id]));
    const minus = h('button', '', {}, '−'), plus = h('button', '', {}, '+');
    minus.onclick = () => { nastavUroven(stav, id, Math.max(1, stav.uroven[id] - 1)); u.textContent = stav.uroven[id]; uloz(); };
    plus.onclick = () => { nastavUroven(stav, id, Math.min(MAX_UROVEN, stav.uroven[id] + 1)); u.textContent = stav.uroven[id]; uloz(); };
    return h('div', 'riadok', {}, h('span', '', {}, nazov), h('span', 'kola', {}, `kôl: ${stav.kola[id] || 0}`), h('span', 'uroven', {}, minus, u, plus));
  });
  const darcek = h('button', 'tl-text', {}, 'Pridať 10 kociek z každého druhu');
  darcek.onclick = () => { for (const m of STAVEBNE) pridaj(stav, m, 10); uloz(); kreslHviezdy(); darcek.textContent = 'Pridané ✓'; };
  let istota = false;
  const zmaz = h('button', 'tl-text cervene', {}, 'Začať odznova');
  zmaz.onclick = () => { if (!istota) { istota = true; zmaz.textContent = 'Naozaj zmazať dom aj postup? Ťukni znova.'; return; } sync.odpoj(); localStorage.removeItem(KLUC); location.reload(); };
  const zavri = h('button', 'tl-text', {}, 'Zavrieť');
  zavri.onclick = () => { el.hidden = true; kreslHviezdy(); };
  el.replaceChildren(h('div', 'panel', {},
    h('h2', '', {}, 'Pre rodičov'),
    h('p', '', {}, 'Úroveň (1–5) sa sama zvýši po kole s najviac jednou chybou. Tu ju môžete upraviť.'),
    ...riadky,
    h('p', '', {}, `Postavených kociek v dome: ${Object.keys(stav.dom).length}`),
    panelSync(),
    h('div', 'tlacidla', {}, darcek, zmaz, zavri)));
  el.hidden = false;
}

// ---------- viac zariadení: ten istý ostrov cez kód ----------
function panelSync() {
  const info = h('p', 'sync-info');
  const kod = h('b', 'sync-kod');
  const kresli = (st = sync.stav) => {
    kod.textContent = st.kod ? sync.hezkyKod(st.kod) : '…';
    info.textContent = st.ok === false ? '⚠️ ' + st.chyba : st.naposledy ? '✓ Uložené na serveri o ' + new Date(st.naposledy).toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' }) : 'Pripájam sa k serveru…';
  };
  kresliSync = kresli; kresli();
  const vstup = h('input', 'sync-vstup', { placeholder: 'ABCD-EFGH', maxlength: '9', autocapitalize: 'characters', autocomplete: 'off', spellcheck: 'false' });
  const chyba = h('span', 'sync-chyba');
  const pripoj = h('button', 'tl-text', {}, 'Pripojiť');
  pripoj.onclick = async () => {
    pripoj.disabled = true; chyba.textContent = '';
    const c = await sync.pripoj(vstup.value);
    pripoj.disabled = false;
    if (c) chyba.textContent = c; else { vstup.value = ''; chyba.textContent = 'Pripojené ✓ Ostrovy sa spojili.'; }
    kresli();
  };
  return h('div', 'sync', {},
    h('h3', '', {}, 'Hrať na viacerých zariadeniach'),
    h('p', '', {}, 'Kód tohto ostrova: ', kod),
    info,
    h('p', '', {}, 'Na druhom tablete otvorte tento panel a zadajte kód. Úrovne, kocky aj dom budú na oboch zariadeniach rovnaké.'),
    h('div', 'sync-riadok', {}, vstup, pripoj), chyba);
}
let kresliSync = () => {};
// zmena prišla zo servera (alebo zlúčenie): prevezmi ju a prekresli
function prevezmi(novy) {
  stav = migruj(novy); kocky = batoh(stav); ulozLokalne();
  svet.nastavDom(stav.dom); kreslHviezdy();
  if (!$('dom-ui').hidden) { kreslListu(); kreslNastroj(); }
}
sync.spust(() => stav, prevezmi, (st) => kresliSync(st));

// ---------- úvod ----------
// výber postavičky (pamätá si každé zariadenie zvlášť)
let postava = localStorage.getItem('kocky-postava');
if (!POSTAVY[postava]) postava = 'kubko';
function zvolPostavu(id) {
  postava = id; localStorage.setItem('kocky-postava', id);
  nastavPostavu2D(id); svet.nastavPostavu(id);
  $('uvod-kubko').replaceChildren(kubkoSVG('kubko-uvod'));
  document.querySelectorAll('.volba-postavy').forEach((b) => b.classList.toggle('vybrana', b.dataset.id === id));
}
for (const id of POSTAVY_ID) {
  const b = h('button', 'volba-postavy', { 'data-id': id, 'aria-label': POSTAVY[id].meno }, postavaSVG(id, 'volba-svg'));
  b.addEventListener('click', () => { odomkni(); zvuk.klik(); zvolPostavu(id); });
  $('postavy').append(b);
}
zvolPostavu(postava);
prednacitaj(['ahoj', 'kam']);
$('hraj').addEventListener('click', () => {
  odomkni();
  try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch {}
  $('uvod').hidden = true;
  ukazOstrov();
  if (!stav.videl.ahoj) { stav.videl.ahoj = true; uloz(); povedz('ahoj'); } else povedz('kam');
});
setTimeout(() => { if (!$('uvod').hidden) povedz('vyberPostavu'); }, 600);
svet.pozastav(false);
kreslHviezdy();
