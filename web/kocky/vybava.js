// Výbava za mimoriadne výkony v Kockovej hore: prilba, meč, kuša, štít, lampáš, brnenie a koruna.
// Každá vec má tri stupne (železná → zlatá → diamantová). Stupeň sa počíta zo stavu (stav.vykon, stav.dni),
// takže sa nedá stratiť a na všetkých zariadeniach je rovnaký. Kto čo nosí, je v stav.oblek.
import * as THREE from '/three.module.min.js';
import { h, tukni, zatras } from './stanice.js';
import { postavaSVG, POSTAVY } from './postavy.js';
import { zvuk, povedz, umlkni } from './zvuk.js';

export const VYBAVA = [
  { id: 'prilba', kluc: 'zila_ok', prahy: [10, 30, 60], ako: 'žily vykopané bez chyby (Diamantová žila)', nazvy: ['železná prilba', 'zlatá prilba', 'diamantová prilba'] },
  { id: 'mec', kluc: 'pocty_seria', prahy: [10, 25, 50], ako: 'príkladov po sebe bez chyby (Počítaj sám)', nazvy: ['železný meč', 'zlatý meč', 'diamantový meč'] },
  { id: 'kusa', kluc: 'slova_ok', prahy: [10, 30, 70], ako: 'slov poskladaných bez chyby (Písmenková žila)', nazvy: ['železná kuša', 'zlatá kuša', 'diamantová kuša'] },
  { id: 'stit', kluc: 'bludisko_presne', prahy: [5, 15, 30], ako: 'bludísk bez zbytočného kroku', nazvy: ['železný štít', 'zlatý štít', 'diamantový štít'] },
  { id: 'lampas', kluc: ['rady_ok', 'hodiny_ok', 'eura_ok', 'tvary_ok'], prahy: [15, 40, 90], ako: 'úloh bez chyby v Čo bude ďalej, Hodinách, Eurách a Tvaroch – v tmavom bludisku svieti ďalej', nazvy: ['železný lampáš', 'zlatý lampáš', 'diamantový lampáš'] },
  { id: 'brnenie', kluc: 'dni', prahy: [3, 7, 15], ako: 'rôznych dní, keď hral v hore', nazvy: ['železné brnenie', 'zlaté brnenie', 'diamantové brnenie'] },
  { id: 'koruna', kluc: 'vsetko', prahy: [1, 2, 3], ako: 'všetky ostatné veci aspoň v tomto stupni', nazvy: ['strieborná koruna', 'zlatá koruna', 'diamantová koruna'] },
];
export const VYBAVA_ID = VYBAVA.map((v) => v.id);
const FARBA = [null, ['#d5dbe2', '#8e98a3'], ['#ffd23f', '#d99a1e'], ['#5ff3f0', '#1fb5b9']];
const FARBA_KORUNY = [null, ['#e9eef3', '#a7b0ba'], ['#ffd23f', '#d99a1e'], ['#5ff3f0', '#1fb5b9']];
const farba = (id, t) => (id === 'koruna' ? FARBA_KORUNY : FARBA)[t] || ['#9aa', '#677'];

// súčty výkonov zo všetkých zariadení
export function vykony(stav) {
  const s = {};
  for (const z of Object.values(stav.vykon || {})) for (const [k, v] of Object.entries(z)) {
    if (k === 'pocty_teraz') continue;
    s[k] = k === 'pocty_seria' ? Math.max(s[k] || 0, v) : (s[k] || 0) + v;
  }
  s.dni = Object.keys(stav.dni || {}).length;
  return s;
}
const hodnotaVeci = (s, v) => [v.kluc].flat().reduce((a, k) => a + (s[k] || 0), 0);
export function urovneVybavy(stav) {
  const s = vykony(stav), u = {};
  for (const v of VYBAVA) if (v.kluc !== 'vsetko') u[v.id] = v.prahy.filter((p) => hodnotaVeci(s, v) >= p).length;
  u.koruna = Math.min(...VYBAVA.filter((v) => v.kluc !== 'vsetko').map((v) => u[v.id]));
  return u;
}
export function postupVeci(stav, v) {
  const s = vykony(stav), u = urovneVybavy(stav)[v.id];
  if (v.kluc === 'vsetko') return { teraz: u, ciel: Math.min(3, u + 1), hodnota: u, nasledujuci: u >= 3 ? null : u + 1 };
  const hodnota = hodnotaVeci(s, v);
  return { teraz: u, hodnota, nasledujuci: u >= 3 ? null : v.prahy[u] };
}

