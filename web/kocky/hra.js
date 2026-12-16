// Kockový ostrov – hlavná slučka: ostrov → stanica (5 úloh) → odmena v kockách → stavanie vlastného domu.
import { vytvorSvet, STANICE, POZEMOK } from './svet.js';
import { hrajKolo, kubkoSVG, h, zatras, MAX_UROVEN, nastavPostavu2D, nastavKreslenie, maxUroven } from './stanice.js';
import { HORA } from './hora.js';
import { nastavLampas } from './bludisko.js';
import { VYBAVA, VYBAVA_ID, urovneVybavy, vykony, postavaSVGsVybavou, ukazSatnik, ukazNovuVec } from './vybava.js';
import { POSTAVY, POSTAVY_ID, FIGURKY, ZVIERATA, figurkaIkona, postavaSVG } from './postavy.js';
import { kockaURL, texturaURL, STAVEBNE, MATERIALY } from './textury.js';
import { ODMENY } from './data.js';
import { zvuk, povedz, odomkni, nastavTicho, ztlmene, umlkni, prednacitaj } from './zvuk.js';
import { migruj, batoh, pridaj, nastavUroven, zariadenie } from './stav.js';
import * as sync from './sync.js';
import { spustCasovac, overRodica, zadajPin, odtlacokPinu, zmenLimit, pridajCas, odohraneDnes, zostava, limitZapnuty, maPin, dnes as dnesCas } from './casovac.js';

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
const JE_HORA = new Set(HORA.map((p) => p.id));

// ---------- výbava (kto čo nosí) ----------
function aplikujVybavu() {
  const urovne = urovneVybavy(stav), fig = {};
  for (const [k, v] of Object.entries(stav.oblek || {})) if (k !== 'hrac') fig[k] = v;
  svet.nastavVybavu({ hrac: stav.oblek?.hrac || [], fig, urovne });
  nastavLampas(urovne.lampas);
}
nastavKreslenie((id, cls) => postavaSVGsVybavou(id, stav.oblek?.hrac || [], urovneVybavy(stav), cls));
// výkony v hore (počítadlá pre výbavu); ukladajú sa po zariadeniach
function vykon(k) {
  const v = ((stav.vykon ||= {})[zariadenie] ||= {});
  if (k === 'pocty_ok') { v.pocty_teraz = (v.pocty_teraz || 0) + 1; v.pocty_seria = Math.max(v.pocty_seria || 0, v.pocty_teraz); }
  else if (k === 'pocty_zle') v.pocty_teraz = 0;
  else v[k] = (v[k] || 0) + 1;
  ulozLokalne();
}
const dnes = () => new Date().toLocaleDateString('sv-SE');
// nové veci (alebo vyšší stupeň), ktoré dieťa ešte nevidelo → oslava a hneď si ich oblečie
async function oslavNoveVeci() {
  const urovne = urovneVybavy(stav), nove = [];
  for (const id of VYBAVA_ID) if (urovne[id] > (stav.videl['v:' + id] || 0)) { nove.push([id, urovne[id]]); stav.videl['v:' + id] = urovne[id]; }
  if (!nove.length) return;
  const hrac = (stav.oblek.hrac ||= []);
  for (const [id] of nove) if (!hrac.includes(id)) hrac.push(id);
  stav.oblekZmena = Date.now();
  uloz(); aplikujVybavu();
  for (const [id, t] of nove) await ukazNovuVec($('nova-vec'), id, t, kubkoSVG('nova-vec-svg'));
}

// ---------- ostrov ----------
const znacky = {};
for (const [id, s] of Object.entries(STANICE)) {
  if (id === 'dom') continue;
  const b = h('button', 'znacka ' + id, { 'aria-label': id }, h('span', 'ikona', {}, s.ikona), h('span', 'hviezdy'));
  b.addEventListener('click', () => (id === 'hora' ? chodNaHoru() : chodNaStanicu(id)));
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
      : svet.premietni(s.x + 0.5, id === 'bana' ? 7.5 : id === 'hora' ? 15 : 6.5, s.z + 0.5);
    b.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
    b.style.visibility = p.vidno ? 'visible' : 'hidden';
  }
});

