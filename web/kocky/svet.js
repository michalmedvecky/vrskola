// 3D kockový svet: ostrov so stanicami a stavanie vlastného domu (three.js z koreňa webu).
import * as THREE from '/three.module.min.js';
import { MATERIALY, texturaCanvas } from './textury.js';
import { postava3D, zviera3D, figurka3D, POSTAVY } from './postavy.js';
import { oblec3D } from './vybava.js';

// ---------- materiály kociek ----------
const texCache = new Map();
function tex(id, pismeno) {
  const k = id + (pismeno || '');
  if (!texCache.has(k)) {
    const t = new THREE.CanvasTexture(texturaCanvas(id, pismeno));
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
    texCache.set(k, t);
  }
  return texCache.get(k);
}
const matCache = new Map();
function mat(id) {
  if (matCache.has(id)) return matCache.get(id);
  let m;
  const lam = (t, extra = {}) => new THREE.MeshLambertMaterial({ map: tex(t), ...extra });
  if (id === 'trava') { const bok = lam('travaBok'); m = [bok, bok, lam('trava'), lam('hlina'), bok, bok]; }
  else if (id === 'drevo') { const bok = lam('drevo'), vrch = lam('drevoVrch'); m = [bok, bok, vrch, vrch, bok, bok]; }
  else if (id === 'sklo') m = lam('sklo', { transparent: true, opacity: 0.75, depthWrite: false });
  else if (id === 'lava') m = lam('lava', { emissive: new THREE.Color('#ff6a00'), emissiveIntensity: 0.6 });
  else if (id === 'listie') m = lam('listie');
  else if (id.startsWith('pismeno:')) m = new THREE.MeshLambertMaterial({ map: tex('dosky', id.slice(8)) });
  else m = lam(MATERIALY[id] ? id : 'kamen');
  matCache.set(id, m);
  return m;
}
const kockaGeo = new THREE.BoxGeometry(1, 1, 1);

// Množina kociek → InstancedMesh pre každý materiál (rýchle aj na tablete).
class Kocky {
  constructor() { this.mapa = new Map(); }
  kluc(x, y, z) { return `${x},${y},${z}`; }
  daj(x, y, z, id) { this.mapa.set(this.kluc(x, y, z), id); }
  ma(x, y, z) { return this.mapa.has(this.kluc(x, y, z)); }
  postav(skupina, posun = [0, 0, 0], pevne = null) {
    for (const o of [...skupina.children]) if (o.userData.kocky) { skupina.remove(o); o.dispose?.(); }
    const podla = new Map();
    for (const [k, id] of this.mapa) {
      const [x, y, z] = k.split(',').map(Number);
      // skryté kocky (zo všetkých strán zakryté nepriehľadnými) netreba kresliť
      if (['trava', 'hlina', 'kamen', 'piesok'].includes(id) && this.zakryta(x, y, z)) continue;
      if (!podla.has(id)) podla.set(id, []);
      podla.get(id).push([x, y, z]);
    }
    const m4 = new THREE.Matrix4();
    const meshe = [];
    for (const [id, pole] of podla) {
      const mesh = new THREE.InstancedMesh(kockaGeo, mat(id), pole.length);
      pole.forEach(([x, y, z], i) => { m4.makeTranslation(x + 0.5 + posun[0], y + 0.5 + posun[1], z + 0.5 + posun[2]); mesh.setMatrixAt(i, m4); });
      mesh.userData = { kocky: true, coords: pole, id, pevne: pevne ? pevne(id) : false };
      if (id === 'sklo') mesh.renderOrder = 2;
      skupina.add(mesh); meshe.push(mesh);
    }
    return meshe;
  }
  zakryta(x, y, z) {
    const plne = (a, b, c) => { const id = this.mapa.get(this.kluc(a, b, c)); return id && id !== 'sklo' && id !== 'listie'; };
    return plne(x + 1, y, z) && plne(x - 1, y, z) && plne(x, y + 1, z) && plne(x, y - 1, z) && plne(x, y, z + 1) && plne(x, y, z - 1);
  }
}

// ---------- ostrov ----------
const N = 72, C = 36;
export const POZEMOK = { x: C - 12, z: C - 12, y: 2, velkost: 24 };   // miesto pre model dediny na ostrove
export const DEDINA = { velkost: 96, vyska: 32 };                       // skutočný pozemok, kde sa stavia
const MIERKA = POZEMOK.velkost / DEDINA.velkost;
export const STANICE = {
  stavba:   { x: C - 17, z: C - 17, ikona: '🧱' },
  bana:     { x: C + 16, z: C - 17, ikona: '⛏️' },
  pismenka: { x: C - 17, z: C + 16, ikona: '🔤' },
  cesta:    { x: C + 16, z: C + 16, ikona: '🐑' },
  dom:      { x: C, z: C, ikona: '🏠' },
  hora:     { x: C + 1, z: C - 22, ikona: '⛰️' },
};
// Kocková hora na severe ostrova (výška navyše nad terénom)
function horaVyska(x, z) {
  const dx = x - STANICE.hora.x, dz = z - STANICE.hora.z;
  const d = Math.hypot(dx, dz * 1.15) + Math.sin(x * 1.7 + z * 0.9) * 0.45;
  return Math.max(0, Math.floor(14 - d * 1.6));
}

