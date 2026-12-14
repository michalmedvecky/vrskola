// 3D kockový svet: ostrov so stanicami a stavanie vlastného domu (three.js z koreňa webu).
import * as THREE from '/three.module.min.js';
import { MATERIALY, texturaCanvas } from './textury.js';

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

// ---------- postavičky (vlastný dizajn) ----------
function tvarKubka() {
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = ['#ffb43a', '#f7a62a', '#ffc04f'][(x * 7 + y * 13) % 3]; g.fillRect(x, y, 1, 1); }
  g.fillStyle = '#fff'; g.fillRect(3, 5, 4, 4); g.fillRect(9, 5, 4, 4);
  g.fillStyle = '#26324a'; g.fillRect(5, 6, 2, 3); g.fillRect(11, 6, 2, 3);
  g.fillStyle = '#ff7f6e'; g.fillRect(2, 10, 2, 1); g.fillRect(12, 10, 2, 1);
  g.fillStyle = '#7a3b10'; g.fillRect(6, 11, 4, 1); g.fillRect(5, 10, 1, 1); g.fillRect(10, 10, 1, 1);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function vytvorKubka() {
  const g = new THREE.Group();
  const telo = new THREE.MeshLambertMaterial({ color: '#ffb43a' });
  const tvar = new THREE.MeshLambertMaterial({ map: tvarKubka() });
  const hlava = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), [telo, telo, telo, telo, tvar, telo]);
  hlava.position.y = 0.75; g.add(hlava);
  const nohaMat = new THREE.MeshLambertMaterial({ color: '#3b6fd1' });
  const nohy = [];
  for (const x of [-0.2, 0.2]) { const n = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.35, 0.22), nohaMat); n.position.set(x, 0.18, 0); g.add(n); nohy.push(n); }
  const list = new THREE.MeshLambertMaterial({ color: '#4fb83a' });
  const stonka = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), list); stonka.position.y = 1.25; g.add(stonka);
  const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.16), list); l1.position.set(-0.13, 1.36, 0); l1.rotation.z = 0.4; g.add(l1);
  const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.16), list); l2.position.set(0.13, 1.4, 0); l2.rotation.z = -0.4; g.add(l2);
  g.userData.nohy = nohy;
  return g;
}
function vytvorOvecku() {
  const g = new THREE.Group();
  const vlna = mat('vlnaBiela');
  const telo = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.6), vlna); telo.position.y = 0.6; g.add(telo);
  const hlava = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), new THREE.MeshLambertMaterial({ color: '#5b4636' }));
  hlava.position.set(0.55, 0.78, 0); g.add(hlava);
  const oko = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  for (const z of [-0.1, 0.1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.08), oko); o.position.set(0.74, 0.84, z); g.add(o); }
  const n = new THREE.MeshLambertMaterial({ color: '#5b4636' });
  for (const [x, z] of [[-0.3, -0.18], [-0.3, 0.18], [0.3, -0.18], [0.3, 0.18]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.14), n); l.position.set(x, 0.16, z); g.add(l); }
  return g;
}

// ---------- ostrov ----------
const N = 40, C = 20;
export const POZEMOK = { x: C - 5, z: C - 5, y: 2, velkost: 10, vyska: 10 };
export const STANICE = {
  stavba:   { x: C - 11, z: C - 11, ikona: '🧱' },
  bana:     { x: C + 10, z: C - 11, ikona: '⛏️' },
  pismenka: { x: C - 11, z: C + 10, ikona: '🔤' },
  cesta:    { x: C + 10, z: C + 10, ikona: '🐑' },
  dom:      { x: C, z: C, ikona: '🏠' },
};