let zaneprazdneny = false;
function ukazOstrov() {
  svet.rezim('ostrov'); svet.pozastav(false);
  $('ostrov-ui').hidden = false; $('dom-ui').hidden = true; $('stanica').hidden = true; $('odmena').hidden = true; $('hora').hidden = true;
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
  const hora = JE_HORA.has(id);
  $('ostrov-ui').hidden = true; $('odmena').hidden = true; $('hora').hidden = true;
  const el = $('stanica'); el.hidden = false;
  svet.pozastav(true);
  const prvyRaz = !stav.videl[id];
  stav.videl[id] = true; uloz();
  const uroven = stav.uroven[id] || 1;
  const info = {};
  if (hora) nastavLampas(urovneVybavy(stav).lampas);
  const chyby = await hrajKolo(id, uroven, el, { prvyRaz, info, vykon, trieda: hora ? 'hora-poschodie' : '' });
  el.hidden = true;
  if (chyby == null) { uloz(); if (hora) { ukazHoru(); povedz('horaKam'); } else { ukazOstrov(); povedz('kam'); } return; }
  if (hora) stav.dni[dnes()] = 1;
  // odmena
  stav.kola[id] = (stav.kola[id] || 0) + 1;
  const ziskane = [];
  for (let i = 0; i < 6; i++) { const m = ODMENY[id][Math.floor(Math.random() * ODMENY[id].length)]; ziskane.push(m); pridaj(stav, m); }
  // figúrka do dediny: z Cestičky zvieratko, ku ktorému došiel naposledy, inak náhodná
  const figurka = id === 'cesta' && info.zviera ? info.zviera : FIGURKY[Math.floor(Math.random() * FIGURKY.length)];
  pridaj(stav, 'f:' + figurka);
  let novaUroven = false;
  if (chyby <= 1 && uroven < maxUroven(id)) { nastavUroven(stav, id, uroven + 1); novaUroven = true; }
  uloz();
  await oslavNoveVeci();
  ukazOdmenu(id, ziskane, novaUroven, figurka);
}

function ukazOdmenu(id, ziskane, novaUroven, figurka) {
  const el = $('odmena');
  const kocky = h('div', 'odmena-kocky', {}, ziskane.map((m, i) => { const k = h('img', 'kocka', { src: kockaURL(m), alt: MATERIALY[m].nazov }); k.style.animationDelay = `${0.3 + i * 0.25}s`; return k; }));
  const hora = JE_HORA.has(id);
  const ostrov = h('button', 'tl-velke', { 'aria-label': hora ? 'Do hory' : 'Na ostrov' }, hora ? '⛰️' : '🏝️');
  const znova = h('button', 'tl-velke', { 'aria-label': 'Ešte raz' }, '🔁');
  const dom = h('button', 'tl-velke hlavne', { 'aria-label': 'Stavať dom' }, '🏠');
  ostrov.addEventListener('click', () => { umlkni(); if (hora) { ukazHoru(); povedz('horaKam'); } else { ukazOstrov(); povedz('kam'); } });
  znova.addEventListener('click', () => { umlkni(); hrajStanicu(id); });
  dom.addEventListener('click', () => { umlkni(); ukazDom(); });
  el.replaceChildren(h('div', 'odmena-obsah', {},
    h('div', 'odmena-kubko', {}, kubkoSVG()),
    h('div', 'truhla-velka', {}, '🎁'),
    kocky,
    h('div', 'odmena-figurka', {}, figurkaIkona(figurka, 'odmena-fig')),
    novaUroven ? h('div', 'nova-uroven', {}, stav.uroven[id] > 5 ? '⭐×' + stav.uroven[id] : '⭐'.repeat(stav.uroven[id])) : null,
    h('div', 'odmena-tl', {}, ostrov, znova, dom)));
  el.hidden = false;
  zvuk.fanfara();
  ziskane.forEach((_, i) => setTimeout(() => zvuk.cink(), 300 + i * 250));
  povedz(novaUroven ? ['kolo', 'figurkaOdmena', 'levelUp'] : ['kolo', 'figurkaOdmena']);
}