function rnd(seed) { let s = seed; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function vyskaOstrova() {
  const r = rnd(7);
  const vlny = Array.from({ length: 5 }, () => ({ a: r() * Math.PI * 2, f: 2 + Math.floor(r() * 4), s: 0.6 + r() * 1.2 }));
  const v = [];
  for (let x = 0; x < N; x++) { v[x] = []; for (let z = 0; z < N; z++) {
    const dx = x + 0.5 - C, dz = z + 0.5 - C, uhol = Math.atan2(dz, dx);
    const R = 29 + vlny.reduce((s, w) => s + Math.sin(uhol * w.f + w.a) * w.s, 0) * 0.6;
    const d = Math.hypot(dx, dz) / R;
    let h = d > 1 ? 0 : d > 0.9 ? 1 : 2;
    // kopec nad baňou
    const bx = x - STANICE.bana.x, bz = z - STANICE.bana.z;
    const kb = Math.max(0, 5 - Math.hypot(bx * 0.8, bz * 0.8 + 1.5));
    if (h >= 2) h += Math.floor(kb * 0.9);
    if (h >= 2) h += horaVyska(x, z);
    v[x][z] = h;
  } }
  return v;
}

function postavOstrov(kocky, ovecky) {
  const v = vyskaOstrova();
  const r = rnd(42);
  for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
    const h = v[x][z];
    if (h === 0) { if (Math.hypot(x - C, z - C) < 36) kocky.daj(x, -1, z, 'piesok'); continue; }
    for (let y = 0; y < h; y++) {
      const top = y === h - 1;
      let id = top ? (h === 1 ? 'piesok' : 'trava') : (y < h - 2 ? 'kamen' : 'hlina');
      if (top && h > 2 && h > 3) id = r() < 0.5 ? 'kamen' : 'trava';
      if (horaVyska(x, z) > 0 && h > 3) {
        // hora: kameň, navrchu sneh, na bokoch trblietavé rudy
        const odkryta = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => (v[x + dx]?.[z + dz] ?? 0) <= y);
        id = top ? (h >= 13 || (h >= 11 && r() < 0.6) ? 'vlnaBiela' : r() < 0.35 ? 'trava' : 'kamen') : 'kamen';
        if (!top && odkryta && y >= 2 && r() < 0.13) id = r() < 0.6 ? 'zlato' : 'diamant';
      }
      kocky.daj(x, y, z, id);
    }
  }
  // chodníčky z pozemku ku staniciam
  for (const k of ['stavba', 'bana', 'pismenka', 'cesta', 'hora']) {
    const s = STANICE[k];
    for (let t = 0; t <= 1; t += 0.02) {
      const x = Math.round(C + (s.x - C) * t), z = Math.round(C + (s.z - C) * t);
      if (v[x]?.[z] === 2 && (Math.abs(x - C) > 12 || Math.abs(z - C) > 12)) kocky.daj(x, 1, z, 'piesok');
    }
  }
  // stromy
  const strom = (x, z) => {
    const h = v[x]?.[z]; if (h !== 2) return;
    for (let y = 2; y < 5; y++) kocky.daj(x, y, z, 'drevo');
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let y = 4; y < 6; y++) if (!(Math.abs(dx) + Math.abs(dz) === 2 && y === 5)) if (!kocky.ma(x + dx, y, z + dz)) kocky.daj(x + dx, y, z + dz, 'listie');
    kocky.daj(x, 6, z, 'listie');
  };
  for (const [x, z] of [[-24, 0], [24, -3], [-3, 24], [-12, -20], [11, 22], [-22, 8], [22, 6], [-15, 15], [-26, -8], [25, 12], [9, 25], [-8, -25], [17, -9], [-18, -3], [3, 17], [-21, 20]]) strom(C + x, C + z);
  // kvietky
  for (let i = 0; i < 110; i++) {
    const x = Math.floor(r() * N), z = Math.floor(r() * N);
    if (v[x][z] === 2 && !kocky.ma(x, 2, z) && (Math.abs(x - C) > 13 || Math.abs(z - C) > 13)) {
      const id = ['vlnaCervena', 'vlnaZlta', 'vlnaBiela'][i % 3]; ovecky.kvety.push([x, z, id]);
    }
  }
  // stavenisko: lešenie z kmeňov, rozostavaná stena z tehál a farebná veža
  { const { x, z } = STANICE.stavba;
    for (const [dx, dz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) for (let y = 2; y < 6; y++) kocky.daj(x + dx, y, z + dz, 'drevo');
    for (let dx = -1; dx <= 2; dx++) { kocky.daj(x + dx, 6, z - 1, 'dosky'); kocky.daj(x + dx, 6, z + 2, 'dosky'); }
    for (let dx = 0; dx <= 1; dx++) for (let y = 2; y < 4 + dx; y++) kocky.daj(x + dx, y, z - 1, 'tehla');
    ['vlnaCervena', 'vlnaModra', 'vlnaZlta', 'vlnaZelena'].forEach((id, i) => kocky.daj(x + 3, 2 + i, z + 1, id));
    kocky.daj(x, 2, z + 2, 'tehla'); kocky.daj(x + 1, 2, z + 2, 'sklo');
  }
  // baňa: vchod do kopca a rudy
  { const { x, z } = STANICE.bana;
    const hz = z + 2;
    for (let y = 2; y < 4; y++) { kocky.mapa.delete(kocky.kluc(x, y, hz)); kocky.mapa.delete(kocky.kluc(x + 1, y, hz)); kocky.daj(x, y, hz - 1, 'tma'); kocky.daj(x + 1, y, hz - 1, 'tma'); }
    for (let dx = -1; dx <= 2; dx++) kocky.daj(x + dx, 4, hz, 'dosky');
    kocky.daj(x - 1, 2, hz, 'drevo'); kocky.daj(x - 1, 3, hz, 'drevo'); kocky.daj(x + 2, 2, hz, 'drevo'); kocky.daj(x + 2, 3, hz, 'drevo');
    for (const [dx, y, dz, id] of [[-2, 3, 0, 'zlato'], [3, 2, 1, 'diamant'], [1, 5, -1, 'zlato'], [-1, 4, -2, 'diamant']]) if (kocky.ma(x + dx, y, z + dz)) kocky.daj(x + dx, y, z + dz, id);
  }
  // písmenká: lávové jazierko, most a veža z písmenkových kociek
  { const { x, z } = STANICE.pismenka;
    for (let dx = -1; dx <= 3; dx++) for (let dz = 0; dz <= 1; dz++) kocky.daj(x + dx, 1, z + dz, 'lava');
    for (let dx = -2; dx <= 4; dx++) for (const dz of [-1, 2]) kocky.daj(x + dx, 1, z + dz, 'kamen');
    for (const dz of [0, 1]) { kocky.daj(x - 2, 1, z + dz, 'kamen'); kocky.daj(x + 4, 1, z + dz, 'kamen'); }
    kocky.daj(x, 2, z, 'dosky'); kocky.daj(x + 1, 2, z, 'dosky');
    ['A', 'B', 'C'].forEach((p, i) => kocky.daj(x - 3, 2 + i, z + 3, 'pismeno:' + p));
    kocky.daj(x - 2, 2, z + 3, 'pismeno:M');
  }
  // hora: tunel do bane so vstupom z dreva
  { const hx = STANICE.hora.x, hz = STANICE.hora.z;
    let z = hz + 2;
    for (; z < hz + 12 && (v[hx]?.[z] ?? 0) >= 5; z++) for (const x of [hx, hx + 1]) for (const y of [2, 3]) kocky.mapa.delete(kocky.kluc(x, y, z));
    const ustie = z - 1;
    for (const x of [hx, hx + 1]) { kocky.daj(x, 2, hz + 1, 'tma'); kocky.daj(x, 3, hz + 1, 'tma'); kocky.daj(x, 1, ustie, 'kamen'); }
    for (const x of [hx - 1, hx + 2]) for (const y of [2, 3]) kocky.daj(x, y, ustie, 'drevo');
    for (let x = hx - 1; x <= hx + 2; x++) kocky.daj(x, 4, ustie, 'dosky');
    ovecky.horaVchod = { x: hx + 1, z: ustie + 2 };
  }
  // cestička: ohrada
  { const { x, z } = STANICE.cesta;
    ovecky.ohrada = { x: x - 2, z: z - 2, w: 5 };
  }
}