// ---------- 2D ikony (pixely 16×16) ----------
const IKONY = {
  prilba: ['    xxxxxxxx    ', '  xxyyyyyyyyxx  ', ' xyyyyyyyyyyyyx ', ' xyyyyyyyyyyyyx ', 'xyyyyyyyyyyyyyyx', 'xyyxxxxxxxxxxyyx', 'xyyx        xyyx', 'xyyx        xyyx', 'xyyx        xyyx', 'xxxx        xxxx'],
  mec: ['             xxx', '            xyyx', '           xyyx ', '          xyyx  ', '         xyyx   ', '        xyyx    ', '       xyyx     ', '  xx  xyyx      ', '  xyxxyyx       ', '   xyyyx        ', '   xxyx         ', '  xbbxyx        ', ' xbbx xx        ', 'xbbx            ', 'xxx             '],
  kusa: ['                ', ' xxxxxxxxxxxxxx ', 'xyyyyyyyyyyyyyyx', ' xx    xx    xx ', '       xx       ', '       bb       ', '       bb       ', '      xbbx      ', '       bb       ', '       bb       ', '       bb       ', '      xbbx      ', '      xxxx      '],
  stit: ['xxxxxxxxxxxxxxxx', 'xyyyyyyyyyyyyyyx', 'xyyyyyyxxyyyyyyx', 'xyyyyyyxxyyyyyyx', 'xyyyyxxxxxxyyyyx', 'xyyyyxxxxxxyyyyx', 'xyyyyyyxxyyyyyyx', 'xyyyyyyxxyyyyyyx', ' xyyyyyyyyyyyyx ', '  xyyyyyyyyyyx  ', '   xyyyyyyyyx   ', '    xxyyyyxx    ', '      xxxx      '],
  lampas: ['      xxxx      ', '      x  x      ', '    xxxxxxxx    ', '    xyyyyyyx    ', '   xyllllllyx   ', '   xyllwwllyx   ', '   xyllwwllyx   ', '   xyllllllyx   ', '   xyllllllyx   ', '    xyyyyyyx    ', '    xxxxxxxx    '],
  brnenie: ['  xxx      xxx  ', ' xyyyx    xyyyx ', 'xyyyyyxxxxyyyyyx', 'xyyyyyyyyyyyyyyx', 'xyyxyyyyyyyyxyyx', 'xxxxyyyyyyyyxxxx', '   xyyyyyyyyx   ', '   xyyxxxxyyx   ', '   xyyyyyyyyx   ', '   xyyyyyyyyx   ', '   xxxxxxxxxx   '],
  koruna: ['                ', ' x     xx     x ', 'xyx   xyyx   xyx', 'xyyx xyyyyx xyyx', 'xyyyxyyyyyyxyyyx', 'xyyyyyyrryyyyyyx', 'xyyyyyyrryyyyyyx', 'xyyyyyyyyyyyyyyx', 'xxxxxxxxxxxxxxxx'],
};
export function ikonaVeci(id, t, cls = 'vec-ikona') {
  const [svetla, tmava] = t ? farba(id, t) : ['#5b5560', '#3a353f'];
  const f = { x: tmava, y: svetla, b: '#7a4e2a', l: t ? '#ffe45c' : '#6b6570', w: t ? '#ffffff' : '#7a7480', r: t ? '#e53935' : '#6b6570' };
  const r = IKONY[id], s = r.map((riadok, y) => [...riadok].map((c, x) => (c === ' ' ? '' : `<rect x="${x}" y="${y}" width="1.05" height="1.05" fill="${f[c]}"/>`)).join('')).join('');
  const tpl = document.createElement('template');
  tpl.innerHTML = `<svg class="${cls}" viewBox="0 ${-(16 - r.length) / 2} 16 16" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
  return tpl.content.firstChild;
}

// ---------- 2D postavička s výbavou (SVG) ----------
export function postavaSVGsVybavou(id, veci = [], urovne = {}, cls = 'kubko2d') {
  const svg = postavaSVG(id, cls);
  const nosi = veci.filter((v) => urovne[v] > 0);
  if (!nosi.length) return svg;
  svg.setAttribute('viewBox', '-3.5 -4 23 27');
  const r = (x, y, w, hh, f) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${f}"/>`;
  let pred = '', za = '';
  for (const v of nosi) {
    const [s, t] = farba(v, urovne[v]);
    if (v === 'prilba') pred += r(0.4, 1.6, 15.2, 3, s) + r(0.4, 1.6, 15.2, 0.8, t) + r(0.4, 1.6, 1.6, 8, s) + r(14, 1.6, 1.6, 8, s);
    if (v === 'brnenie') pred += r(1, 12.4, 14, 4.6, s) + r(1, 12.4, 14, 0.8, t) + r(7.4, 12.4, 1.2, 4.6, t) + r(4, 18.6, 3, 1.6, s) + r(9, 18.6, 3, 1.6, s);
    if (v === 'mec') pred += r(16.2, 3.5, 1.3, 10, s) + r(16.2, 3.5, 0.5, 10, '#fff') + r(14.8, 13.2, 4, 1.2, t) + r(16.3, 14.4, 1.1, 3, '#7a4e2a');
    if (v === 'stit') pred += r(-3, 8, 3.6, 7.5, s) + r(-3, 8, 3.6, 0.8, t) + r(-1.8, 10, 1.2, 3.5, t);
    if (v === 'kusa') za += r(10, -0.5, 7, 1.2, s) + r(13, -2, 1.2, 4.5, '#7a4e2a') + r(10, -0.5, 1, 2, t) + r(16, -0.5, 1, 2, t);
    if (v === 'lampas') pred += r(-2.8, 16.5, 0.6, 1.4, t) + r(-3.3, 17.7, 2.6, 3.4, t) + r(-2.8, 18.2, 1.6, 2.4, '#ffe45c');
    if (v === 'koruna') { const y = veci.includes('prilba') && urovne.prilba ? -1.6 : 0.2; pred += r(3, y, 10, 2.2, s) + r(3, y - 1.5, 1.6, 1.6, s) + r(7.2, y - 1.8, 1.6, 1.8, s) + r(11.4, y - 1.5, 1.6, 1.6, s) + r(7.5, y + 0.5, 1, 1, '#e53935'); }
  }
  svg.insertAdjacentHTML('afterbegin', za);
  svg.insertAdjacentHTML('beforeend', pred);
  return svg;
}