// ---------- Kocková hora: rez horou s poschodiami ----------
async function chodNaHoru() {
  if (zaneprazdneny) return;
  zaneprazdneny = true; zvuk.klik(); umlkni();
  znacky.hora.classList.add('stlacena');
  await svet.kubkoKStanici('hora');
  znacky.hora.classList.remove('stlacena');
  zaneprazdneny = false;
  ukazHoru();
  if (!stav.videl.hora) { stav.videl.hora = true; uloz(); povedz('horaIntro'); } else povedz('horaKam');
}
function otvorSatnik(kto, spat) {
  ukazSatnik($('satnik'), stav, kto, spat);
}
function satnikHraca(spat) {
  otvorSatnik({ postava, veci: [...(stav.oblek.hrac || [])], nastav: (v) => { stav.oblek.hrac = v; stav.oblekZmena = Date.now(); uloz(); aplikujVybavu(); } }, spat);
}
function ukazHoru() {
  svet.pozastav(true);
  for (const id of ['ostrov-ui', 'dom-ui', 'stanica', 'odmena']) $(id).hidden = true;
  const el = $('hora');
  const poschodia = HORA.map((p, i) => {
    const u = stav.uroven[p.id] || 1, max = maxUroven(p.id);
    const b = h('button', 'poschodie', { 'aria-label': p.nazov, 'data-id': p.id },
      h('span', 'poschodie-ikona', {}, p.ikona),
      h('span', 'poschodie-hviezdy' + (max > 5 ? ' vela' : ''), {}, '⭐'.repeat(u)));
    b.style.setProperty('--i', i);
    b.addEventListener('click', () => { zvuk.klik(); umlkni(); hrajStanicu(p.id); });
    return b;
  });
  const spat = h('button', 'tl-kruh', { 'aria-label': 'Späť na ostrov' }, '🏝️');
  spat.addEventListener('click', () => { umlkni(); ukazOstrov(); povedz('kam'); });
  const satnik = h('button', 'tl-kruh satnik-tl', { 'aria-label': 'Výbava' }, kubkoSVG('satnik-tl-svg'), h('b', '', {}, '🛡️'));
  satnik.addEventListener('click', () => { zvuk.klik(); satnikHraca(() => ukazHoru()); });
  el.replaceChildren(h('div', 'hora-obal', {},
    h('div', 'hora-kopec', {}, h('div', 'hora-sneh')),
    h('div', 'hora-poschodia', {}, poschodia),
    h('div', 'hora-banik', {}, kubkoSVG('hora-banik-svg')),
    h('div', 'roh vlavo-hore', {}, spat),
    h('div', 'roh vpravo-hore', {}, satnik)));
  el.style.setProperty('--kamen', `url(${texturaURL('kamen')})`); el.style.setProperty('--sneh', `url(${texturaURL('vlnaBiela')})`); el.style.setProperty('--dosky', `url(${texturaURL('dosky')})`);
  el.hidden = false;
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
  if (!chodenie && svet.chodec) svet.zvolChodca(null);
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
  $('hora').hidden = true; vypniOci(); svet.zvolChodca(null);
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
  if ($('dom-ui').hidden || svet.fpvZapnute) return;
  if (chodenie) {
    // ťuknutie na figúrku (alebo na seba) = s ňou budem chodiť
    const v = svet.domVyberChodca(e);
    if (v) { svet.zvolChodca(v.hrac ? null : v.kluc); zvuk.cink(); kreslNastroj(); return; }
    const c = svet.domCiel(e);
    if (!c) return;
    if (svet.chodec && stav.dom[`${c[0]},${svet.vyska(c[0], c[1])},${c[1]}`]) { zvuk.zle(); return; }
    svet.chod(c); zvuk.klik(); return;
  }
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
  if ($('dom-ui').hidden || svet.fpvZapnute) return;
  const z = svet.domZasah(e, true);
  if (z?.zober && zoberKocku(z.zober.join(','))) { navigator.vibrate?.(40); povedz('domSpat'); }
});
svet.naPohyb((e) => {
  if ($('dom-ui').hidden || e.pointerType !== 'mouse' || svet.fpvZapnute) return;
  const z = svet.domZasah(e, kopanie);
  svet.ukazRamik(z?.poloz || z?.zober || null);
});