function rnd(seed) { let s = seed; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function vyskaOstrova() {
  const r = rnd(7);
  const vlny = Array.from({ length: 5 }, () => ({ a: r() * Math.PI * 2, f: 2 + Math.floor(r() * 4), s: 0.6 + r() * 1.2 }));
  const v = [];
  for (let x = 0; x < N; x++) { v[x] = []; for (let z = 0; z < N; z++) {
    const dx = x + 0.5 - C, dz = z + 0.5 - C, uhol = Math.atan2(dz, dx);
    const R = 17 + vlny.reduce((s, w) => s + Math.sin(uhol * w.f + w.a) * w.s, 0) * 0.6;
    const d = Math.hypot(dx, dz) / R;
    let h = d > 1 ? 0 : d > 0.9 ? 1 : 2;
    // kopec nad baňou
    const bx = x - STANICE.bana.x, bz = z - STANICE.bana.z;
    const kb = Math.max(0, 5 - Math.hypot(bx * 0.8, bz * 0.8 + 1.5));
    if (h >= 2) h += Math.floor(kb * 0.9);
    v[x][z] = h;
  } }
  return v;
}

function postavOstrov(kocky, ovecky) {
  const v = vyskaOstrova();
  const r = rnd(42);
  for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
    const h = v[x][z];
    if (h === 0) { if (Math.hypot(x - C, z - C) < 21) kocky.daj(x, -1, z, 'piesok'); continue; }
    for (let y = 0; y < h; y++) {
      const top = y === h - 1;
      let id = top ? (h === 1 ? 'piesok' : 'trava') : (y < h - 2 ? 'kamen' : 'hlina');
      if (top && h > 2 && h > 3) id = r() < 0.5 ? 'kamen' : 'trava';
      kocky.daj(x, y, z, id);
    }
  }
  // chodníčky z pozemku ku staniciam
  for (const k of ['stavba', 'bana', 'pismenka', 'cesta']) {
    const s = STANICE[k];
    for (let t = 0; t <= 1; t += 0.02) {
      const x = Math.round(C + (s.x - C) * t), z = Math.round(C + (s.z - C) * t);
      if (v[x]?.[z] === 2 && (Math.abs(x - C) > 5 || Math.abs(z - C) > 5)) kocky.daj(x, 1, z, 'piesok');
    }
  }
  // stromy
  const strom = (x, z) => {
    const h = v[x]?.[z]; if (h !== 2) return;
    for (let y = 2; y < 5; y++) kocky.daj(x, y, z, 'drevo');
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let y = 4; y < 6; y++) if (!(Math.abs(dx) + Math.abs(dz) === 2 && y === 5)) if (!kocky.ma(x + dx, y, z + dz)) kocky.daj(x + dx, y, z + dz, 'listie');
    kocky.daj(x, 6, z, 'listie');
  };
  for (const [x, z] of [[C - 15, C], [C + 15, C - 2], [C, C - 15], [C - 2, C + 15], [C - 7, C - 13], [C + 7, C + 14], [C - 14, C + 5], [C + 14, C + 4], [C + 4, C - 14], [C - 5, C + 9]]) strom(x, z);
  // kvietky
  for (let i = 0; i < 40; i++) {
    const x = Math.floor(r() * N), z = Math.floor(r() * N);
    if (v[x][z] === 2 && !kocky.ma(x, 2, z) && (Math.abs(x - C) > 6 || Math.abs(z - C) > 6)) {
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
  ostrov.fog = new THREE.Fog('#8fd3ff', 70, 140);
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
  const ovca = vytvorOvecku(); ovca.position.set(extra.ohrada.x + 2.5, 2, extra.ohrada.z + 2.2); ovca.rotation.y = 0.6; ostrov.add(ovca);
  const kubko = vytvorKubka(); kubko.position.set(C + 0.5, 2, C + 6.5); ostrov.add(kubko);

  // --- scéna domu ---
  const domScena = new THREE.Scene();
  domScena.background = new THREE.Color('#9fdcff');
  svetla(domScena);
  const domSkupina = new THREE.Group(); domScena.add(domSkupina);
  const domMore = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshLambertMaterial({ color: '#3f8fe8' }));
  domMore.rotation.x = -Math.PI / 2; domMore.position.y = -1.6; domScena.add(domMore);
  const S = POZEMOK.velkost;
  const zakladDomu = new Kocky();
  for (let x = -2; x < S + 2; x++) for (let z = -2; z < S + 2; z++) {
    const vnutri = x >= 0 && z >= 0 && x < S && z < S;
    zakladDomu.daj(x, -1, z, vnutri ? 'trava' : 'piesok');
    zakladDomu.daj(x, -2, z, vnutri ? 'hlina' : 'piesok');
  }
  zakladDomu.postav(domSkupina, [0, 0, 0], () => true);
  const domKubko = vytvorKubka(); domKubko.position.set(-1.2, 0, S / 2); domKubko.rotation.y = Math.PI / 2; domScena.add(domKubko);
  // rámik, kam sa položí kocka
  const ramik = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), new THREE.LineBasicMaterial({ color: '#ffffff' }));
  ramik.visible = false; domScena.add(ramik);

  // --- stav kamery ---
  const kam = { rezim: 'ostrov', uhol: Math.PI / 4, sklon: 0.78, vzdial: 54, ciel: new THREE.Vector3(C, 1, C) };
  const kamDom = { uhol: Math.PI / 4 + 0.3, sklon: 0.7, vzdial: 27, ciel: new THREE.Vector3(S / 2, 0.5, S / 2 ) };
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
  const dotyky = new Map(); let tah = null, pinch = null;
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
    if (dotyky.size === 2) { const [a, b] = [...dotyky.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); tah = null; }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dotyky.has(e.pointerId)) { naPohyb?.(e); return; }
    dotyky.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const k = kam.rezim === 'dom' ? kamDom : kam;
    if (dotyky.size === 2 && pinch) {
      const [a, b] = [...dotyky.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      k.vzdial = Math.min(kam.rezim === 'dom' ? 40 : 80, Math.max(kam.rezim === 'dom' ? 9 : 30, k.vzdial * pinch / d)); pinch = d;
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
  canvas.addEventListener('wheel', (e) => { const k = kam.rezim === 'dom' ? kamDom : kam; k.vzdial = Math.min(80, Math.max(9, k.vzdial * (e.deltaY > 0 ? 1.1 : 0.9))); e.preventDefault(); }, { passive: false });

  // --- pomocné ---
  const ray = new THREE.Raycaster(), mys = new THREE.Vector2();
  function zasah(e, objekty) {
    const r = canvas.getBoundingClientRect();
    mys.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mys, kamera);
    return ray.intersectObjects(objekty, false)[0] || null;
  }
  function premietni(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(kamera);
    return { x: (v.x + 1) / 2 * canvas.clientWidth, y: (1 - v.y) / 2 * canvas.clientHeight, vidno: v.z < 1 };
  }

  // --- dom: kocky hráča ---
  let domKocky = {};
  let domMeshe = [], zakladMeshe = domSkupina.children.filter((o) => o.userData.kocky);
  function prestavDom() {
    const k = new Kocky();
    for (const [kl, id] of Object.entries(domKocky)) { const [x, y, z] = kl.split(',').map(Number); k.daj(x, y, z, id); }
    for (const o of domMeshe) { domSkupina.remove(o); o.dispose(); }
    const pomocna = new THREE.Group();
    domMeshe = k.postav(pomocna);
    for (const o of domMeshe) domSkupina.add(o);
    // aj na ostrove
    for (const o of [...domNaOstrove.children]) { domNaOstrove.remove(o); o.dispose?.(); }
    k.postav(domNaOstrove, [POZEMOK.x, POZEMOK.y, POZEMOK.z]);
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
    ovca.rotation.y = 0.6 + Math.sin(t / 2000) * 0.5;
    const hop = Math.abs(Math.sin(t / 380)) * 0.05;
    if (!animacie.size) kubko.children[0].position.y = 0.75 + hop;
    domKubko.children[0].position.y = 0.75 + hop;
    nastavKameru();
    renderer.render(kam.rezim === 'dom' ? domScena : ostrov, kamera);
    poSnimke?.(dt);
  }
  let poSnimke = null;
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
    kubko,
    async kubkoKStanici(id) {
      const s = STANICE[id];
      const ciel = id === 'dom' ? new THREE.Vector3(C + 0.5, 2, C + 6.5)
        : new THREE.Vector3(s.x + 0.5 + Math.sign(C - s.x) * 3, 2, s.z + 0.5 + Math.sign(C - s.z) * 3);
      await kracaj(kubko, ciel);
    },
    nastavDom(kocky) { domKocky = kocky; prestavDom(); },
    // ťuknutie pri stavaní: vráti {poloz:[x,y,z]} alebo {zober:[x,y,z]}
    domZasah(e, rezimKopania) {
      const h = zasah(e, [...domMeshe, ...zakladMeshe]);
      if (!h || h.instanceId == null) return null;
      const [x, y, z] = h.object.userData.coords[h.instanceId];
      if (rezimKopania) return h.object.userData.pevne ? null : { zober: [x, y, z] };
      const n = h.face.normal;
      const p = [x + Math.round(n.x), y + Math.round(n.y), z + Math.round(n.z)];
      if (p[0] < 0 || p[2] < 0 || p[0] >= S || p[2] >= S || p[1] < 0 || p[1] >= POZEMOK.vyska) return { mimo: true };
      return { poloz: p };
    },
    ukazRamik(p) { if (!p) { ramik.visible = false; return; } ramik.visible = true; ramik.position.set(p[0] + 0.5, p[1] + 0.5, p[2] + 0.5); },
    otocDom(o) { kamDom.uhol += o; },
    prestavDom,
  };
}