// ---------- 3D výbava na postavičke (predok pozerá na +z) ----------
const matC = new Map();
const mat = (f, extra) => { const k = f + (extra ? 'e' : ''); if (!matC.has(k)) matC.set(k, new THREE.MeshLambertMaterial({ color: f, ...(extra || {}) })); return matC.get(k); };
const kus = (rodic, w, hh, d, f, x, y, z, extra) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mat(f, extra)); m.position.set(x, y, z); m.userData.vybava = true; rodic.add(m); return m; };
export function oblec3D(model, veci = [], urovne = {}) {
  const hlava = model.userData.hlava, nohy = model.userData.nohy || [];
  if (!hlava) return model;
  for (const o of [...hlava.children, ...model.children, ...nohy.flatMap((n) => n.children)]) if (o.userData.vybava) o.parent.remove(o);
  for (const v of veci) {
    const t = urovne[v]; if (!t) continue;
    const [s, d] = farba(v, t);
    if (v === 'prilba') {
      kus(hlava, 0.9, 0.2, 0.9, s, 0, 0.42, 0); kus(hlava, 0.06, 0.5, 0.9, s, -0.45, 0.2, 0); kus(hlava, 0.06, 0.5, 0.9, s, 0.45, 0.2, 0);
      kus(hlava, 0.9, 0.5, 0.06, s, 0, 0.2, -0.45); kus(hlava, 0.92, 0.06, 0.06, d, 0, 0.32, 0.45);
    }
    if (v === 'brnenie') {
      kus(hlava, 0.88, 0.3, 0.88, s, 0, -0.26, 0); kus(hlava, 0.9, 0.05, 0.9, d, 0, -0.12, 0);
      for (const n of nohy) kus(n, 0.27, 0.16, 0.27, s, 0, -0.04, 0);
    }
    if (v === 'mec') {
      const g = new THREE.Group(); g.position.set(0.5, 0.5, 0.12); g.rotation.x = 0.35; g.userData.vybava = true; model.add(g);
      kus(g, 0.08, 0.62, 0.04, s, 0, 0.36, 0); kus(g, 0.26, 0.06, 0.08, d, 0, 0.05, 0); kus(g, 0.07, 0.18, 0.07, '#7a4e2a', 0, -0.06, 0);
    }
    if (v === 'stit') { kus(model, 0.06, 0.5, 0.44, s, -0.48, 0.62, 0.04); kus(model, 0.07, 0.3, 0.1, d, -0.5, 0.62, 0.04); kus(model, 0.07, 0.1, 0.3, d, -0.5, 0.66, 0.04); }
    if (v === 'kusa') {
      const g = new THREE.Group(); g.position.set(0, 0.85, -0.45); g.rotation.z = 0.5; g.userData.vybava = true; model.add(g);
      kus(g, 0.1, 0.1, 0.12, '#7a4e2a', 0, 0, 0); kus(g, 0.08, 0.6, 0.06, '#7a4e2a', 0, -0.2, 0); kus(g, 0.62, 0.06, 0.06, s, 0, 0.05, -0.03);
    }
    if (v === 'lampas') {
      kus(model, 0.18, 0.2, 0.18, '#ffe45c', 0.44, 0.24, -0.22, { emissive: new THREE.Color('#ffb300'), emissiveIntensity: 0.9 });
      kus(model, 0.22, 0.04, 0.22, s, 0.44, 0.36, -0.22); kus(model, 0.22, 0.04, 0.22, s, 0.44, 0.13, -0.22);
    }
    if (v === 'koruna') {
      const y = veci.includes('prilba') && urovne.prilba ? 0.62 : 0.48;
      kus(hlava, 0.62, 0.12, 0.62, s, 0, y, 0);
      for (const [x, z] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25], [0, 0.27], [0, -0.27]]) kus(hlava, 0.1, 0.14, 0.1, s, x, y + 0.13, z);
      kus(hlava, 0.08, 0.08, 0.04, '#e53935', 0, y, 0.32);
    }
  }
  return model;
}