$('rezim-chod').addEventListener('click', () => {
  chodenie = true; zvuk.klik(); kreslNastroj(); kreslListu();
  const maFigurky = Object.values(stav.dom).some((m) => m.startsWith('f:'));
  povedz(maFigurky && (stav.videl.vyberChodca || 0) < 3 ? ['domChod', 'domVyber'] : 'domChod');
  if (maFigurky) stav.videl.vyberChodca = (stav.videl.vyberChodca || 0) + 1;
});
// ---------- pohľad vlastnými očami: prechádzka po dedine ----------
const klavesy = new Set();
let ociSlucka = 0;
function zapniOci() {
  if (svet.fpvZapnute) return;
  umlkni(); zvuk.klik();
  svet.fpv(true);
  $('dom-ui').classList.add('fpv'); $('fpv-ui').hidden = false;
  povedz((stav.videl.oci || 0) < 3 ? 'domOci' : 'domOciZ');
  stav.videl.oci = (stav.videl.oci || 0) + 1; uloz();
  // klávesnica: W/S/šípky hore-dole idú, A/D úkrok, šípky vľavo-vpravo otáčajú, medzera skok
  const krok = () => {
    if (!svet.fpvZapnute) return;
    const k = (a) => a.some((x) => klavesy.has(x));
    svet.fpvKlavesy((k(['d', 'D']) ? 1 : 0) - (k(['a', 'A']) ? 1 : 0), (k(['w', 'W', 'ArrowUp']) ? 1 : 0) - (k(['s', 'S', 'ArrowDown']) ? 1 : 0));
    const ot = (k(['ArrowRight', 'e', 'E']) ? 1 : 0) - (k(['ArrowLeft', 'q', 'Q']) ? 1 : 0);
    if (ot) svet.fpvOtoc(ot * 0.045, 0);
    ociSlucka = requestAnimationFrame(krok);
  };
  ociSlucka = requestAnimationFrame(krok);
}
function vypniOci() {
  if (!svet.fpvZapnute) return;
  cancelAnimationFrame(ociSlucka); klavesy.clear();
  svet.fpvPohyb(0, 0); svet.fpvKlavesy(0, 0);
  svet.fpv(false);
  $('dom-ui').classList.remove('fpv'); $('fpv-ui').hidden = true;
  pakaDoStredu();
}
$('rezim-oci').addEventListener('click', zapniOci);
$('fpv-von').addEventListener('click', () => { zvuk.klik(); vypniOci(); chodenie = true; kreslNastroj(); });
$('fpv-skok').addEventListener('pointerdown', (e) => { e.preventDefault(); svet.fpvSkok(); });
window.addEventListener('keydown', (e) => {
  if (!svet.fpvZapnute) return;
  if (e.key === ' ') { svet.fpvSkok(); e.preventDefault(); return; }
  if (e.key === 'Escape') { vypniOci(); chodenie = true; kreslNastroj(); return; }
  klavesy.add(e.key); if (e.key.startsWith('Arrow')) e.preventDefault();
});
window.addEventListener('keyup', (e) => klavesy.delete(e.key));
window.addEventListener('blur', () => klavesy.clear());
// joystick pod ľavým palcom
const joy = $('fpv-joy'), paka = joy.querySelector('.fpv-paka');
let joyPrst = null;
function pakaDoStredu() { joyPrst = null; paka.style.transform = ''; svet.fpvPohyb(0, 0); }
function joyPohyb(e) {
  const r = joy.getBoundingClientRect(), R = r.width / 2;
  let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R);
  const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
  paka.style.transform = `translate(${dx}px, ${dy}px)`;
  svet.fpvPohyb(dx / R, -dy / R);
}
joy.addEventListener('pointerdown', (e) => { e.preventDefault(); joy.setPointerCapture(e.pointerId); joyPrst = e.pointerId; joyPohyb(e); });
joy.addEventListener('pointermove', (e) => { if (e.pointerId === joyPrst) joyPohyb(e); });
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) joy.addEventListener(ev, (e) => { if (e.pointerId === joyPrst) pakaDoStredu(); });