function plotOhrady(skupina, o) {
  const m = mat('dosky');
  const stlp = new THREE.BoxGeometry(0.22, 0.9, 0.22);
  const latH = new THREE.BoxGeometry(1, 0.14, 0.12), latV = new THREE.BoxGeometry(0.12, 0.14, 1);
  for (let i = 0; i <= o.w; i++) for (const [px, pz] of [[o.x + i, o.z], [o.x + i, o.z + o.w], [o.x, o.z + i], [o.x + o.w, o.z + i]]) {
    const s = new THREE.Mesh(stlp, m); s.position.set(px, 2.45, pz); skupina.add(s);
  }
  for (let i = 0; i < o.w; i++) for (const y of [2.4, 2.75]) {
    for (const pz of [o.z, o.z + o.w]) { if (pz === o.z + o.w && i === 2) continue; const l = new THREE.Mesh(latH, m); l.position.set(o.x + i + 0.5, y, pz); skupina.add(l); }
    for (const px of [o.x, o.x + o.w]) { const l = new THREE.Mesh(latV, m); l.position.set(px, y, o.z + i + 0.5); skupina.add(l); }
  }
}

// ---------- svet ----------
export function vytvorSvet(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const kamera = new THREE.PerspectiveCamera(38, 1, 0.5, 400);

  const svetla = (scena) => {
    scena.add(new THREE.HemisphereLight('#dff3ff', '#6b8f4a', 1.1));
    const d = new THREE.DirectionalLight('#fff4dc', 1.5); d.position.set(30, 50, 15); scena.add(d);
  };

  // --- scéna ostrova ---
  const ostrov = new THREE.Scene();
  ostrov.background = new THREE.Color('#8fd3ff');
  ostrov.fog = new THREE.Fog('#8fd3ff', 110, 230);
  svetla(ostrov);
  const more = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ color: '#3f8fe8', transparent: true, opacity: 0.85 }));
  more.rotation.x = -Math.PI / 2; more.position.set(C, 0.75, C); ostrov.add(more);
  const dno = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ color: '#2a6fc0' }));
  dno.rotation.x = -Math.PI / 2; dno.position.set(C, -1.2, C); ostrov.add(dno);
  const zem = new THREE.Group(); ostrov.add(zem);
  const domNaOstrove = new THREE.Group(); ostrov.add(domNaOstrove);
  const extra = { kvety: [], ohrada: null };
  const kockyOstrova = new Kocky();
  postavOstrov(kockyOstrova, extra);
  kockyOstrova.postav(zem);
  plotOhrady(ostrov, extra.ohrada);
  const kvetGeo = new THREE.BoxGeometry(0.25, 0.25, 0.25), stonkaGeo = new THREE.BoxGeometry(0.06, 0.3, 0.06), stonkaMat = new THREE.MeshLambertMaterial({ color: '#2f8a2a' });
  for (const [x, z, id] of extra.kvety) {
    const s = new THREE.Mesh(stonkaGeo, stonkaMat); s.position.set(x + 0.5, 2.15, z + 0.5); ostrov.add(s);
    const k = new THREE.Mesh(kvetGeo, mat(id)); k.position.set(x + 0.5, 2.35, z + 0.5); ostrov.add(k);
  }
  // obrys pozemku
  { const P = POZEMOK, okraj = new THREE.MeshLambertMaterial({ color: '#c79a5e' });
    const geoH = new THREE.BoxGeometry(P.velkost + 0.3, 0.12, 0.15), geoV = new THREE.BoxGeometry(0.15, 0.12, P.velkost + 0.3);
    for (const z of [P.z, P.z + P.velkost]) { const m = new THREE.Mesh(geoH, okraj); m.position.set(P.x + P.velkost / 2, P.y + 0.06, z); ostrov.add(m); }
    for (const x of [P.x, P.x + P.velkost]) { const m = new THREE.Mesh(geoV, okraj); m.position.set(x, P.y + 0.06, P.z + P.velkost / 2); ostrov.add(m); }
  }
  const vOhrade = [['ovca', 1.5, 1.6], ['krava', 3.4, 2.6], ['sliepka', 2.2, 3.8]].map(([id, dx, dz], i) => {
    const z = zviera3D(id); z.position.set(extra.ohrada.x + dx, 2, extra.ohrada.z + dz); z.rotation.y = 0.6 + i * 2; ostrov.add(z); return z;
  });
  // hráčova postavička: obal sa hýbe, model vnútri sa dá vymeniť
  const kubko = new THREE.Group(); kubko.position.set(C + 0.5, 2, C + 13.5); ostrov.add(kubko);

  // --- scéna domu ---
  const domScena = new THREE.Scene();
  domScena.background = new THREE.Color('#9fdcff');
  svetla(domScena);
  const domSkupina = new THREE.Group(); domScena.add(domSkupina);
  const domMore = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshLambertMaterial({ color: '#3f8fe8' }));
  domMore.rotation.x = -Math.PI / 2; domMore.position.y = -1.6; domScena.add(domMore);
  const S = DEDINA.velkost;
  const zakladDomu = new Kocky();
  for (let x = -2; x < S + 2; x++) for (let z = -2; z < S + 2; z++) {
    const vnutri = x >= 0 && z >= 0 && x < S && z < S;
    zakladDomu.daj(x, -1, z, vnutri ? 'trava' : 'piesok');
  }
  zakladDomu.postav(domSkupina, [0, 0, 0], () => true);
  const domKubko = new THREE.Group(); domKubko.position.set(S / 2 - 7.5, 0, S / 2 + 6.5); domKubko.rotation.y = Math.PI / 2; domScena.add(domKubko);
  // výbava: kto čo nosí (hráč aj figúrky v dedine) a v akom stupni
  let vybava = { hrac: [], fig: {}, urovne: {} }, mojaPostava = 'kubko';
  function nastavPostavu(id = mojaPostava) {
    mojaPostava = id;
    for (const obal of [kubko, domKubko]) { obal.clear(); const m = oblec3D(postava3D(id), vybava.hrac, vybava.urovne); obal.add(m); obal.userData = m.userData; }
  }
  nastavPostavu('kubko');
  // rámik, kam sa položí kocka
  const ramik = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), new THREE.LineBasicMaterial({ color: '#ffffff' }));
  ramik.visible = false; domScena.add(ramik);
  // krúžok pod tým, kto práve chodí
  const kruh = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.62, 28), new THREE.MeshBasicMaterial({ color: '#ffd23f', side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthTest: false }));
  kruh.rotation.x = -Math.PI / 2; kruh.renderOrder = 5; kruh.visible = false; domScena.add(kruh);

  // --- stav kamery ---
  const kam = { rezim: 'ostrov', uhol: Math.PI / 4, sklon: 0.78, vzdial: 88, ciel: new THREE.Vector3(C, 1, C) };
  const kamDom = { uhol: Math.PI / 4 + 0.3, sklon: 0.7, vzdial: 46, ciel: new THREE.Vector3(S / 2, 0.5, S / 2 ) };
  function nastavKameru() {
    const k = kam.rezim === 'dom' ? kamDom : kam;
    const asp = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    const vz = k.vzdial * (asp < 1 ? 1.25 / Math.max(asp, 0.55) : 1);
    kamera.position.set(k.ciel.x + Math.cos(k.uhol) * Math.cos(k.sklon) * vz, k.ciel.y + Math.sin(k.sklon) * vz, k.ciel.z + Math.sin(k.uhol) * Math.cos(k.sklon) * vz);
    kamera.lookAt(k.ciel);
  }

  function velkost() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); kamera.aspect = w / Math.max(1, h); kamera.updateProjectionMatrix();
  }
  window.addEventListener('resize', velkost);

  // --- ovládanie dotykom: ťahanie otáča, dva prsty približujú ---
  const dotyky = new Map(); let tah = null, pinch = null, stredPinch = null;
  let naTuk = null, naPohyb = null, naDrz = null, drzCasovac = null;
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    dotyky.set(e.pointerId, { x: e.clientX, y: e.clientY });
    clearTimeout(drzCasovac);
    if (dotyky.size === 1) {
      const t = tah = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), pohol: false };
      // podržanie prsta na mieste (dlhé ťuknutie)
      const ev = { clientX: e.clientX, clientY: e.clientY };
      drzCasovac = setTimeout(() => { if (tah === t && !t.pohol && dotyky.size === 1) { t.pohol = true; naDrz?.(ev); } }, 550);
    }
    if (dotyky.size === 2 && fpv) { tah = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: 0, pohol: true, id: e.pointerId }; return; }
    if (dotyky.size === 2) { const [a, b] = [...dotyky.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); stredPinch = null; tah = null; }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dotyky.has(e.pointerId)) { naPohyb?.(e); return; }
    dotyky.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const k = kam.rezim === 'dom' ? kamDom : kam;
    if (fpv) {
      if (tah) {
        const dx = e.clientX - tah.x, dy = e.clientY - tah.y;
        if (Math.hypot(e.clientX - tah.sx, e.clientY - tah.sy) > 12) tah.pohol = true;
        fpv.yaw -= dx * 0.006; fpv.pitch = Math.min(1.3, Math.max(-1.3, fpv.pitch - dy * 0.006));
        tah.x = e.clientX; tah.y = e.clientY;
      }
      return;
    }
    if (dotyky.size === 2 && pinch) {
      const [a, b] = [...dotyky.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      k.vzdial = Math.min(kam.rezim === 'dom' ? 170 : 130, Math.max(kam.rezim === 'dom' ? 8 : 40, k.vzdial * pinch / d)); pinch = d;
      // posun dvoma prstami (stred medzi prstami)
      const sx = (a.x + b.x) / 2, sy = (a.y + b.y) / 2;
      if (stredPinch && kam.rezim === 'dom') {
        const dx = sx - stredPinch.x, dy = sy - stredPinch.y, f = k.vzdial * 0.0016;
        const px = Math.sin(k.uhol), pz = -Math.cos(k.uhol);      // vpravo na obrazovke
        const fx = -Math.cos(k.uhol), fz = -Math.sin(k.uhol);     // dopredu (od kamery)
        // svet sa hýbe s prstami: ťah doprava posunie pohľad doľava, ťah dole posunie pohľad dopredu
        k.ciel.x = Math.min(S, Math.max(0, k.ciel.x + (-dx * px + dy * fx) * f));
        k.ciel.z = Math.min(S, Math.max(0, k.ciel.z + (-dx * pz + dy * fz) * f));
      }
      stredPinch = { x: sx, y: sy };
    } else if (tah) {
      const dx = e.clientX - tah.x, dy = e.clientY - tah.y;
      if (Math.hypot(e.clientX - tah.sx, e.clientY - tah.sy) > 12) tah.pohol = true;
      if (tah.pohol) {
        k.uhol += dx * 0.008;
        k.sklon = Math.min(1.35, Math.max(0.3, k.sklon + dy * 0.005));
      }
      tah.x = e.clientX; tah.y = e.clientY;
    }
  });
  const pusti = (e) => {
    clearTimeout(drzCasovac);
    if (tah && !tah.pohol && dotyky.size === 1 && performance.now() - tah.t < 700) naTuk?.(e);
    dotyky.delete(e.pointerId); if (dotyky.size < 2) pinch = null; if (!dotyky.size) tah = null;
  };
  canvas.addEventListener('pointerup', pusti);
  canvas.addEventListener('pointercancel', (e) => { dotyky.delete(e.pointerId); tah = null; pinch = null; });
  canvas.addEventListener('wheel', (e) => { if (fpv) { e.preventDefault(); return; } const k = kam.rezim === 'dom' ? kamDom : kam; k.vzdial = Math.min(kam.rezim === 'dom' ? 170 : 130, Math.max(8, k.vzdial * (e.deltaY > 0 ? 1.1 : 0.9))); e.preventDefault(); }, { passive: false });

  // --- pomocné ---
  const ray = new THREE.Raycaster(), mys = new THREE.Vector2();
  function zasah(e, objekty, rekurzivne = false) {
    const r = canvas.getBoundingClientRect();
    mys.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mys, kamera);
    return ray.intersectObjects(objekty, rekurzivne)[0] || null;
  }
  function premietni(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(kamera);
    return { x: (v.x + 1) / 2 * canvas.clientWidth, y: (1 - v.y) / 2 * canvas.clientHeight, vidno: v.z < 1 };
  }

  // --- dom: kocky hráča ---
  let domKocky = {};
  let domMeshe = [], zakladMeshe = domSkupina.children.filter((o) => o.userData.kocky);
  let figurky = [], figurkyDom = [];
  function postavFigurky(kam2, zoznam, posun) {
    const out = [];
    for (const [x, y, z, id] of zoznam) {
      const f = figurka3D(id.slice(2));
      if (POSTAVY[id.slice(2)]) oblec3D(f, vybava.fig[`${x},${y},${z}`] || [], vybava.urovne);
      f.position.set(x + 0.5 + posun[0], y + posun[1], z + 0.5 + posun[2]);
      const uhol = ((x * 7 + z * 3) % 4) * Math.PI / 2;
      f.userData = { ...f.userData, coords: [x, y, z], figurka: true, uhol, faza: x + z };
      f.rotation.y = uhol;
      kam2.add(f); out.push(f);
    }
    return out;
  }
  // výška povrchu v každom stĺpci (kam sa dá postaviť postavička)
  const povrch = new Map(), plne = new Set();
  const vyskaPovrchu = (x, z) => povrch.get(`${Math.floor(x)},${Math.floor(z)}`) || 0;
  function prestavDom() {
    const k = new Kocky(), figy = [];
    povrch.clear(); plne.clear();
    for (const [kl, id] of Object.entries(domKocky)) {
      const [x, y, z] = kl.split(',').map(Number);
      if (id.startsWith('f:')) { figy.push([x, y, z, id]); continue; }
      k.daj(x, y, z, id); plne.add(kl);
      const c = `${x},${z}`; povrch.set(c, Math.max(povrch.get(c) || 0, y + 1));
    }
    for (const o of domMeshe) { domSkupina.remove(o); o.dispose?.(); }
    for (const o of figurkyDom) domSkupina.remove(o);
    const pomocna = new THREE.Group();
    domMeshe = k.postav(pomocna);
    for (const o of domMeshe) domSkupina.add(o);
    figurkyDom = postavFigurky(domSkupina, figy, [0, 0, 0]);
    // figúrka, s ktorou sa práve chodí, dostane nový model
    if (chodec) { const m = figurkyDom.find((f) => f.userData.coords.join(',') === chodec.kluc); if (m) { chodec.mesh = m; m.userData.chodi = true; } else chodec = null; }
    // aj na ostrove
    for (const o of [...domNaOstrove.children]) { domNaOstrove.remove(o); o.dispose?.(); }
    // na ostrove ako zmenšený model celej dediny
    domNaOstrove.position.set(POZEMOK.x, POZEMOK.y, POZEMOK.z); domNaOstrove.scale.setScalar(MIERKA);
    k.postav(domNaOstrove);
    const naOstrove = postavFigurky(domNaOstrove, figy, [0, 0, 0]);
    figurky = [...figurkyDom, ...naOstrove];
  }

  // --- animácie ---
  const animacie = new Set();
  function animuj(trvanie, fn) { return new Promise((ok) => animacie.add({ t0: performance.now(), trvanie, fn, ok })); }
  async function kracaj(postava, kam2, rychlost = 4.5) {
    const z = postava.position.clone(), d = z.distanceTo(kam2);
    postava.rotation.y = Math.atan2(kam2.x - z.x, kam2.z - z.z);
    await animuj(Math.max(250, d / rychlost * 1000), (t) => {
      postava.position.lerpVectors(z, kam2, t);
      postava.position.y = z.y + (kam2.y - z.y) * t + Math.abs(Math.sin(t * d * 2.2)) * 0.25;
      const n = postava.userData.nohy; if (n) { n[0].position.z = Math.sin(t * d * 4.4) * 0.12; n[1].position.z = -n[0].position.z; }
    });
  }

  // --- pohľad vlastnými očami (FPV): chôdza po dedine s kolíziami ---
  const pevna = (x, y, z) => y < 0 || plne.has(`${x},${y},${z}`);
  // najvyššia pevná kocka pod nohami (nie strecha nad hlavou)
  function podlaha(x, y, z) {
    const fx = Math.floor(x), fz = Math.floor(z);
    for (let yy = Math.floor(y + 0.6) - 1; yy >= 0; yy--) if (plne.has(`${fx},${yy},${fz}`)) return yy + 1;
    return 0;
  }
  const R = 0.28, VYSKA = 1.7, OCI = 1.45;
  function narazi(px, py, pz) {
    if (px - R < 0 || pz - R < 0 || px + R > S || pz + R > S) return true;
    for (let x = Math.floor(px - R); x <= Math.floor(px + R); x++)
      for (let z = Math.floor(pz - R); z <= Math.floor(pz + R); z++)
        for (let y = Math.floor(py + 0.001); y <= Math.floor(py + VYSKA - 0.001); y++) if (pevna(x, y, z)) return true;
    return false;
  }
  let fpv = null;   // { telo, yaw, pitch, vy, zem, oko, pohyb:{x,y}, klav:{x,y}, skok }
  function krokFpv(dt, t) {
    const f = fpv, p = f.telo.position;
    const vx = f.pohyb.x + f.klav.x, vy = f.pohyb.y + f.klav.y, dlzka = Math.min(1, Math.hypot(vx, vy));
    let posun = false;
    if (dlzka > 0.08) {
      const uhol = Math.atan2(vx, vy), smer = f.yaw - uhol, rych = 4.2 * dlzka * dt;
      const dx = -Math.sin(smer) * rych, dz = -Math.cos(smer) * rych;
      // po osiach zvlášť, aby sa dalo kĺzať popri stene; schodík o 1 kocku vyjde sám
      for (const [ax, d] of [['x', dx], ['z', dz]]) {
        const nx = ax === 'x' ? p.x + d : p.x, nz = ax === 'z' ? p.z + d : p.z;
        if (!narazi(nx, p.y, nz)) { p.x = nx; p.z = nz; posun = true; }
        else if (f.zem && !narazi(nx, Math.floor(p.y + 0.01) + 1, nz) && !narazi(p.x, Math.floor(p.y + 0.01) + 1, p.z)) {
          p.y = Math.floor(p.y + 0.01) + 1; p.x = nx; p.z = nz; posun = true;
        }
      }
    }
    if (f.skok && f.zem) { f.vy = 8.2; f.zem = false; }
    f.skok = false;
    f.vy = Math.max(-30, f.vy - 24 * dt);
    const ny = p.y + f.vy * dt;
    if (!narazi(p.x, ny, p.z)) { p.y = ny; f.zem = false; }
    else { if (f.vy < 0) { p.y = Math.ceil(ny - 0.001); f.zem = true; } f.vy = 0; }
    if (p.y < -5) { p.y = podlaha(p.x, 40, p.z); f.vy = 0; }
    if (posun && f.zem && Math.floor(t / 300) !== f.zvuk) { f.zvuk = Math.floor(t / 300); naKrok?.(); }
    // oko ide za telom plynulo (schodíky nehádžu kamerou)
    f.oko += (p.y + OCI - f.oko) * Math.min(1, dt * 16);
    kamera.position.set(p.x, f.oko, p.z);
    const cp = Math.cos(f.pitch);
    kamera.lookAt(p.x - Math.sin(f.yaw) * cp, f.oko + Math.sin(f.pitch), p.z - Math.cos(f.yaw) * cp);
  }

  let bezi = true, predtym = performance.now();
  function slucka(t) {
    requestAnimationFrame(slucka);
    if (!bezi) return;
    const dt = Math.min(0.05, (t - predtym) / 1000); predtym = t;
    for (const a of animacie) {
      const p = Math.min(1, (t - a.t0) / a.trvanie); a.fn(p);
      if (p >= 1) { animacie.delete(a); a.ok(); }
    }
    // jemné pohyby
    more.position.y = 0.75 + Math.sin(t / 1300) * 0.04;
    vOhrade.forEach((z, i) => { z.rotation.y = 0.6 + i * 2 + Math.sin(t / 2000 + i) * 0.5; });
    for (const f of figurky) { if (!f.userData.chodi) f.rotation.y = f.userData.uhol + Math.sin(t / 1500 + f.userData.faza) * 0.4; }
    const hop = Math.abs(Math.sin(t / 380)) * 0.05;
    if (!animacie.size && kubko.userData.hlava) kubko.userData.hlava.position.y = 0.75 + hop;
    if (domKubko.userData.hlava) domKubko.userData.hlava.position.y = 0.75 + hop;
    // chôdza postavičky (alebo vybranej figúrky) po dedine
    const ch = chodec?.mesh || domKubko;
    if (fpv) chodza = null;
    if (chodza) {
      const p = ch.position, dx = chodza.x - p.x, dz = chodza.z - p.z, d = Math.hypot(dx, dz);
      if (d < 0.08) {
        chodza = null; const n = ch.userData.nohy; if (n) n.forEach((x) => (x.position.z = 0));
        if (chodec) {
          const stary = chodec.kluc, nx = Math.floor(p.x), nz = Math.floor(p.z), novy = `${nx},${vyskaPovrchu(p.x, p.z)},${nz}`;
          if (novy !== stary) {
            chodec.kluc = novy;
            if (!naPresun?.(stary, novy)) { chodec.kluc = stary; const [ox, oy, oz] = stary.split(',').map(Number); p.set(ox + 0.5, oy, oz + 0.5); }
          }
        }
      } else {
        const krok = Math.min(d, 4.5 * dt);
        p.x += dx / d * krok; p.z += dz / d * krok;
        ch.rotation.y = Math.atan2(dx, dz);
        const n = ch.userData.nohy; if (n) { n[0].position.z = Math.sin(t / 90) * 0.12; n[1].position.z = -n[0].position.z; }
        if (Math.floor(t / 280) !== chodza.zvuk) { chodza.zvuk = Math.floor(t / 280); naKrok?.(); }
      }
    }
    for (const o of chodec ? [domKubko, chodec.mesh] : [domKubko]) {
      if (fpv?.telo === o) continue;
      const p = o.position, ide = chodza && o === ch;
      // kto ide na ťuknutie, vylezie na vrch stĺpca; kto stojí, stojí na podlahe pod sebou (aj v dome pod strechou)
      const ciel = ide ? vyskaPovrchu(p.x, p.z) : podlaha(p.x, p.y, p.z);
      if (Math.abs(ciel - p.y) > 0.01) p.y += (ciel - p.y) * Math.min(1, dt * (ciel > p.y ? 14 : 9));
    }
    kruh.visible = sleduj && kam.rezim === 'dom' && !fpv;
    if (kruh.visible) kruh.position.set(ch.position.x, ch.position.y + 0.04, ch.position.z);
    { const ch2 = ch;
    if (sleduj && kam.rezim === 'dom') { kamDom.ciel.x += (ch2.position.x - kamDom.ciel.x) * Math.min(1, dt * 2.5); kamDom.ciel.z += (ch2.position.z - kamDom.ciel.z) * Math.min(1, dt * 2.5); } }
    if (fpv && kam.rezim === 'dom') krokFpv(dt, t); else nastavKameru();
    renderer.render(kam.rezim === 'dom' ? domScena : ostrov, kamera);
    poSnimke?.(dt);
  }
  let poSnimke = null, chodza = null, sleduj = false, naKrok = null, chodec = null, naPresun = null;
  velkost(); requestAnimationFrame(slucka);

  return {
    THREE,
    pozastav(v) { bezi = !v; if (!v) { predtym = performance.now(); velkost(); } },
    rezim(r) { kam.rezim = r; ramik.visible = false; velkost(); },
    poSnimke(fn) { poSnimke = fn; },
    premietni,
    naTuk(fn) { naTuk = fn; },
    naDrz(fn) { naDrz = fn; },
    naPohyb(fn) { naPohyb = fn; },
    kubko, nastavPostavu,
    async kubkoKStanici(id) {
      const s = STANICE[id];
      const ciel = id === 'dom' ? new THREE.Vector3(C + 0.5, 2, C + 13.5)
        : id === 'hora' ? new THREE.Vector3(extra.horaVchod.x, 2, extra.horaVchod.z)
        : new THREE.Vector3(s.x + 0.5 + Math.sign(C - s.x) * 3, 2, s.z + 0.5 + Math.sign(C - s.z) * 3);
      await kracaj(kubko, ciel);
    },
    nastavDom(kocky) { domKocky = kocky; prestavDom(); },
    // ťuknutie pri stavaní: vráti {poloz:[x,y,z]} alebo {zober:[x,y,z]}
    domZasah(e, rezimKopania) {
      const h = zasah(e, [...domMeshe, ...zakladMeshe, ...figurkyDom], true);
      if (!h) return null;
      let fig = h.object; while (fig && !fig.userData?.figurka) fig = fig.parent;
      if (fig) return rezimKopania ? { zober: fig.userData.coords } : null;
      if (h.instanceId == null) return null;
      const [x, y, z] = h.object.userData.coords[h.instanceId];
      if (rezimKopania) return h.object.userData.pevne ? null : { zober: [x, y, z] };
      const n = h.face.normal;
      const p = [x + Math.round(n.x), y + Math.round(n.y), z + Math.round(n.z)];
      if (p[0] < 0 || p[2] < 0 || p[0] >= S || p[2] >= S || p[1] < 0 || p[1] >= DEDINA.vyska) return { mimo: true };
      return { poloz: p };
    },
    // ťuknutie v režime chôdze: kam má postavička ísť (stĺpec x, z)
    domCiel(e) {
      const h = zasah(e, [...domMeshe, ...zakladMeshe]);
      if (!h || h.instanceId == null) return null;
      const [x, , z] = h.object.userData.coords[h.instanceId];
      const c = [x, z];   // ťuknutie na stenu = vylez na ten stĺpec
      return [Math.min(S - 1, Math.max(0, c[0])), Math.min(S - 1, Math.max(0, c[1]))];
    },
    chod([x, z]) { chodza = { x: x + 0.5, z: z + 0.5, zvuk: -1 }; },
    vyska: (x, z) => vyskaPovrchu(x, z),
    // v režime chôdze: ťuknutie na figúrku alebo na seba → s kým chodiť
    domVyberChodca(e) {
      const hit = zasah(e, [domKubko, ...figurkyDom], true);
      if (!hit) return null;
      let o = hit.object; while (o && o !== domKubko && !o.userData?.figurka) o = o.parent;
      if (o === domKubko) return { hrac: true };
      return o ? { kluc: o.userData.coords.join(','), id: null } : null;
    },
    zvolChodca(kluc) {
      if (chodec?.mesh) chodec.mesh.userData.chodi = false;
      chodza = null; chodec = null;
      if (!kluc) return;
      const m = figurkyDom.find((f) => f.userData.coords.join(',') === kluc);
      if (m) { chodec = { kluc, mesh: m }; m.userData.chodi = true; }
    },
    get chodec() { return chodec?.kluc || null; },
    naPresun(fn) { naPresun = fn; },
    nastavVybavu(v) { vybava = v; nastavPostavu(); prestavDom(); },
    sledujPostavu(v) { if (v && !sleduj) kamDom.vzdial = Math.min(kamDom.vzdial, 22); sleduj = v; },
    naKrok(fn) { naKrok = fn; },
    // pohľad vlastnými očami: chodí ten, kto je vybraný (hráč alebo figúrka)
    fpv(zapni) {
      if (zapni) {
        if (fpv) return;
        const telo = chodec?.mesh || domKubko;
        chodza = null;
        telo.visible = false;
        const p = telo.position;
        p.y = podlaha(p.x, p.y, p.z);
        if (narazi(p.x, p.y, p.z)) p.y = vyskaPovrchu(p.x, p.z);
        fpv = { telo, yaw: telo.rotation.y + Math.PI, pitch: -0.12, vy: 0, zem: true, oko: p.y + OCI, pohyb: { x: 0, y: 0 }, klav: { x: 0, y: 0 }, skok: false, zvuk: -1 };
        kamera.fov = 70; kamera.near = 0.08; kamera.updateProjectionMatrix();
        return;
      }
      if (!fpv) return;
      const { telo } = fpv; fpv = null;
      telo.visible = true;
      kamera.fov = 38; kamera.near = 0.5; kamera.updateProjectionMatrix();
      const p = telo.position;
      p.x = Math.floor(p.x) + 0.5; p.z = Math.floor(p.z) + 0.5; p.y = podlaha(p.x, p.y, p.z);
      kamDom.ciel.x = p.x; kamDom.ciel.z = p.z; kamDom.vzdial = Math.min(kamDom.vzdial, 22);
      // figúrka zostane tam, kam došla (uloží sa do dediny)
      if (chodec && chodec.mesh === telo) {
        const stary = chodec.kluc, novy = `${Math.floor(p.x)},${p.y},${Math.floor(p.z)}`;
        if (novy !== stary) {
          chodec.kluc = novy;
          if (!naPresun?.(stary, novy)) { chodec.kluc = stary; const [ox, oy, oz] = stary.split(',').map(Number); telo.position.set(ox + 0.5, oy, oz + 0.5); }
        }
      }
    },
    get fpvZapnute() { return !!fpv; },
    fpvPohyb(x, y) { if (fpv) { fpv.pohyb.x = x; fpv.pohyb.y = y; } },
    fpvKlavesy(x, y) { if (fpv) { fpv.klav.x = x; fpv.klav.y = y; } },
    fpvOtoc(dx, dy) { if (fpv) { fpv.yaw -= dx; fpv.pitch = Math.min(1.3, Math.max(-1.3, fpv.pitch - dy)); } },
    fpvSkok() { if (fpv) fpv.skok = true; },
    get fpvStav() { return fpv && { x: fpv.telo.position.x, y: fpv.telo.position.y, z: fpv.telo.position.z, yaw: fpv.yaw, zem: fpv.zem }; },
    ukazRamik(p) { if (!p) { ramik.visible = false; return; } ramik.visible = true; ramik.position.set(p[0] + 0.5, p[1] + 0.5, p[2] + 0.5); },
    otocDom(o) { kamDom.uhol += o; },
    prestavDom,
  };
}