// ---------- šatník: dieťa oblieka svoju postavičku (alebo figúrku v dedine) ----------
// kto = { meno postavy (id), veci: [...], nastav(veci) }
export function ukazSatnik(el, stav, kto, naZavri) {
  umlkni();
  const urovne = urovneVybavy(stav);
  const nahlad = h('div', 'satnik-postava');
  const kresliNahlad = () => nahlad.replaceChildren(postavaSVGsVybavou(kto.postava, kto.veci, urovne, 'satnik-svg'));
  const karty = VYBAVA.map((v) => {
    const p = postupVeci(stav, v), t = urovne[v.id];
    const bar = p.nasledujuci ? h('div', 'satnik-bar', {}, h('i', '', { style: { width: Math.min(100, (p.hodnota / p.nasledujuci) * 100) + '%' } })) : null;
    const hviezdy = h('div', 'satnik-stupen', {}, [1, 2, 3].map((i) => h('i', i <= t ? 'ma' : '')));
    const b = h('button', 'satnik-vec' + (t ? '' : ' zamknuta') + (kto.veci.includes(v.id) && t ? ' oblecena' : ''), { 'aria-label': v.nazvy[Math.max(0, t - 1)] },
      ikonaVeci(v.id, t), hviezdy, bar, t ? null : h('span', 'zamok', {}, '🔒'));
    tukni(b, () => {
      if (!t) { zatras(b); povedz('vybavaZamknute'); return; }
      const i = kto.veci.indexOf(v.id);
      if (i >= 0) { kto.veci.splice(i, 1); zvuk.zober(); } else { kto.veci.push(v.id); zvuk.poloz(); povedz('v_' + v.id + t); }
      b.classList.toggle('oblecena', kto.veci.includes(v.id));
      kto.nastav([...kto.veci]); kresliNahlad();
    });
    return b;
  });
  const zavri = h('button', 'tl-kruh satnik-zavri', { 'aria-label': 'Zavrieť' }, '✔');
  tukni(zavri, () => { umlkni(); el.hidden = true; naZavri?.(); });
  kresliNahlad();
  el.replaceChildren(h('div', 'satnik', {}, h('div', 'satnik-vlavo', {}, nahlad, h('div', 'satnik-meno', {}, POSTAVY[kto.postava]?.meno || '')), h('div', 'satnik-veci', {}, karty), zavri));
  el.hidden = false;
  povedz('vybavaPanel');
}

// oslava novej veci (alebo vyššieho stupňa)
export function ukazNovuVec(el, id, t, postavaEl = null) {
  return new Promise((ok) => {
    const v = VYBAVA.find((x) => x.id === id);
    const tl = h('button', 'tl-velke hlavne', { 'aria-label': 'Super' }, '✔');
    el.replaceChildren(h('div', 'nova-vec', {}, h('div', 'nova-vec-lucie'), ikonaVeci(id, t, 'nova-vec-ikona'), postavaEl ? h('div', 'nova-vec-postava', {}, postavaEl) : null, h('div', 'satnik-stupen velky', {}, [1, 2, 3].map((i) => h('i', i <= t ? 'ma' : ''))), tl));
    el.hidden = false;
    zvuk.fanfara();
    povedz(['vybavaNova', 'v_' + id + t]);
    tukni(tl, () => { umlkni(); el.hidden = true; ok(); });
    void v;
  });
}