// figúrka došla na nové miesto → presuň ju v dome (aj s výbavou)
svet.naPresun((stary, novy) => {
  const m = stav.dom[stary];
  if (!m || stav.dom[novy]) return false;
  delete stav.dom[stary]; stav.dom[novy] = m; stav.domZmena = Date.now();
  if (stav.oblek[stary]) { stav.oblek[novy] = stav.oblek[stary]; delete stav.oblek[stary]; stav.oblekZmena = Date.now(); }
  const i = historia.indexOf(stary); if (i >= 0) historia[i] = novy;
  uloz(); aplikujVybavu(); svet.nastavDom(stav.dom); kreslListu();
  return true;
});
// šatník v dedine: oblieka toho, kto práve chodí (seba alebo figúrku postavičky)
$('tl-satnik').addEventListener('click', () => {
  zvuk.klik();
  const k = chodenie ? svet.chodec : null, m = k && stav.dom[k];
  const id = m && m.startsWith('f:') ? m.slice(2) : null;
  if (k && !POSTAVY[id]) { zatras($('tl-satnik')); povedz('vybavaLenPostavy'); return; }
  if (!k) { satnikHraca(); return; }
  otvorSatnik({ postava: id, veci: [...(stav.oblek[k] || [])], nastav: (v) => { if (v.length) stav.oblek[k] = v; else delete stav.oblek[k]; stav.oblekZmena = Date.now(); uloz(); aplikujVybavu(); } });
});
svet.naKrok(() => zvuk.krok());
$('rezim-klad').addEventListener('click', () => { kopanie = false; chodenie = false; zvuk.klik(); kreslNastroj(); kreslListu(); povedz('domStavanie'); });
$('rezim-kop').addEventListener('click', () => { kopanie = true; chodenie = false; zvuk.klik(); kreslNastroj(); kreslListu(); povedz('domKopanie'); });
$('spat-krok').addEventListener('click', () => {
  while (historia.length && !stav.dom[historia.at(-1)]) historia.pop();
  if (!historia.length) { zatras($('spat-krok')); return; }
  zoberKocku(historia.at(-1)); povedz('domSpat');
});
$('dom-spat').addEventListener('click', () => { umlkni(); vypniOci(); ukazOstrov(); povedz('kam'); });
$('dom-otoc-l').addEventListener('click', () => { svet.otocDom(-Math.PI / 4); zvuk.klik(); });
$('dom-otoc-p').addEventListener('click', () => { svet.otocDom(Math.PI / 4); zvuk.klik(); });
$('tl-dom').addEventListener('click', () => chodDomov());

// ---------- zvuk ----------
const kreslZvuk = () => { $('tl-zvuk').textContent = ztlmene ? '🔇' : '🔊'; };
$('tl-zvuk').addEventListener('click', () => { nastavTicho(!ztlmene); kreslZvuk(); });
kreslZvuk();

// ---------- pre rodičov (podržať ⚙️) ----------
let drz = null;
$('tl-rodic').addEventListener('pointerdown', () => { $('tl-rodic').classList.add('drzi'); drz = setTimeout(async () => { if (await overRodica($('pin'), stav)) ukazRodicom(); }, 1500); });
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) $('tl-rodic').addEventListener(ev, () => { clearTimeout(drz); $('tl-rodic').classList.remove('drzi'); });
const NAZVY = { stavba: '🧱 Stavenisko (počty, farby, vzory, obrázky)', bana: '⛏️ Baňa (počítanie, porovnávanie, + a −)', pismenka: '🔤 Písmenká (prvá hláska)', cesta: '🐑 Cestička (smery, plánovanie)',
  ...Object.fromEntries(HORA.map((p) => [p.id, `⛰️ ${p.ikona} ${p.nazov} (${p.popis})`])) };
function ukazRodicom() {
  const el = $('rodic-panel');
  const riadky = Object.entries(NAZVY).map(([id, nazov]) => {
    const u = h('b', '', {}, String(stav.uroven[id] || 1));
    const minus = h('button', '', {}, '−'), plus = h('button', '', {}, '+');
    minus.onclick = () => { nastavUroven(stav, id, Math.max(1, (stav.uroven[id] || 1) - 1)); u.textContent = stav.uroven[id]; uloz(); };
    plus.onclick = () => { nastavUroven(stav, id, Math.min(maxUroven(id), (stav.uroven[id] || 1) + 1)); u.textContent = stav.uroven[id]; uloz(); };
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
    panelCas(),
    h('p', '', {}, 'Úroveň (1–5) sa sama zvýši po kole s najviac jednou chybou. Tu ju môžete upraviť.'),
    ...riadky,
    h('p', '', {}, `Postavených kociek v dome: ${Object.keys(stav.dom).length}`),
    panelVybava(),
    panelSync(),
    h('div', 'tlacidla', {}, darcek, zmaz, zavri)));
  el.hidden = false;
}

// ---------- čas hrania (denný limit + PIN rodiča) ----------
function panelCas() {
  const obal = h('div', 'sync cas-panel');
  const kresli = () => {
    const s = stav, l = s.limit || {}, min = l.minut || 0, z = zostava(s), navyse = l.pridane?.[dnesCas()] || 0;
    const odohrane = Math.round(odohraneDnes(s) / 60);
    const chip = (txt, v) => {
      const b = h('button', 'cas-chip' + (min === v ? ' vybrany' : ''), {}, txt);
      b.onclick = async () => {
        if (v && !maPin(stav)) {   // bez PIN-u by si to dieťa vedelo vypnúť
          const p1 = await zadajPin($('pin'), 'Najprv si zvoľte PIN rodiča (4 číslice)'); if (!p1) return;
          const p2 = await zadajPin($('pin'), 'Zopakujte PIN'); if (!p2) return;
          if (p1 !== p2) { zatras(obal); return; }
          zmenLimit(stav, (x) => { x.pin = odtlacokPinu(p1); });
        }
        zmenLimit(stav, (x) => { x.minut = v; }); uloz(); casovac.kontrola(); kresli();
      };
      return b;
    };
    const pinTl = h('button', 'tl-text', {}, maPin(s) ? 'Zmeniť PIN' : 'Nastaviť PIN');
    pinTl.onclick = async () => {
      const p1 = await zadajPin($('pin'), 'Nový PIN rodiča (4 číslice)'); if (!p1) return;
      const p2 = await zadajPin($('pin'), 'Zopakujte PIN'); if (!p2) return;
      if (p1 !== p2) { zatras(obal); return; }
      zmenLimit(stav, (x) => { x.pin = odtlacokPinu(p1); }); uloz(); kresli();
    };
    const bezPinu = h('button', 'tl-text cervene', {}, 'Zrušiť PIN a limit');
    bezPinu.onclick = () => { zmenLimit(stav, (x) => { x.pin = ''; x.minut = 0; }); uloz(); casovac.kontrola(); kresli(); };
    const pridaj = (txt, v) => { const b = h('button', 'tl-text', {}, txt); b.onclick = () => { pridajCas(stav, v); uloz(); casovac.kontrola(); kresli(); }; return b; };
    const vrat = h('button', 'tl-text', {}, 'Bez pridaného času');
    vrat.onclick = () => { zmenLimit(stav, (x) => { delete x.pridane[dnesCas()]; }); uloz(); casovac.kontrola(); kresli(); };
    obal.replaceChildren(
      h('h3', '', {}, '⏱️ Čas hrania'),
      h('p', '', {}, 'Koľko minút denne sa môže hrať (spolu na všetkých pripojených tabletoch). Počíta sa len čas, keď sa naozaj hrá. ' +
        'Potom sa hra zamkne a odomknete ju PIN-om: na tablete cez 🔒 alebo na svojom telefóne (pripojte ho kódom ostrova nižšie a na zamknutej obrazovke pridajte čas).'),
      h('p', '', {}, h('b', '', {}, `Dnes: ${odohrane} min`), min ? (navyse < 0 ? ' · dnes bez limitu' : ` · zostáva ${Math.max(0, Math.ceil(z / 60))} min (limit ${min}${navyse ? ' + ' + navyse : ''} min)`) : ' · bez limitu'),
      h('div', 'cas-chipy', {}, chip('Bez limitu', 0), ...[15, 20, 30, 45, 60, 90, 120].map((v) => chip(v + ' min', v))),
      ...(min ? [h('p', '', {}, 'Pridať čas len na dnes:'), h('div', 'tlacidla', {}, pridaj('+15 min', 15), pridaj('+30 min', 30), pridaj('+1 hod', 60), pridaj('Dnes bez limitu', -1), ...(navyse ? [vrat] : []))] : []),
      h('div', 'tlacidla', {}, pinTl, ...(maPin(s) ? [bezPinu] : [])),
      h('p', 'cas-pozn', {}, maPin(s) ? 'S PIN-om sa aj tento panel otvára len po zadaní PIN-u. Zabudnutý PIN: na zamknutej obrazovke ťuknite 🔒 → „Zabudnutý PIN“ a zadajte kód ostrova.' : 'PIN zatiaľ nie je nastavený.'));
  };
  kresli();
  return obal;
}

function panelVybava() {
  const urovne = urovneVybavy(stav), s = vykony(stav);
  const STUPNE = ['ešte nemá', 'železná', 'zlatá', 'diamantová'];
  return h('div', 'sync', {},
    h('h3', '', {}, 'Výbava za výkony v hore'),
    h('p', '', {}, 'Každá vec má tri stupne. Dieťa ju dostane za mimoriadny výkon, nedá sa stratiť.'),
    ...VYBAVA.map((v) => {
      const t = urovne[v.id], dalsi = v.prahy[t];
      const stav2 = v.kluc === 'vsetko' ? '' : ` – ${[v.kluc].flat().reduce((a, k) => a + (s[k] || 0), 0)}${dalsi ? ' / ' + dalsi : ''} ${v.ako}`;
      return h('div', 'riadok', {}, h('span', '', {}, `${t ? v.nazvy[t - 1] : v.nazvy[0].split(' ').pop() + ' (' + STUPNE[0] + ')'}${v.kluc === 'vsetko' ? ' – ' + v.ako : stav2}`));
    }));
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
  svet.nastavDom(stav.dom); kreslHviezdy(); aplikujVybavu();
  if (!$('dom-ui').hidden) { kreslListu(); kreslNastroj(); }
}
sync.spust(() => stav, prevezmi, (st) => kresliSync(st));

// časový limit: po vypršaní sa hra zamkne, kým rodič nepridá čas
const casovac = spustCasovac({
  ziskaj: () => stav, uloz: ulozLokalne,
  odosli: (hned) => (hned ? sync.odesliHned() : sync.odesli()), stiahni: () => sync.stahni(),
  hraSa: () => $('uvod').hidden,
  el: $('zamok'), pinEl: $('pin'),
  kodOstrova: () => sync.stav.kod,
  zabudnuty: () => { zmenLimit(stav, (x) => { x.pin = ''; x.minut = 0; }); uloz(); },
  naZamok: (v) => { svet.pozastav(v); },
});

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
aplikujVybavu();
if (window.__kockyTest) Object.assign(window.__kockyTest, { svet, stav: () => stav });
svet.pozastav(false);
kreslHviezdy();
