// 3D svět pověsti: Neumětely (Horymírův dvorec s palisádou, stáj, stodola, pole), Březové Hory (šachty havířů),
// Vltava s brodem a skála Vyšehradu (skutečný tvar z výškopisu ČÚZK) s valem, palisádou a knížecí síní. Všechno z jednoduchých tvarů, kreslí se v prohlížeči.
// Mapa (metry, +x = východ, +z = jih):
//   Neumětely (0, 0) · pole na východ od dvorce · Březové Hory (−150, −90) · Vltava x 108–140 · Vyšehrad skála (178, −40), výška 24.
import * as THREE from '../three.module.min.js';
import { postavModel, dilyModelu, blizkeModely, instancuj, rozrizni, obalModelu } from './modely.js';
import { TEREN } from './vysehrad-teren.js';
import { PRAHA } from './praha-teren.js';

export const VYSEHRAD = new THREE.Vector3(178, 24, -40);
export const B = new THREE.Vector3(-150, 0, -90);
export const REKA = { x0: 108, x1: 140 };
// výška terénu Pražské kotliny na obzoru (0 mimo ni), bilineárně z mřížky PRAHA
const prahaH = Uint8Array.from(atob(PRAHA.data), (c) => c.charCodeAt(0));
export function vyskaPrahy(x, z) {
  const P = PRAHA, u = (x - P.x0) / P.krok, v = (z - P.z0) / P.krok;
  if (u < 0 || v < 0 || u >= P.nx - 1 || v >= P.nz - 1) return 0;
  const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, h = (a, b) => prahaH[b * P.nx + a] / 5;
  return (h(i, j) * (1 - fu) + h(i + 1, j) * fu) * (1 - fv) + (h(i, j + 1) * (1 - fu) + h(i + 1, j + 1) * fu) * fv;
}

// Slepí indexované geometrie (pozice, normály, uv) do jedné – pro trsy a stromy jako jeden díl InstancedMesh.
function slepGeometrie(geos) {
  const pos = [], nor = [], uv = [], idx = []; let o = 0;
  for (const g of geos) {
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + o); else for (let i = 0; i < p.count; i++) idx.push(i + o);
    o += p.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

// Lesy: [x, z, poloměr, podíl smrků]. Okraj je roztřepený, lesHloubka vrací metry od okraje (záporně venku).
const LESY = [
  [-175, -115, 105, 0.85], [-285, 55, 95, 0.45], [-125, 215, 90, 0.2], [40, 255, 75, 0.15],
  [235, 195, 105, 0.3], [305, -135, 65, 0.35], [-35, -235, 70, 0.3], [330, 70, 55, 0.2], [-300, -230, 70, 0.6],
];
export function lesHloubka(x, z) {
  let nej = -1e9;
  for (const [lx, lz, r] of LESY) {
    const a = Math.atan2(z - lz, x - lx);
    const okraj = r * (0.85 + 0.12 * Math.sin(a * 3 + lx) + 0.07 * Math.sin(a * 7 + lz) + 0.04 * Math.sin(a * 13));
    nej = Math.max(nej, okraj - Math.hypot(x - lx, z - lz));
  }
  return nej;
}

// kopce nad Březovými Horami (vůči B): [x, z, poloměr, výška]; vyskaHor = oblý zvon, stromy podle něj stojí na svazích
const HORY = [[-40, -55, 34, 30], [5, -70, 40, 38], [45, -50, 28, 24], [-70, -10, 30, 26], [-30, -95, 45, 44]];
export function vyskaHor(x, z) {
  let y = 0;
  for (const [hx, hz, r, h] of HORY) {
    const d = Math.hypot(x - (-150 + hx), z - (-90 + hz)) / (r * 1.2);
    if (d < 1) y = Math.max(y, h * (1 - d * d) ** 2 * (1 + 0.06 * Math.sin(x * 0.2 + z * 0.13)));
  }
  return y;
}

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true, ...o });
function box(w, h, d, color, x, y, z, rodic, o) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'object' ? color : mat(color, o));
  m.position.set(x, y, z); rodic.add(m); return m;
}
function texturaCanvas(w, h, kresli, opak = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; kresli(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...opak);
  return t;
}
const trámy = (barva, linka) => (g, w, h) => {
  g.fillStyle = barva; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) { g.fillStyle = linka; g.fillRect(0, y, w, 3); g.globalAlpha = 0.15; g.fillStyle = '#fff'; g.fillRect(0, y + 4, w, 2); g.globalAlpha = 1; }
  for (let i = 0; i < 40; i++) { g.globalAlpha = 0.12; g.fillStyle = '#000'; g.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 40, 1); g.globalAlpha = 1; }
};

// Ohraná svislá prkna se suky a spárami (barva + výšková mapa pro reliéf), kreslená do canvasu.
const prknaCache = {};
export function prknaTex(seed = 1) {
  if (prknaCache[seed]) return prknaCache[seed];
  const W = 512, c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = b.width = W; c.height = b.height = W;
  const g = c.getContext('2d'), h = b.getContext('2d');
  let r = seed * 9301 + 49297; const nah = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const pocet = 6, sir = W / pocet;
  for (let i = 0; i < pocet; i++) {
    const x0 = i * sir, ton = 0.75 + nah() * 0.35;
    g.fillStyle = `rgb(${110 * ton},${84 * ton},${60 * ton})`; g.fillRect(x0, 0, sir, W);
    h.fillStyle = '#b0b0b0'; h.fillRect(x0, 0, sir, W);
    for (let k = 0; k < 50; k++) { // letokruhy
      const x = x0 + nah() * sir, a = 0.05 + nah() * 0.2, sv = nah() < 0.5 ? 0 : 255;
      g.strokeStyle = `rgba(${sv ? 170 : 40},${sv ? 140 : 28},${sv ? 105 : 18},${a})`; g.lineWidth = 0.6 + nah() * 1.6;
      h.strokeStyle = `rgba(${sv},${sv},${sv},${a})`; h.lineWidth = g.lineWidth;
      g.beginPath(); h.beginPath(); g.moveTo(x, 0); h.moveTo(x, 0);
      for (let y = 0; y <= W; y += 16) { const xx = x + Math.sin(y * 0.012 + k) * 3 + (nah() - 0.5); g.lineTo(xx, y); h.lineTo(xx, y); }
      g.stroke(); h.stroke();
    }
    if (nah() < 0.7) { // suk
      const x = x0 + sir * (0.25 + nah() * 0.5), y = nah() * W, rr = 4 + nah() * 7;
      const gr = g.createRadialGradient(x, y, 1, x, y, rr); gr.addColorStop(0, 'rgba(35,20,10,.95)'); gr.addColorStop(1, 'rgba(35,20,10,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rr * 0.8, rr * 1.4, 0, 0, 7); g.fill();
      h.fillStyle = 'rgba(60,60,60,.8)'; h.beginPath(); h.ellipse(x, y, rr * 0.5, rr, 0, 0, 7); h.fill();
    }
    g.fillStyle = 'rgba(15,9,5,.95)'; g.fillRect(x0, 0, 3, W); h.fillStyle = '#000'; h.fillRect(x0, 0, 4, W); // spára
    const sp = g.createLinearGradient(0, W, 0, W * 0.6); sp.addColorStop(0, 'rgba(40,30,15,.5)'); sp.addColorStop(1, 'rgba(40,30,15,0)'); g.fillStyle = sp; g.fillRect(x0, 0, sir, W);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const tb = new THREE.CanvasTexture(b);
  for (const x of [t, tb]) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; }
  return (prknaCache[seed] = { t, tb });
}
function prknaMat(opak, barva = 0xffffff, seed = 1, o = {}) {
  const { t, tb } = prknaTex(seed); const m = new THREE.MeshStandardMaterial({ map: t.clone(), bumpMap: tb.clone(), bumpScale: 2, roughness: 0.92, color: barva, ...o });
  m.map.repeat.set(...opak); m.bumpMap.repeat.set(...opak); m.map.needsUpdate = m.bumpMap.needsUpdate = true; return m;
}
// Sláma: tisíce stébel do canvasu.
let slamaCache = null;
function slamaTex() {
  if (slamaCache) return slamaCache;
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#8a6a2e'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) {
    const x = rnd() * 512, y = rnd() * 512, a = rnd() * Math.PI, l = 9 + rnd() * 30, sv = 150 + rnd() * 90;
    g.strokeStyle = `rgba(${sv + 40},${sv},${sv * 0.45},${0.35 + rnd() * 0.6})`; g.lineWidth = 0.6 + rnd() * 1.4;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (slamaCache = t);
}
function slamaMat(opak, o = {}) { const t = slamaTex().clone(); t.repeat.set(...opak); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1, roughness: 1, ...o }); }

// Tráva: desítky tisíc stébel v jednom volání (instancing), vlní se ve větru. body = [[x, z], …]
function trava(body, cas) {
  const g = new THREE.PlaneGeometry(0.035, 0.34, 1, 3); g.translate(0, 0.17, 0);
  const pos = g.attributes.position; for (let i = 0; i < pos.count; i++) pos.setX(i, pos.getX(i) * (1 - pos.getY(i) / 0.36));
  const m = new THREE.MeshStandardMaterial({ color: 0x8fb04a, side: THREE.DoubleSide, roughness: 0.9 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.cas = cas;
    sh.vertexShader = 'uniform float cas;\nvarying float vV;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vV = position.y / 0.34; vec4 wp = instanceMatrix * vec4(0.,0.,0.,1.); float k = position.y * position.y * 6.0;
      transformed.x += sin(cas*1.7 + wp.x*0.6 + wp.z*0.4) * 0.05 * k; transformed.z += cos(cas*1.3 + wp.x*0.3) * 0.03 * k;`);
    sh.fragmentShader = 'varying float vV;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(0.5, 1.15, vV);');
  };
  const im = new THREE.InstancedMesh(g, m, body.length); const d = new THREE.Object3D(), c = new THREE.Color();
  body.forEach(([x, z], i) => {
    d.position.set(x, 0, z); d.rotation.set((rnd() - 0.5) * 0.4, rnd() * Math.PI, (rnd() - 0.5) * 0.4); d.scale.setScalar(0.6 + rnd() * 0.9); d.updateMatrix();
    im.setMatrixAt(i, d.matrix); im.setColorAt(i, c.setHSL(0.21 + rnd() * 0.06, 0.5, 0.42 + rnd() * 0.16));
  });
  return im;
}

// Roubenka: stěny z kulatin kladených na sebe (v rozích přečnívají, mezery vymazané hlínou), doškovou střechou
// (silné došky s hřebenem) a prkenným štítem. Kulatiny i došky jsou slepené do jedné geometrie na dům (2–4 volání kreslení).
let kulatinaTexC = null;
function kulatinaTex() {
  if (kulatinaTexC) return kulatinaTexC;
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#6e5236'; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 260; i++) { const x = rnd() * 128, sv = 70 + rnd() * 70; g.strokeStyle = `rgba(${sv + 30},${sv},${sv * 0.6},${0.25 + rnd() * 0.5})`; g.lineWidth = 0.5 + rnd() * 1.6; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (rnd() - 0.5) * 6, 80, x + (rnd() - 0.5) * 6, 170, x + (rnd() - 0.5) * 4, 256); g.stroke(); }
  for (let i = 0; i < 7; i++) { const x = rnd() * 128, y = rnd() * 256; const gr = g.createRadialGradient(x, y, 0, x, y, 5 + rnd() * 4); gr.addColorStop(0, 'rgba(40,24,12,0.9)'); gr.addColorStop(1, 'rgba(40,24,12,0)'); g.fillStyle = gr; g.fillRect(x - 10, y - 10, 20, 20); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '160,150,130' : '30,20,10'},${0.1 + rnd() * 0.15})`; g.fillRect(rnd() * 128, rnd() * 256, 4 + rnd() * 18, 2 + rnd() * 30); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (kulatinaTexC = t);
}
let roubMaty = null;
function roubenka(w, d, h, rodic, o = {}) {
  roubMaty ??= {
    kul: new THREE.MeshStandardMaterial({ map: kulatinaTex(), bumpMap: kulatinaTex(), bumpScale: 1.5, roughness: 0.95 }),
    hlina: new THREE.MeshStandardMaterial({ color: 0x9a8466, roughness: 1 }),
    dosky: slamaMat([3, 2], { color: 0xc8b07a, bumpScale: 2.5 }),
    hreben: slamaMat([4, 1], { color: 0xa89060 }),
    stit: prknaMat([3, 1], 0xa89888, 5, { side: THREE.DoubleSide }),
    dvere: prknaMat([0.5, 1], 0x8a7058, 2), tma: new THREE.MeshStandardMaterial({ color: 0x120c06, roughness: 1 }),
  };
  const M = roubMaty, g = new THREE.Group(); rodic.add(g);
  const r = 0.14, krok = r * 1.75, kusy = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  const kulGeo = new THREE.CylinderGeometry(1, 1, 1, 9, 1);
  const pridej = (delka, x, y, z, podelX) => {
    const rr = r * (0.88 + rnd() * 0.24), geo = kulGeo.clone();
    const uv = geo.attributes.uv, du = rnd(), dv = rnd(); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + du, uv.getY(i) * delka * 0.5 + dv);
    q.setFromEuler(new THREE.Euler(podelX ? 0 : Math.PI / 2, 0, podelX ? Math.PI / 2 : 0));
    m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(rr, delka, rr)); geo.applyMatrix4(m4); kusy.push(geo);
  };
  const preh = 0.32; // přesah zhlaví v rozích
  for (let i = 0, y = r; y < h; i++, y += krok) {
    // podélné stěny o půl kulatiny výš než štítové (zámky v rozích)
    pridej(w + preh * 2 + (rnd() - 0.5) * 0.15, (rnd() - 0.5) * 0.08, y + (i % 2 ? 0 : krok / 2), d / 2, true);
    pridej(w + preh * 2 + (rnd() - 0.5) * 0.15, (rnd() - 0.5) * 0.08, y + (i % 2 ? 0 : krok / 2), -d / 2, true);
    pridej(d + preh * 2 + (rnd() - 0.5) * 0.15, w / 2, y + (i % 2 ? krok / 2 : 0), (rnd() - 0.5) * 0.08, false);
    pridej(d + preh * 2 + (rnd() - 0.5) * 0.15, -w / 2, y + (i % 2 ? krok / 2 : 0), (rnd() - 0.5) * 0.08, false);
  }
  const steny = new THREE.Mesh(slepGeometrie(kusy), M.kul); steny.castShadow = steny.receiveShadow = true; g.add(steny);
  box(w - 0.12, h, d - 0.12, M.hlina, 0, h / 2, 0, g); // vymazané spáry (hlína) za kulatinami
  // dveře a okénka na přední stěně (+z)
  if (o.dvere !== false) { box(1.0, 1.8, 0.1, M.dvere, o.dvereX || 0, 0.9, d / 2 + r + 0.02, g); box(1.2, 0.16, 0.2, M.kul, o.dvereX || 0, 1.9, d / 2 + r + 0.04, g); }
  for (const x of o.okna || []) { box(0.45, 0.32, 0.06, M.tma, x, 1.55, d / 2 + r + 0.02, g); box(0.6, 0.08, 0.16, M.kul, x, 1.75, d / 2 + r + 0.05, g); }
  // došky: dvě silné desky, přesah 0,6 m, hřeben ze slámy, prkenné štíty
  const sv = o.strechaV || Math.max(1.8, d * 0.62), pres = 0.6, tl = 0.32;
  const pul = d / 2 + pres, delkaS = Math.hypot(pul, sv), uhel = Math.atan2(sv, pul);
  const dGeos = [];
  for (const sg of [-1, 1]) {
    const geo = new THREE.BoxGeometry(w + preh * 2 + 0.7, tl, delkaS, 1, 1, 1);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w + 1.5) * 0.4, uv.getY(i) * delkaS * 0.5);
    geo.applyMatrix4(m4.compose(new THREE.Vector3(0, h + sv / 2 - 0.05, sg * pul / 2), q.setFromEuler(new THREE.Euler(sg * uhel, 0, 0)), new THREE.Vector3(1, 1, 1)));
    dGeos.push(geo);
  }
  const dosky = new THREE.Mesh(slepGeometrie(dGeos), M.dosky); dosky.castShadow = dosky.receiveShadow = true; g.add(dosky);
  const hreben = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, w + preh * 2 + 0.8, 8), M.hreben); hreben.rotation.z = Math.PI / 2; hreben.position.y = h + sv + 0.08; g.add(hreben);
  const stitTvar = new THREE.Shape(); stitTvar.moveTo(-d / 2 - r, 0); stitTvar.lineTo(0, sv - 0.1); stitTvar.lineTo(d / 2 + r, 0); stitTvar.closePath();
  const stitGeo = new THREE.ShapeGeometry(stitTvar); { const uv = stitGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.4, uv.getY(i) * 0.4); }
  for (const sg of [-1, 1]) { const st = new THREE.Mesh(stitGeo, M.stit); st.position.set(sg * (w / 2 + r * 0.5), h + 0.02, 0); st.rotation.y = Math.PI / 2; g.add(st); }
  return g;
}

// Střecha jako hranol (sedlová), osa hřebene podél x.
function strecha(w, d, vyska, color, rodic, x, y, z, rotY = 0) {
  const tvar = new THREE.Shape(); tvar.moveTo(-d / 2 - 0.4, 0); tvar.lineTo(0, vyska); tvar.lineTo(d / 2 + 0.4, 0); tvar.closePath();
  const geo = new THREE.ExtrudeGeometry(tvar, { depth: w + 0.8, bevelEnabled: false }); geo.translate(0, 0, -(w + 0.8) / 2); geo.rotateY(Math.PI / 2);
  const m = new THREE.Mesh(geo, typeof color === 'object' ? color : mat(color)); m.position.set(x, y, z); m.rotation.y = rotY; rodic.add(m); return m;
}

export function postavSvet(scene) {
  const S = { scene, obj: {}, ohne: [], animace: [], body: {} };
  const svet = new THREE.Group(); scene.add(svet);

  // ---------- obloha, světlo, mlha ----------
  const nebeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { horni: { value: new THREE.Color(0x5ea8e8) }, obzor: { value: new THREE.Color(0xd6ecf8) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 horni; uniform vec3 obzor; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6, 0.0, 1.0); gl_FragColor = vec4(mix(obzor, horni, pow(h, 0.7)), 1.0); }',
  });
  const nebe = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 12), nebeMat); nebe.renderOrder = -10; scene.add(nebe);
  S.nebe = nebe;
  const hvGeo = new THREE.BufferGeometry(), hv = [];
  for (let i = 0; i < 900; i++) { const a = rnd() * Math.PI * 2, e = Math.asin(0.08 + rnd() * 0.92); hv.push(Math.cos(e) * Math.cos(a) * 650, Math.sin(e) * 650, Math.cos(e) * Math.sin(a) * 650); }
  hvGeo.setAttribute('position', new THREE.Float32BufferAttribute(hv, 3));
  const hvezdy = new THREE.Points(hvGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  scene.add(hvezdy);
  const disk = (barva, vel) => { const s = new THREE.Mesh(new THREE.CircleGeometry(vel, 24), new THREE.MeshBasicMaterial({ color: barva, fog: false, transparent: true })); return s; };
  const slunceDisk = disk(0xfff3c4, 22), mesic = disk(0xf2f4ff, 14);
  scene.add(slunceDisk, mesic);
  scene.fog = new THREE.Fog(0xd6ecf8, 90, 640); // dál, ať je z Vyšehradu vidět na Hradčany
  const hemi = new THREE.HemisphereLight(0xdfefff, 0x4a6a32, 1.5); scene.add(hemi);
  const slunce = new THREE.DirectionalLight(0xfff0d0, 1.8); slunce.position.set(-120, 200, 80); scene.add(slunce);
  const ohnoveSvetlo = new THREE.PointLight(0xff8a30, 0, 60, 1.6); scene.add(ohnoveSvetlo);
  S.ohnoveSvetlo = ohnoveSvetlo;

  const CASY = {
    den: { horni: 0x5ea8e8, obzor: 0xd6ecf8, hemi: 1.5, slunce: 1.8, sBarva: 0xfff0d0, hv: 0, sY: 0.75, mY: -1, mlhaD: 520 },
    vecer: { horni: 0x40508f, obzor: 0xf2a56e, hemi: 0.95, slunce: 1.1, sBarva: 0xffa060, hv: 0.1, sY: 0.06, mY: -1, mlhaD: 420 },
    noc: { horni: 0x060b22, obzor: 0x1b2a50, hemi: 0.45, slunce: 0.35, sBarva: 0x9fb4ff, hv: 1, sY: -1, mY: 0.5, mlhaD: 260 },
    usvit: { horni: 0x6a7fc8, obzor: 0xffc79a, hemi: 1.0, slunce: 1.0, sBarva: 0xffc890, hv: 0.15, sY: 0.05, mY: -0.2, mlhaD: 380 },
  };
  const ted = { ...CASY.den, horni: new THREE.Color(CASY.den.horni), obzor: new THREE.Color(CASY.den.obzor), sBarva: new THREE.Color(CASY.den.sBarva) };
  let cil = null, cilT = 0, cilD = 1;
  const pouzijCas = () => {
    nebeMat.uniforms.horni.value.copy(ted.horni); nebeMat.uniforms.obzor.value.copy(ted.obzor);
    scene.fog.color.copy(ted.obzor); scene.fog.far = ted.mlhaD;
    hemi.intensity = ted.hemi; slunce.intensity = ted.slunce; slunce.color.copy(ted.sBarva);
    hvezdy.material.opacity = ted.hv;
    const sy = ted.sY, my = ted.mY;
    slunceDisk.position.set(-300, Math.max(-60, sy * 420), 450); slunceDisk.lookAt(0, 0, 0); slunceDisk.material.opacity = sy > -0.05 ? 1 : 0;
    slunceDisk.material.color.copy(ted.sBarva).lerp(new THREE.Color(0xffffff), 0.4);
    mesic.position.set(300, Math.max(-60, my * 420), -350); mesic.lookAt(0, 0, 0); mesic.material.opacity = my > -0.05 ? 1 : 0;
    if (sy > 0) slunce.position.set(-120, 60 + sy * 200, 80); else slunce.position.set(120, 200, -100);
  };
  S.cas = (nazev, trvani = 0) => {
    const c = CASY[nazev]; S.casNazev = nazev;
    cil = { ...c, horni: new THREE.Color(c.horni), obzor: new THREE.Color(c.obzor), sBarva: new THREE.Color(c.sBarva) };
    cilT = 0; cilD = Math.max(0.001, trvani);
    if (!trvani) krokCasu(1);
  };
  const z = {};
  function krokCasu(dt) {
    if (!cil) return;
    cilT = Math.min(1, cilT + dt / cilD);
    if (!z.start) z.start = { ...ted, horni: ted.horni.clone(), obzor: ted.obzor.clone(), sBarva: ted.sBarva.clone() };
    const k = cilT, s = z.start, L = (a, b) => a + (b - a) * k;
    ted.horni.copy(s.horni).lerp(cil.horni, k); ted.obzor.copy(s.obzor).lerp(cil.obzor, k); ted.sBarva.copy(s.sBarva).lerp(cil.sBarva, k);
    for (const kl of ['hemi', 'slunce', 'hv', 'sY', 'mY', 'mlhaD']) ted[kl] = L(s[kl], cil[kl]);
    pouzijCas();
    if (cilT >= 1) { cil = null; z.start = null; }
  }
  pouzijCas();

  // ---------- země ----------
  const zemGeo = new THREE.PlaneGeometry(1100, 1100, 110, 110); zemGeo.rotateX(-Math.PI / 2);
  const barvy = [], pos = zemGeo.attributes.position, c0 = new THREE.Color(0x6aa84f), c1 = new THREE.Color(0x8cbf5a), c2 = new THREE.Color(0x5a9a48), cr = new THREE.Color(0xb59a6a), cLes = new THREE.Color(0x3d5a2c);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), zz = pos.getZ(i);
    const n = Math.sin(x * 0.05) * Math.cos(zz * 0.043) + Math.sin(x * 0.013 + zz * 0.02) * 0.6;
    const c = c0.clone().lerp(n > 0 ? c1 : c2, Math.min(1, Math.abs(n) * 0.6));
    if (x > REKA.x0 - 4 && x < REKA.x1 + 4) c.lerp(cr, 0.6);
    const les = lesHloubka(x, zz); if (les > -4) c.lerp(cLes, Math.min(0.7, (les + 4) / 12));
    barvy.push(c.r, c.g, c.b);
  }
  zemGeo.setAttribute('color', new THREE.Float32BufferAttribute(barvy, 3));
  const zem = new THREE.Mesh(zemGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  svet.add(zem);

  // vzdálené kopce na obzoru: oblá pahorkatina jako kolem Prahy (prstenec terénu za lesy, mlha ho rozmaže);
  // na severu je místo ní skutečná Pražská kotlina, tak tam kopce klesnou k nule
  const kopGeo = new THREE.RingGeometry(395, 620, 160, 18); kopGeo.rotateX(-Math.PI / 2);
  { const pp = kopGeo.attributes.position, bv = [], cP = new THREE.Color(0x6f9a52), cL = new THREE.Color(0x3f6234), cZ = new THREE.Color(0x9aa860), c = new THREE.Color();
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), zz = pp.getZ(i), r = Math.hypot(x, zz), a = Math.atan2(zz, x);
      const n = 0.55 + 0.25 * Math.sin(a * 5 + 1.3) + 0.15 * Math.sin(a * 11 + r * 0.012) + 0.1 * Math.sin(a * 23 + r * 0.03);
      let h = n * (18 + 34 * Math.min(1, (r - 395) / 200)) * Math.min(1, Math.max(0, (r - 400) / 60)) ** 1.5;
      const uvnitr = x > -160 && x < 515 && zz > -580 && zz < -102;
      if (uvnitr) h *= Math.min(1, Math.max(0, (zz + 102 + 60) / 60) ** 2);;
      pp.setY(i, h - 0.5);
      const les = Math.sin(a * 17 + r * 0.02) * Math.cos(a * 7 - r * 0.015);
      c.copy(cP).lerp(cZ, Math.max(0, Math.sin(a * 31 + r * 0.05)) * 0.35); if (les > 0.15) c.lerp(cL, Math.min(1, (les - 0.15) * 3));
      bv.push(c.r, c.g, c.b);
    }
    kopGeo.setAttribute('color', new THREE.Float32BufferAttribute(bv, 3)); kopGeo.computeVertexNormals(); }
  const kopce = new THREE.Mesh(kopGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  svet.add(kopce);
  const dm = new THREE.Object3D();

  // ---------- Vltava ----------
  // Voda je vlastní shader: vlnky z několika posouvajících se vln (proud teče na sever, k −z), odraz nebe podle Fresnela,
  // odlesk slunce, mělčina a pěna u nepravidelných břehů a na brodu. Bez textur a bez odrazového renderu – na Questu levné.
  const vodaU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    cas: { value: 0 }, horni: { value: new THREE.Color() }, obzor: { value: new THREE.Color() },
    sSmer: { value: new THREE.Vector3() }, sBarva: { value: new THREE.Color() }, sSila: { value: 1 },
    hloubka: { value: new THREE.Color(0x1d4a5c) }, melcina: { value: new THREE.Color(0x6f8f7a) },
    x0: { value: REKA.x0 }, x1: { value: REKA.x1 }, brodZ: { value: 104 },
  }]);
  const vodaMat = new THREE.ShaderMaterial({
    uniforms: vodaU, fog: true, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform float cas, sSila, x0, x1, brodZ; uniform vec3 horni, obzor, sSmer, sBarva, hloubka, melcina; varying vec3 vW;
      #include <fog_pars_fragment>
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float sum(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
      // výška vlnek: tok k −z + jemný šum, dva směry proti sobě, ať to neklouže jako pás
      float vl(vec2 p){
        vec2 q = p + vec2(0.0, cas*1.1);
        float h = sum(q*vec2(0.55,0.32))*0.6 + sum(q*vec2(1.3,0.9) + vec2(cas*0.3,0.0))*0.3 + sum(p*vec2(2.7,2.1) + vec2(-cas*0.5, cas*1.6))*0.15;
        h += sin(p.x*0.9 + p.y*0.35 + cas*1.7)*0.08 + sin(p.x*-0.5 + p.y*1.1 + cas*2.3)*0.06;
        return h; }
      void main(){
        vec2 p = vW.xz;
        // nepravidelný břeh
        float b0 = x0 + (sum(vec2(0.0, p.y*0.05))-0.5)*5.0 + (sum(vec2(3.0, p.y*0.21))-0.5)*1.6;
        float b1 = x1 + (sum(vec2(9.0, p.y*0.045))-0.5)*5.0 + (sum(vec2(7.0, p.y*0.19))-0.5)*1.6;
        float okraj = min(p.x - b0, b1 - p.x);
        if (okraj < 0.0) discard;
        float brod = 1.0 - smoothstep(3.0, 9.0, abs(p.y - brodZ));
        float mel = max(1.0 - smoothstep(0.0, 6.0, okraj), brod*0.85);
        float e = 0.15, h = vl(p);
        vec3 n = normalize(vec3((h - vl(p+vec2(e,0.0)))/e * (0.35+brod*0.4), 1.0, (h - vl(p+vec2(0.0,e)))/e * (0.35+brod*0.4)));
        vec3 V = normalize(cameraPosition - vW);
        float fr = 0.03 + 0.97*pow(1.0 - max(dot(n, V), 0.0), 5.0);
        vec3 R = reflect(-V, n);
        vec3 nebe = mix(obzor, horni, pow(clamp(R.y*1.6, 0.0, 1.0), 0.7));
        vec3 voda = mix(hloubka, melcina, mel) * (0.55 + 0.45*sSila);
        vec3 c = mix(voda, nebe, fr*0.9);
        c += sBarva * pow(max(dot(R, sSmer), 0.0), 220.0) * 2.5 * sSila;
        // pěna: proužky u břehu a čeřiny přes kameny brodu
        float pena = (1.0 - smoothstep(0.0, 1.2 + sum(p*0.4 + vec2(0.0,cas*0.6))*1.5, okraj)) * 0.7;
        pena += brod * smoothstep(0.62, 0.8, sum(p*vec2(1.6,2.2) + vec2(0.0, cas*2.0)));
        c = mix(c, vec3(0.92,0.95,0.95) * (0.5+0.5*sSila), clamp(pena, 0.0, 0.8));
        float a = mix(0.93, 0.78, mel) * smoothstep(0.0, 0.6, okraj);
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const voda = new THREE.Mesh(new THREE.PlaneGeometry(REKA.x1 - REKA.x0 + 8, 1100, 1, 1), vodaMat);
  voda.rotation.x = -Math.PI / 2; voda.position.set((REKA.x0 + REKA.x1) / 2, 0.06, 0); voda.renderOrder = 1; svet.add(voda);
  S.animace.push((dt) => {
    vodaU.cas.value += dt;
    vodaU.horni.value.copy(nebeMat.uniforms.horni.value); vodaU.obzor.value.copy(nebeMat.uniforms.obzor.value);
    vodaU.sSmer.value.copy(slunceDisk.position).normalize(); vodaU.sBarva.value.copy(slunce.color);
    vodaU.sSila.value = Math.min(1, slunce.intensity / 1.8) * (slunceDisk.material.opacity ? 1 : 0.15);
  });
  // brod: kameny na dně mělčiny a na březích
  const kamGeo = new THREE.DodecahedronGeometry(0.5, 0), kamMat = mat(0x8d8a84);
  const kameny = new THREE.InstancedMesh(kamGeo, kamMat, 140);
  for (let i = 0; i < 140; i++) {
    const naBrehu = i < 90;
    dm.position.set(naBrehu ? (rnd() < 0.5 ? REKA.x0 - 1.5 + rnd() * 3 : REKA.x1 - 1.5 + rnd() * 3) : REKA.x0 + rnd() * (REKA.x1 - REKA.x0), naBrehu ? 0.02 : -0.05, naBrehu ? -260 + rnd() * 520 : 99 + rnd() * 10);
    const s = 0.3 + rnd() * 1.1; dm.scale.set(s, s * 0.6, s); dm.rotation.set(rnd(), rnd(), rnd()); dm.updateMatrix(); kameny.setMatrixAt(i, dm.matrix);
  }
  svet.add(kameny);
  // rákosí a orobinec v trsech podél břehů (mimo brod a cesty k vodě); stébla se v shaderu kývají ve větru
  const stebla = [];
  for (let k = 0; k < 9; k++) {
    const g = new THREE.ConeGeometry(0.035, 1.4 + (k % 3) * 0.35, 3); g.translate(0, (1.4 + (k % 3) * 0.35) / 2, 0);
    const a = (k / 9) * Math.PI * 2, r = 0.15 + (k % 2) * 0.2; g.rotateZ(Math.cos(a) * 0.12); g.rotateX(Math.sin(a) * 0.12); g.translate(Math.cos(a) * r, 0, Math.sin(a) * r);
    stebla.push(g);
  }
  const rakosGeo = slepGeometrie(stebla);
  const rakosMat = new THREE.MeshStandardMaterial({ color: 0x8a9a4a, roughness: 1 });
  rakosMat.onBeforeCompile = (sh) => {
    sh.uniforms.cas = vodaU.cas;
    sh.vertexShader = 'uniform float cas;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvec4 wp = instanceMatrix * vec4(0.,0.,0.,1.); float kyv = sin(cas*1.8 + wp.x*0.3 + wp.z*0.2) * 0.12 * position.y; transformed.x += kyv; transformed.z += kyv*0.5;');
  };
  const trsy = [];
  for (let i = 0; i < 1400 && trsy.length < 420; i++) {
    const zz = -330 + rnd() * 620, vlevo = rnd() < 0.5, x = vlevo ? REKA.x0 - 2.5 + rnd() * 3.5 : REKA.x1 - 1 + rnd() * 3.5;
    if (Math.abs(zz - 104) < 12 || Math.abs(zz + 40) < 8) continue;
    if (!vlevo && zz > -95 && zz < 15) continue; // pod skálou Vyšehradu
    trsy.push([x, zz]);
  }
  const rakos = new THREE.InstancedMesh(rakosGeo, rakosMat, trsy.length);
  const rakBarvy = [0x8a9a4a, 0x9aa255, 0x74883e, 0xa59c5a].map((c) => new THREE.Color(c));
  trsy.forEach(([x, zz], i) => { const s = 0.7 + rnd() * 0.7; dm.position.set(x, 0, zz); dm.scale.set(s, s * (0.8 + rnd() * 0.5), s); dm.rotation.set(0, rnd() * 6, 0); dm.updateMatrix(); rakos.setMatrixAt(i, dm.matrix); rakos.setColorAt(i, rakBarvy[i % 4]); });
  svet.add(rakos);

  // ---------- cesty ----------
  // cesta: vyjeté koleje od vozů, uprostřed tráva, kamínky, kraje měkce přecházejí do trávy (průhledný okraj)
  const cestaTex = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d');
    const img = g.createImageData(128, 512), dd = img.data;
    for (let y = 0; y < 512; y++) for (let x = 0; x < 128; x++) {
      const u = x / 127, sum = Math.sin(y * 0.11 + Math.sin(y * 0.031) * 3) * 0.5 + Math.sin(y * 0.37 + x * 0.2) * 0.3;
      const okraj = Math.min(u, 1 - u) * 2, kraj = 0.16 + sum * 0.05;
      const kolej = Math.exp(-(((u - 0.27) / 0.07) ** 2)) + Math.exp(-(((u - 0.73) / 0.07) ** 2));
      const stred = Math.exp(-(((u - 0.5) / 0.08) ** 2));
      let r = 168, gg = 138, b = 96; const sv = (Math.random() - 0.5) * 26;
      r += sv; gg += sv; b += sv * 0.8;
      r -= kolej * 40; gg -= kolej * 36; b -= kolej * 28; // udusaná kolej je tmavší
      if (stred * (0.6 + Math.random() * 0.8) > 0.55) { r = 96 + sv; gg = 128 + sv; b = 58 + sv * 0.5; } // tráva mezi kolejemi
      const i = (y * 128 + x) * 4; dd[i] = r; dd[i + 1] = gg; dd[i + 2] = b;
      dd[i + 3] = 255 * Math.min(1, Math.max(0, (okraj - kraj + (Math.random() - 0.5) * 0.08) / 0.22));
    }
    g.putImageData(img, 0, 0);
    for (let i = 0; i < 160; i++) { const sv = 130 + Math.random() * 90; g.fillStyle = `rgb(${sv},${sv * 0.97},${sv * 0.9})`; g.beginPath(); g.ellipse(20 + Math.random() * 88, Math.random() * 512, 1 + Math.random() * 2, 1 + Math.random() * 1.5, Math.random() * 3, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  })();
  const cestaMat = new THREE.MeshStandardMaterial({ map: cestaTex, bumpMap: cestaTex, bumpScale: 1.2, transparent: true, depthWrite: false, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  function cesta(body, sirka = 4.2) {
    const krivka = new THREE.CatmullRomCurve3(body.map(([x, zz]) => new THREE.Vector3(x, 0, zz)));
    const delka = krivka.getLength(), n = Math.max(8, Math.round(delka / 2)), v = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const p = krivka.getPointAt(i / n), t = krivka.getTangentAt(i / n), sir = sirka * (0.9 + Math.sin(i * 0.7) * 0.06 + Math.sin(i * 0.23) * 0.08);
      const nor = new THREE.Vector3(-t.z, 0, t.x).multiplyScalar(sir / 2);
      v.push(p.x + nor.x, 0.03, p.z + nor.z, p.x - nor.x, 0.03, p.z - nor.z);
      const vv = (i / n) * delka / 6; uv.push(0, vv, 1, vv);
      if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, cestaMat); m.receiveShadow = true; m.renderOrder = 1; svet.add(m); return krivka;
  }
  const CESTY = [
    [[0, 17], [0, 34], [25, 52], [70, 78], [REKA.x0 - 6, 104], [REKA.x1 + 8, 104], [200, 88], [252, 52], [262, 10], [262, -40]],
    [[0, 34], [-35, 42], [-90, 25], [-130, -40], [-150, -78]],
    [[REKA.x0 - 2, -40], [80, -36], [42, -16], [30, 12], [14, 28], [0, 31], [0, 17]],
  ];
  CESTY.forEach((c) => cesta(c));
  const blizkoCesty = (x, zz) => CESTY.some((c) => c.some(([a, b], i) => {
    if (!i) return false; const [pa, pb] = c[i - 1]; const dx = a - pa, dz = b - pb, L = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - pa) * dx + (zz - pb) * dz) / L)); const ex = pa + dx * t - x, ez = pb + dz * t - zz; return ex * ex + ez * ez < 40;
  }));

  // ---------- stromy a lesy (instancované kvůli Questu) ----------
  // Lesy jsou souvislé porosty s roztřepeným okrajem (strom zhruba každé 4 m), mezi poli jen solitéry a remízky.
  // Uvnitř lesa se kmeny nekreslí (přes koruny nejsou vidět), blízké stromy nahradí modely (S.osadModely).
  const kmenGeo = new THREE.CylinderGeometry(0.18, 0.28, 2.2, 5); kmenGeo.translate(0, 1.1, 0);
  // koruna: jeden hrbolatý dvacetistěn (20 trojúhelníků), smrk: dva kužely, horní bez podstavy (18) – lesy mají tisíce stromů
  const korunaGeo = new THREE.IcosahedronGeometry(1.9, 0); korunaGeo.translate(0, 3.7, 0);
  { const pp = korunaGeo.attributes.position, v = new THREE.Vector3(), posun = new Map();
    for (let i = 0; i < pp.count; i++) { v.fromBufferAttribute(pp, i); const k = v.toArray().map((c) => c.toFixed(2)).join(); if (!posun.has(k)) posun.set(k, [(rnd() - 0.5) * 0.6, (rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.6]); const d = posun.get(k); pp.setXYZ(i, v.x + d[0], v.y + d[1], v.z + d[2]); }
    korunaGeo.computeVertexNormals(); }
  const s1 = new THREE.ConeGeometry(1.6, 4.2, 6); s1.translate(0, 3.6, 0);
  const s2 = new THREE.ConeGeometry(1.1, 3.4, 6, 1, true); s2.translate(0, 6.0, 0);
  const smrkGeo = slepGeometrie([s1, s2]);
  const volno = (x, zz) => {
    if (Math.hypot(x, zz) < 34) return false;
    if (x > 20 && x < 88 && zz > -36 && zz < 36) return false;
    if (x > REKA.x0 - 7 && x < REKA.x1 + 7) return false;
    if (Math.hypot(x - VYSEHRAD.x, zz - VYSEHRAD.z) < 52) return false;
    if (x > 205 && x < 275 && zz > -60 && zz < -20) return false;
    if (Math.hypot(x - B.x, zz - B.z) < 38) return false;
    if (Math.hypot(x - 52, (zz + 323) * 2) < 60) return false; // hradiště na Hradčanech
    if ([[86, -302], [168, -228], [205, -268], [150, -300]].some(([a, b]) => Math.hypot(x - a, zz - b) < 24)) return false;
    return !blizkoCesty(x, zz);
  };
  const pozice = [], mrizka = new Map(), klic = (x, zz) => `${Math.floor(x / 4)},${Math.floor(zz / 4)}`;
  const mistoVolne = (x, zz, d) => {
    const i = Math.floor(x / 4), j = Math.floor(zz / 4);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [px, pz] of mrizka.get(`${i + a},${j + b}`) || []) if ((px - x) ** 2 + (pz - zz) ** 2 < d * d) return false;
    return true;
  };
  const pridej = (x, zz, smrk, s, kmen, g) => {
    const k = klic(x, zz); if (!mrizka.has(k)) mrizka.set(k, []); mrizka.get(k).push([x, zz]);
    pozice.push({ x, z: zz, s, smrk, kmen, g });
  };
  LESY.forEach(([lx, lz, r, podilSmrku], g) => {
    for (let i = 0; i < r * r * 1.1; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r * 1.25, x = lx + Math.cos(a) * d, zz = lz + Math.sin(a) * d;
      const hloubka = lesHloubka(x, zz);
      if (hloubka <= 0 || Math.hypot(x, zz) > 390 || !volno(x, zz)) continue;
      if (!mistoVolne(x, zz, 2.7 + rnd() * 1.1)) continue;
      // ke středu vyšší stromy, na okraji mladší a nižší; smrky a listnáče v oddílech, ne napřeskáčku
      const s = (0.8 + rnd() * 0.4) * (0.8 + Math.min(1, hloubka / 25) * 0.45);
      const oddil = 0.5 + 0.3 * Math.sin(x * 0.045 + lz) * Math.cos(zz * 0.05 + lx) + 0.2 * Math.sin((x + zz) * 0.11);
      pridej(x, zz, oddil + (rnd() - 0.5) * 0.25 < podilSmrku, s, hloubka < 10, g);
    }
  });
  for (let i = 0; i < 3000 && pozice.length < 99999; i++) {
    const x = (rnd() - 0.5) * 760, zz = (rnd() - 0.5) * 760;
    if (Math.hypot(x, zz) > 380 || !volno(x, zz) || lesHloubka(x, zz) > -6 || rnd() > 0.12) continue;
    // remízek: 1–6 stromů u sebe
    const n = 1 + Math.floor(rnd() * rnd() * 6), smrk = Math.hypot(x - B.x, zz - B.z) < 140 ? rnd() < 0.8 : rnd() < 0.25;
    for (let k = 0; k < n; k++) { const xx = x + (rnd() - 0.5) * 10, z2 = zz + (rnd() - 0.5) * 10; if (volno(xx, z2) && mistoVolne(xx, z2, 3)) pridej(xx, z2, smrk, 0.7 + rnd() * 0.7, true, LESY.length); }
  }
  // každý les má vlastní InstancedMesh, aby se les mimo zorné pole nekreslil (frustum culling podle obalové koule)
  const kmenMat = mat(0x6b4a2b), korunaMat = mat(0xffffff), barva = new THREE.Color(), natah = new THREE.Matrix4();
  for (let g = 0; g <= LESY.length; g++) {
    const ve = pozice.filter((p) => p.g === g); if (!ve.length) continue;
    const L = ve.filter((p) => !p.smrk), J = ve.filter((p) => p.smrk), K = ve.filter((p) => p.kmen);
    const kmeny = new THREE.InstancedMesh(kmenGeo, kmenMat, Math.max(1, K.length)); kmeny.count = K.length;
    const koruny = new THREE.InstancedMesh(korunaGeo, korunaMat, Math.max(1, L.length)); koruny.count = L.length;
    const smrky = new THREE.InstancedMesh(smrkGeo, korunaMat, Math.max(1, J.length)); smrky.count = J.length;
    ve.forEach((p) => { dm.position.set(p.x, vyskaPrahy(p.x, p.z) + vyskaHor(p.x, p.z) - 0.2, p.z); dm.scale.setScalar(p.s); dm.rotation.set(0, rnd() * 6, 0); dm.updateMatrix(); p.m = dm.matrix.clone(); });
    K.forEach((p, i) => { kmeny.setMatrixAt(i, p.m); p.kmen = [kmeny, i]; });
    L.forEach((p, i) => {
      koruny.setMatrixAt(i, natah.makeScale(0.9 + rnd() * 0.25, 0.85 + rnd() * 0.35, 0.9 + rnd() * 0.25).premultiply(p.m)); p.koruna = [koruny, i];
      koruny.setColorAt(i, barva.setHSL(0.24 + rnd() * 0.07, 0.42 + rnd() * 0.15, 0.27 + rnd() * 0.1));
    });
    J.forEach((p, i) => {
      smrky.setMatrixAt(i, natah.makeScale(1, 0.9 + rnd() * 0.4, 1).premultiply(p.m)); p.koruna = [smrky, i];
      smrky.setColorAt(i, barva.setHSL(0.33 + rnd() * 0.06, 0.35 + rnd() * 0.12, 0.17 + rnd() * 0.07));
    });
    for (const m of [kmeny, koruny, smrky]) { m.computeBoundingSphere(); svet.add(m); }
  }

  // ---------- Neumětely ----------
  const N = new THREE.Group(); svet.add(N);
  const kladyTex = texturaCanvas(128, 128, trámy('#8a5a32', '#4a2c16'), [3, 1]);
  const drevoMat = new THREE.MeshStandardMaterial({ map: kladyTex, roughness: 0.95 });
  const doskyMat = prknaMat([4, 1], 0xb8a898, 1);
  const doskyStajMat = prknaMat([2.4, 1], 0xb8a898, 1, { side: THREE.DoubleSide });
  const doskaVrataMat = prknaMat([0.6, 1], 0xb8a898, 2);
  const doskaSirokaMat = prknaMat([3, 1], 0xb8a898, 3);
  const doskyMatLokalni = doskyMat;
  const doskovaStrecha = mat(0x5d3f24);
  const doskyStrechy = mat(0x6e5332), slama = slamaMat([1, 2], { color: 0xe0c880 });
  // palisáda s vraty na jihu
  const R = 18, kulGeo = new THREE.CylinderGeometry(0.2, 0.22, 3.4, 6); kulGeo.translate(0, 1.7, 0);
  const spicGeo = new THREE.ConeGeometry(0.2, 0.5, 6); spicGeo.translate(0, 3.65, 0);
  const pocet = Math.round((2 * Math.PI * R) / 0.4), kul = [], palisada = new THREE.Group(); N.add(palisada);
  for (let i = 0; i < pocet; i++) {
    const a = (i / pocet) * Math.PI * 2; const x = Math.sin(a) * R, zz = Math.cos(a) * R;
    if (zz > 0 && Math.abs(x) < 2.6) continue; // vrata
    kul.push([x, zz, 0.9 + rnd() * 0.2]);
  }
  const kulMat = prknaMat([0.35, 1.2], 0xa89482, 4), spicMat = prknaMat([0.35, 0.3], 0x8a7868, 4);
  const kuly = new THREE.InstancedMesh(kulGeo, kulMat, kul.length), spice = new THREE.InstancedMesh(spicGeo, spicMat, kul.length);
  kul.forEach(([x, zz, s], i) => { dm.position.set(x, 0, zz); dm.scale.set(1, s, 1); dm.rotation.set(0, rnd() * 3, 0); dm.updateMatrix(); kuly.setMatrixAt(i, dm.matrix); spice.setMatrixAt(i, dm.matrix); });
  palisada.add(kuly, spice);
  // vrata
  const vrata = new THREE.Group(); vrata.position.set(0, 0, R); N.add(vrata);
  box(0.4, 4.6, 0.4, 0x5a3a1e, -2.6, 2.3, 0, vrata); box(0.4, 4.6, 0.4, 0x5a3a1e, 2.6, 2.3, 0, vrata); box(6, 0.45, 0.5, 0x5a3a1e, 0, 4.4, 0, vrata);
  const strisk = strecha(6.4, 1.6, 0.8, doskovaStrecha, vrata, 0, 4.6, 0);
  void strisk;
  const kridla = [];
  for (const s of [-1, 1]) {
    const k = new THREE.Group(); k.position.set(2.4 * s, 0, 0); vrata.add(k);
    const d = box(2.3, 3.2, 0.14, doskaVrataMat, -1.15 * s, 1.7, 0, k);
    box(2.2, 0.18, 0.18, 0x3d2412, -1.15 * s, 0.7, 0.1, k); box(2.2, 0.18, 0.18, 0x3d2412, -1.15 * s, 2.7, 0.1, k);
    void d; k.rotation.y = s * 1.75; kridla.push(k);
  }
  S.obj.vrata = vrata; S.obj.kridla = kridla;
  S.zavriVrata = (zavrit) => { kridla[0].rotation.y = zavrit ? 0 : -1.75; kridla[1].rotation.y = zavrit ? 0 : 1.75; };
  // dům
  const dum = new THREE.Group(); dum.position.set(0, 0, -8); N.add(dum);
  roubenka(10, 6, 3.0, dum, { okna: [-3, 3] }); // komín raně středověká chalupa neměla, kouř šel doškami
  // stáj (otevřená na východ), Šemíkovo místo
  const staj = new THREE.Group(); staj.position.set(-10, 0, 2); N.add(staj);
  box(0.3, 3.4, 8, doskyStajMat, -3.6, 1.7, 0, staj);
  box(4, 3, 0.3, doskyStajMat, -1.6, 1.5, -4, staj); box(4, 3, 0.3, doskyStajMat, -1.6, 1.5, 4, staj);
  const stajStrecha = box(4.8, 0.2, 8.8, doskovaStrecha, -1.5, 3.25, 0, staj); stajStrecha.rotation.z = 0.2;
  for (const zz of [-3.9, 3.9]) box(0.25, 3, 0.25, 0x5a3a1e, 0.4, 1.5, zz, staj);
  const zlab = box(0.8, 0.6, 3, 0x5a3a1e, -3, 0.6, 0, staj); void zlab;
  box(0.6, 0.25, 2.8, slama, -3, 0.95, 0, staj);
  const podestylka = new THREE.Mesh(new THREE.PlaneGeometry(4, 7.6), slamaMat([2, 3.8], { polygonOffset: true, polygonOffsetFactor: -1 }));
  podestylka.rotation.x = -Math.PI / 2; podestylka.position.set(-1.6, 0.035, 0); staj.add(podestylka);
  S.body.stajKun = new THREE.Vector3(-11, 0, 2);
  S.body.stajHrac = new THREE.Vector3(-6.2, 0, 2.6);
  // sud s košíkem jablek
  const sud = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 0.9, 10), mat(0x7a4a24)); sud.position.set(-8.1, 0.45, 4.1); N.add(sud);
  const kosik = new THREE.Group(); kosik.position.set(-8.1, 0.9, 4.1); N.add(kosik);
  kosik.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.18, 10, 1, true), mat(0xa47a3a, { side: THREE.DoubleSide })));
  const jablka = [];
  for (let i = 0; i < 5; i++) { const j = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), mat(0xd62828, { roughness: 0.5 })); j.position.set(Math.cos(i * 1.3) * 0.13, 0.08, Math.sin(i * 1.3) * 0.13); kosik.add(j); jablka.push(j); }
  const terc = (g, r, y = 0) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial()); m.visible = false; m.position.y = y; g.add(m); };
  terc(kosik, 0.45, 0.05);
  S.obj.kosik = kosik; S.obj.jablka = jablka;
  // kartáč na zdi
  const kartac = new THREE.Group(); kartac.position.set(-9.45, 1.3, 5.6); N.add(kartac);
  { // kartáč: oválné dřevěné tělo, kožený pásek přes hřbet ruky, husté žíně (štětiny dolů, −y)
    const drevo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.045, 20), new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 0.6 }));
    drevo.scale.set(0.12, 1, 0.065); kartac.add(drevo);
    const zinTex = texturaCanvas(64, 64, (g, w, h) => { g.fillStyle = '#4a3420'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = rnd() < 0.5 ? '#6a4c2c' : '#2e2014'; g.fillRect(rnd() * w, rnd() * h, 1, 2); } });
    const ziny = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.94, 0.05, 20), new THREE.MeshStandardMaterial({ map: zinTex, roughness: 1 }));
    ziny.scale.set(0.112, 1, 0.058); ziny.position.y = -0.047; kartac.add(ziny);
    const pasek = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 4, 14, Math.PI), new THREE.MeshStandardMaterial({ color: 0x5a3418, roughness: 0.8 }));
    pasek.scale.set(1.2, 0.5, 1.6); pasek.position.y = 0.02; kartac.add(pasek);
  }
  terc(kartac, 0.4); S.obj.kartac = kartac;
  // stodola (shoří)
  const stodola = new THREE.Group(); stodola.position.set(10, 0, -1); N.add(stodola);
  const stodSteny = box(7, 4.2, 8, doskaSirokaMat, 0, 2.1, 0, stodola);
  const stodStrecha = strecha(7, 8, 3.4, slama, stodola, 0, 4.2, 0, Math.PI / 2);
  box(0.12, 3.2, 3, 0x3d2412, -3.52, 1.6, 0, stodola);
  const spalena = new THREE.Group(); spalena.visible = false; stodola.add(spalena);
  const uhel = mat(0x2a2420);
  for (const [x, zz] of [[-3.4, -3.8], [3.4, -3.8], [-3.4, 3.8], [3.4, 3.8], [0, -3.8], [0, 3.8]]) { const t = box(0.3, 2 + rnd() * 2, 0.3, uhel, x, 1.4, zz, spalena); t.rotation.z = (rnd() - 0.5) * 0.4; }
  box(7, 0.3, 8, uhel, 0, 0.15, 0, spalena);
  S.spalStodolu = (spalit) => { stodSteny.visible = !spalit; stodStrecha.visible = !spalit; spalena.visible = spalit; };
  // studna, kupky sena, špalek
  const studna = new THREE.Group(); studna.position.set(4.5, 0, 7); N.add(studna);
  studna.add(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1, 0.9, 12, 1, true), mat(0x8d8a84, { side: THREE.DoubleSide }))); studna.children[0].position.y = 0.45;
  box(0.15, 2.2, 0.15, 0x5a3a1e, -0.9, 1.1, 0, studna); box(0.15, 2.2, 0.15, 0x5a3a1e, 0.9, 1.1, 0, studna); strecha(2.2, 1.4, 0.7, doskovaStrecha, studna, 0, 2.2, 0);
  for (const [x, zz] of [[11, 10], [7.5, 12], [13.5, 6.5]]) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 1.6, 9), slama); k.position.set(x, 0.8, zz); N.add(k);
    const v = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.2, 9), slama); v.position.set(x, 2.2, zz); N.add(v);
  }
  box(0.6, 0.6, 0.6, 0x7a5634, -4, 0.3, 9, N);
  // pole na východ: obilí, zoraná pole, louka
  const pole = new THREE.Group(); svet.add(pole);
  // zoraná půda: hroudy a brázdy (textura + skutečné hřbety v geometrii)
  const brazdyTex = texturaCanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#6e4a2a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const sv = 60 + rnd() * 70; g.fillStyle = `rgba(${sv + 40},${sv + 10},${sv * 0.5},${0.3 + rnd() * 0.5})`; const r = 1 + rnd() * 4; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r * 1.4, r, rnd() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(30,18,8,${0.2 + rnd() * 0.3})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 1 + rnd() * 2); }
    for (let i = 0; i < 40; i++) { g.fillStyle = '#9a9488'; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 1.5, 0, 7); g.fill(); } // kamínky
  }, [14, 3]);
  const zlatyTex = texturaCanvas(128, 128, (g, w, h) => { g.fillStyle = '#b8923a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const sv = 150 + rnd() * 80; g.strokeStyle = `rgba(${sv},${sv * 0.8},${sv * 0.35},0.7)`; g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 4 - rnd() * 6); g.stroke(); } }, [20, 8]);
  const zoranaMat = new THREE.MeshStandardMaterial({ map: brazdyTex, bumpMap: brazdyTex, bumpScale: 3, roughness: 1, vertexColors: true });
  const zlataMat = new THREE.MeshStandardMaterial({ map: zlatyTex, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 });
  for (const [z0, z1] of [[-28, -7], [7, 28]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(56, z1 - z0), zlataMat); p.rotation.x = -Math.PI / 2; p.position.set(52, 0.04, (z0 + z1) / 2); pole.add(p); }
  { // brázdy podél x, hřbet každých 0,7 m, v rýze tmavší
    const geo = new THREE.PlaneGeometry(56, 10, 28, 72); geo.rotateX(-Math.PI / 2); const pp = geo.attributes.position, bv = [];
    for (let i = 0; i < pp.count; i++) { const zz = pp.getZ(i), x = pp.getX(i), f = Math.abs(Math.sin((zz / 0.7) * Math.PI)); const okraj = Math.min(1, (5 - Math.abs(zz)) / 0.6, (28 - Math.abs(x)) / 0.8); pp.setY(i, 0.09 + f * 0.13 * Math.max(0, okraj) + Math.sin(x * 1.7 + zz) * 0.01); const c = 0.62 + f * 0.38; bv.push(c, c, c); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(bv, 3)); geo.computeVertexNormals();
    const zorana = new THREE.Mesh(geo, zoranaMat); zorana.position.set(52, 0, 0); zorana.receiveShadow = true; pole.add(zorana);
  }
  // obilí: trsy stébel s klasy (tři zkřížené průhledné plochy s namalovanými stébly), vlní se ve větru
  const obiliTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    for (let i = 0; i < 46; i++) {
      const x = 8 + rnd() * 240, sklon = (rnd() - 0.5) * 18, vrch = 34 + rnd() * 50, sv = 170 + rnd() * 60;
      g.strokeStyle = `rgb(${sv},${sv * 0.82},${sv * 0.42})`; g.lineWidth = 1.6 + rnd();
      g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x + sklon * 0.3, 150, x + sklon, vrch); g.stroke();
      // klas: zrna v páru po obou stranách osy a osiny
      const kx = x + sklon, ky = vrch, sm = sklon / 200;
      for (let k = 0; k < 9; k++) { const yy = ky - k * 3.4, xx = kx + sm * (k * 3.4); g.fillStyle = `rgb(${sv + 25},${sv * 0.86},${sv * 0.45})`; for (const sg of [-1, 1]) { g.beginPath(); g.ellipse(xx + sg * 2.6, yy, 2.5, 3.6, sg * 0.5, 0, 7); g.fill(); } g.strokeStyle = `rgba(${sv + 30},${sv * 0.9},${sv * 0.5},0.8)`; g.lineWidth = 0.6; g.beginPath(); g.moveTo(xx - 2.6, yy - 2); g.lineTo(xx - 7, yy - 13); g.moveTo(xx + 2.6, yy - 2); g.lineTo(xx + 7, yy - 13); g.stroke(); }
      if (rnd() < 0.5) { g.strokeStyle = `rgba(150,140,60,0.9)`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 200 + rnd() * 40); g.lineTo(x + (rnd() < 0.5 ? -14 : 14), 150 + rnd() * 40); g.stroke(); } // list
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  })();
  const trsGeo = slepGeometrie([0, 1, 2].map((k) => { const q = new THREE.PlaneGeometry(0.9, 1.05); q.translate(0, 0.52, 0); q.rotateY((k / 3) * Math.PI); return q; }));
  const obiliMat = new THREE.MeshStandardMaterial({ map: obiliTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85 });
  const vitrPole = { value: 0 }; S.animace.push((dt) => { vitrPole.value += dt; });
  obiliMat.onBeforeCompile = (sh) => {
    sh.uniforms.cas = vitrPole;
    sh.vertexShader = 'uniform float cas;\nvarying float vV;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vV = position.y; vec4 wp = instanceMatrix * vec4(0.,0.,0.,1.); float k = position.y * position.y;
      float vl = sin(cas * 1.3 + wp.x * 0.35 + wp.z * 0.12) * 0.6 + sin(cas * 2.9 + wp.x * 0.9) * 0.25; // vlny větru přes pole
      transformed.x += vl * 0.16 * k; transformed.z += cos(cas * 1.1 + wp.z * 0.4) * 0.05 * k;`);
    sh.fragmentShader = 'varying float vV;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(0.55, 1.1, clamp(vV, 0.0, 1.0));');
  };
  const klasy = [];
  const diryMista = [[36, -10], [44, -13], [38, 10], [62, 20], [60, -20]];
  for (let i = 0; i < 16000; i++) {
    const x = 24.6 + rnd() * 54.8, zz = rnd() < 0.5 ? -27.6 + rnd() * 20.2 : 7.4 + rnd() * 20.2;
    if (diryMista.some(([a, b]) => Math.hypot(x - a, zz - b) < 2.6)) continue;
    klasy.push([x, zz]);
  }
  const klasMesh = new THREE.InstancedMesh(trsGeo, obiliMat, klasy.length);
  const barvaKl = new THREE.Color();
  klasy.forEach(([x, zz], i) => { dm.position.set(x, 0, zz); const s = 0.8 + rnd() * 0.35; dm.scale.set(s, s * (0.85 + rnd() * 0.3), s); dm.rotation.set((rnd() - 0.5) * 0.12, rnd() * 3, (rnd() - 0.5) * 0.12); dm.updateMatrix(); klasMesh.setMatrixAt(i, dm.matrix); klasMesh.setColorAt(i, barvaKl.setHSL(0.11 + rnd() * 0.03, 0.55, 0.62 + rnd() * 0.14)); });
  pole.add(klasMesh);
  // díry, které vykopali havíři (zpočátku skryté)
  const diry = diryMista.map(([x, zz]) => {
    const d = new THREE.Group(); d.position.set(x, 0, zz); d.visible = false; pole.add(d);
    const j = new THREE.Mesh(new THREE.CircleGeometry(1.1, 12), new THREE.MeshBasicMaterial({ color: 0x150d06, polygonOffset: true, polygonOffsetFactor: -3 })); j.rotation.x = -Math.PI / 2; j.position.y = 0.06; d.add(j);
    const hlina = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.9, 8), mat(0x6a4526)); hlina.position.set(1.9, 0.45, 0.4); d.add(hlina);
    const hlina2 = new THREE.Mesh(new THREE.ConeGeometry(0.8, 0.5, 7), mat(0x7a5532)); hlina2.position.set(-1.6, 0.25, -0.9); d.add(hlina2);
    return d;
  });
  S.obj.diry = diry;
  // hrob Šemíka před vraty (zpočátku skrytý)
  const hrob = new THREE.Group(); hrob.position.set(6, 0, 25); hrob.visible = false; svet.add(hrob);
  const mohyla = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x6a5236)); mohyla.scale.set(1, 0.4, 1.7); hrob.add(mohyla);
  const kamen = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.6, 0.5), mat(0xa8a196)); kamen.position.set(0, 0.8, -2.3); hrob.add(kamen);
  const hlavaKamen = new THREE.Group(); hlavaKamen.position.set(0, 1.55, -2.3); hlavaKamen.scale.setScalar(1.7); hrob.add(hlavaKamen);
  const kmat = mat(0xb5aea2);
  const kk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.6, 7), kmat); kk.rotation.x = -0.4; kk.position.set(0, 0.25, 0); hlavaKamen.add(kk);
  const kh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.5), kmat); kh.position.set(0, 0.5, -0.22); kh.rotation.x = 0.5; hlavaKamen.add(kh);
  for (const s of [-1, 1]) { const u = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 4), kmat); u.position.set(0.07 * s, 0.68, -0.08); hlavaKamen.add(u); }
  const kytice = new THREE.Group(); kytice.visible = false; hrob.add(kytice);
  for (let i = 0; i < 9; i++) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.35, 3), mat(0x3a7a2a)); const kv = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), mat([0xffd23f, 0xff6b6b, 0xffffff, 0x9b5de5][i % 4]));
    const x = (i - 4) * 0.13, zz = -0.2 + Math.sin(i * 2.3) * 0.3; st.position.set(x, 0.55, zz); kv.position.set(x, 0.74, zz); kytice.add(st, kv);
  }
  S.obj.hrob = hrob; S.obj.kytice = kytice; S.body.hrob = new THREE.Vector3(6, 0, 25);
  // košík s kvítím u cesty
  const kvitiKosik = new THREE.Group(); kvitiKosik.position.set(2.5, 0, 28.5); kvitiKosik.visible = false; svet.add(kvitiKosik);
  kvitiKosik.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.25, 10), mat(0xa47a3a))); kvitiKosik.children[0].position.y = 0.13;
  for (let i = 0; i < 7; i++) { const kv = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), mat([0xffd23f, 0xff6b6b, 0xffffff, 0x9b5de5][i % 4])); kv.position.set(Math.cos(i) * 0.15, 0.32, Math.sin(i) * 0.15); kvitiKosik.add(kv); }
  terc(kvitiKosik, 0.6, 0.2); S.obj.kvitiKosik = kvitiKosik;

  // tráva kolem dvorce a na dvoře (mimo budovy, cesty a pole); vítr ji čeří
  {
    N.updateMatrixWorld(true);
    const krabice = N.children.filter((o) => o !== palisada).map((o) => new THREE.Box3().setFromObject(o).expandByScalar(0.25));
    const naCeste = (x, zz) => CESTY.some((c) => c.some(([a2, b2], i) => {
      if (!i) return false; const [pa, pb] = c[i - 1]; const dx = a2 - pa, dz = b2 - pb, L = dx * dx + dz * dz;
      const t = Math.max(0, Math.min(1, ((x - pa) * dx + (zz - pb) * dz) / L)); const ex = pa + dx * t - x, ez = pb + dz * t - zz; return ex * ex + ez * ez < 4.4;
    }));
    const body = [], v = new THREE.Vector3();
    for (let pokus = 0; body.length < 40000 && pokus < 300000; pokus++) {
      const a2 = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 42, x = Math.cos(a2) * r, zz = 5 + Math.sin(a2) * r;
      if (r > 22 && rnd() > (42 - r) / 20) continue; // k okraji řidne, ať nemá ostrou hranu
      if (x > 22 || naCeste(x, zz)) continue;
      v.set(x, 0.1, zz); if (krabice.some((k) => k.containsPoint(v))) continue;
      body.push([x, zz]);
    }
    const vitr = { value: 0 }; S.animace.push((dt) => { vitr.value += dt; });
    svet.add(trava(body, vitr));
  }

  // ---------- Březové Hory ----------
  const BH = new THREE.Group(); BH.position.copy(B); svet.add(BH);
  // kopce nad šachtami: oblé zalesněné vrchy (výšku dává vyskaHor, stromy na nich stojí), na temenech skála a pastviny
  { const g = new THREE.PlaneGeometry(200, 190, 64, 60); g.rotateX(-Math.PI / 2); g.translate(-162, 0, -152);
    const pp = g.attributes.position, bv = [], cT = new THREE.Color(0x4f7a3c), cS = new THREE.Color(0x8a8f78), c = new THREE.Color();
    for (let i = 0; i < pp.count; i++) {
      const wx = pp.getX(i), wz = pp.getZ(i), y = vyskaHor(wx, wz);
      pp.setY(i, y > 0 ? y - 0.3 : -1);
      c.copy(cT).lerp(cS, Math.max(0, Math.min(1, (y / 30 - 0.75) * 3 + Math.sin(wx * 0.3) * Math.cos(wz * 0.25) * 0.3)));
      bv.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(bv, 3)); g.computeVertexNormals();
    svet.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))); }
  const haldaMat = mat(0x8c8a86);
  const sachty = [], chalupy = [];
  for (const [x, zz] of [[-12, -12], [13, -5], [-3, 12]]) {
    const s = new THREE.Group(); s.position.set(x, 0, zz); BH.add(s);
    const jam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 2.2), new THREE.MeshBasicMaterial({ color: 0x0c0804 })); jam.position.y = 0.06; s.add(jam);
    for (const [a, b] of [[-1.2, 0], [1.2, 0], [0, -1.2], [0, 1.2]]) box(a ? 0.25 : 2.6, 0.3, a ? 2.6 : 0.25, 0x5a3a1e, a, 0.15, b, s);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const n = box(0.18, 4.6, 0.18, 0x6b4a2b, sx * 1.4, 2.1, sz * 1.4, s); n.rotation.z = -sx * 0.16; n.rotation.x = sz * 0.16; }
    box(0.25, 0.25, 2.2, 0x5a3a1e, 0, 4.3, 0, s);
    const kolo = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 5, 14), mat(0x5a3a1e)); kolo.position.set(0, 4.3, 0); kolo.rotation.y = Math.PI / 2; s.add(kolo);
    const lano = box(0.03, 3.8, 0.03, 0xc8b27a, 0, 2.4, 0.75, s); void lano;
    const halda = new THREE.Mesh(new THREE.ConeGeometry(3.2, 2.6, 8), haldaMat); halda.position.set(3.8, 1.3, -2); s.add(halda);
    sachty.push(s);
  }
  for (const [x, zz, r] of [[20, 14, 0.3], [-22, 8, -0.4], [8, 26, 0.1], [-16, -26, 0.8], [26, -18, -0.9]]) {
    const ch = new THREE.Group(); ch.position.set(x, 0, zz); ch.rotation.y = r; BH.add(ch);
    roubenka(3.6, 3, 2.1, ch, { okna: [1.1] });
    chalupy.push(ch);
  }
  const vozik = new THREE.Group(); vozik.position.set(6, 0, 2); BH.add(vozik);
  box(1.2, 0.6, 0.8, 0x6b4a2b, 0, 0.6, 0, vozik);
  for (const [a, b] of [[-0.45, -0.42], [0.45, -0.42], [-0.45, 0.42], [0.45, 0.42]]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 10), mat(0x3d2412)); k.rotation.x = Math.PI / 2; k.position.set(a, 0.2, b); vozik.add(k); }
  for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), mat(i % 2 ? 0xd0d4d8 : 0x9a9690, { metalness: i % 2 ? 0.7 : 0 })); r.position.set((i - 2) * 0.2, 0.95, (i % 2) * 0.15 - 0.07); vozik.add(r); }
  S.obj.sachty = sachty; S.obj.chalupy = chalupy;
  const spaleneChalupy = [];
  chalupy.forEach((ch) => {
    const sp = new THREE.Group(); sp.visible = false; ch.add(sp);
    for (const [x, zz] of [[-1.6, -1.4], [1.6, -1.4], [-1.6, 1.4], [1.6, 1.4]]) { const t = box(0.22, 1 + rnd() * 1.4, 0.22, uhel, x, 0.8, zz, sp); t.rotation.z = (rnd() - 0.5) * 0.5; }
    box(3.4, 0.25, 3, uhel, 0, 0.12, 0, sp);
    spaleneChalupy.push(sp);
  });
  S.spalHavirum = (spalit) => chalupy.forEach((ch, i) => { ch.children.forEach((c) => { if (c !== spaleneChalupy[i]) c.visible = !spalit; }); spaleneChalupy[i].visible = spalit; });

  // ---------- Vyšehrad ----------
  const V = new THREE.Group(); svet.add(V);
  // skutečný tvar skály nad Vltavou (výškopis ČÚZK DMR 5G, převedený nastroje/semik-vysehrad.py): temeno 24 m, sráz k řece
  {
    const T = TEREN, n = T.n, h = Uint8Array.from(atob(T.data), (c) => c.charCodeAt(0));
    const g = new THREE.PlaneGeometry(T.krok * (n - 1), T.krok * (n - 1), n - 1, n - 1); g.rotateX(-Math.PI / 2);
    g.translate(T.x0 + T.krok * (n - 1) / 2, 0, T.z0 + T.krok * (n - 1) / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, h[i] / 10 - (h[i] ? 0 : 0.05)); // okraj kousek pod zemí, ať nebliká
    g.computeVertexNormals();
    const tr = new THREE.Color(0x6aa84f), tr2 = new THREE.Color(0x7aae55), sk = new THREE.Color(0x8a7d6c), sk2 = new THREE.Color(0x6f6456), cesta = new THREE.Color(0xb8976a), c = new THREE.Color(), nn = g.attributes.normal, bv = [];
    for (let i = 0; i < p.count; i++) {
      const strm = 1 - nn.getY(i), sum = Math.sin(p.getX(i) * 0.9) * Math.cos(p.getZ(i) * 0.7) * 0.5 + 0.5;
      c.copy(tr).lerp(tr2, sum * 0.6).lerp(sk, Math.min(1, Math.max(0, (strm - 0.12) * 4))).lerp(sk2, Math.min(1, Math.max(0, (strm - 0.45) * 3)) * sum);
      const x = p.getX(i), dz = Math.abs(p.getZ(i) - VYSEHRAD.z); if (x > 206 && x < 266 && dz < 3.2) c.lerp(cesta, Math.min(1, (3.2 - dz) / 1.2)); // cesta po náspu
      bv.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(bv, 3));
    const t = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); t.receiveShadow = true; V.add(t);
  }
  const nadvori = new THREE.Mesh(new THREE.CircleGeometry(20, 24), new THREE.MeshStandardMaterial({ color: 0xb8a27a, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 })); nadvori.rotation.x = -Math.PI / 2; nadvori.position.set(VYSEHRAD.x, 24.06, VYSEHRAD.z + 2); V.add(nadvori);
  // cesta od východu po náspu (násep je součást terénu)
  const rx0 = 214, rx1 = 262;
  const rampaCesta = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(rx1 - rx0, 24), 4.2), new THREE.MeshStandardMaterial({ color: 0xb8976a, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  rampaCesta.rotation.order = 'ZXY'; rampaCesta.rotation.x = -Math.PI / 2; rampaCesta.rotation.z = 0; rampaCesta.position.set((rx0 + rx1) / 2, 12.04, VYSEHRAD.z);
  rampaCesta.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), Math.atan2(24, rx1 - rx0)); V.add(rampaCesta);
  // hradiště: hliněný val s dřevěnou palisádou a strážními věžemi, brána na východě (kamenné hradby přišly až o staletí později)
  const RH = 31, BRANA = 0.13;
  const valGeo = new THREE.LatheGeometry([[RH + 3.2, -0.3], [RH + 1.4, 1.6], [RH - 0.6, 1.7], [RH - 3, -0.1]].map(([r, y]) => new THREE.Vector2(r, y)), 72, Math.PI / 2 + BRANA, Math.PI * 2 - 2 * BRANA);
  const valTex = texturaCanvas(256, 64, (g, w, h) => {
    g.fillStyle = '#6f7a42'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(92,70,40,0.35)' : 'rgba(120,150,70,0.35)'; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 1 + rnd() * 2); }
  }, [24, 1]);
  const val = new THREE.Mesh(valGeo, new THREE.MeshStandardMaterial({ map: valTex, roughness: 1, side: THREE.DoubleSide })); val.position.set(VYSEHRAD.x, 24, VYSEHRAD.z); val.receiveShadow = true; V.add(val);
  // kůly na valu (po načtení modelů je nahradí opravdové kůly)
  const kulyV = [];
  for (let i = 0, nK = Math.round((2 * Math.PI * (RH + 0.6)) / 0.42); i < nK; i++) {
    const a = (i / nK) * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < BRANA + 0.02) continue;
    kulyV.push([VYSEHRAD.x + Math.cos(a) * (RH + 0.6), VYSEHRAD.z + Math.sin(a) * (RH + 0.6), 0.75 + rnd() * 0.1]);
  }
  const kulyVal = new THREE.InstancedMesh(kulGeo, kulMat, kulyV.length), spiceVal = new THREE.InstancedMesh(spicGeo, spicMat, kulyV.length);
  kulyV.forEach(([x, zz, s2], i) => { dm.position.set(x, 24 + 1.55, zz); dm.scale.set(1, s2, 1); dm.rotation.set(0, rnd() * 3, 0); dm.updateMatrix(); kulyVal.setMatrixAt(i, dm.matrix); spiceVal.setMatrixAt(i, dm.matrix); });
  V.add(kulyVal, spiceVal);
  // dřevěné strážní věže na valu
  const trámMat = mat(0x5a3a1e), strVez = slamaMat([1, 1], { color: 0xc8a868 });
  const vez = (x, zz, vys, sir, rot) => {
    const g = new THREE.Group(); g.position.set(x, 24, zz); g.rotation.y = rot; V.add(g);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.32, vys, 0.32, trámMat, sx * sir / 2, vys / 2, sz * sir / 2, g);
    box(sir + 0.6, 0.25, sir + 0.6, doskyMat, 0, vys - 2.2, 0, g);                  // ochoz
    for (const [px, pz, w, d] of [[0, sir / 2 + 0.3, sir + 0.6, 0.12], [0, -sir / 2 - 0.3, sir + 0.6, 0.12], [sir / 2 + 0.3, 0, 0.12, sir + 0.6], [-sir / 2 - 0.3, 0, 0.12, sir + 0.6]]) box(w, 1.1, d, doskyMat, px, vys - 1.6, pz, g);
    const st = new THREE.Mesh(new THREE.ConeGeometry(sir * 0.95, 2.2, 4), strVez); st.position.y = vys + 1.1; st.rotation.y = Math.PI / 4; g.add(st);
    return g;
  };
  for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI * 2; vez(VYSEHRAD.x + Math.cos(a) * (RH + 0.6), VYSEHRAD.z + Math.sin(a) * (RH + 0.6), 8.2, 2.6, -a); }
  for (const s2 of [-1, 1]) vez(VYSEHRAD.x + RH + 0.6, VYSEHRAD.z + s2 * 4.4, 8.8, 3, 0);
  box(1.2, 1.2, 6.4, trámMat, VYSEHRAD.x + RH + 0.6, 24 + 6.0, VYSEHRAD.z, V); // trám nad branou
  const brana = box(0.5, 5.2, 5.6, doskaVrataMat, VYSEHRAD.x + RH, 24 + 2.6, VYSEHRAD.z, V); brana.visible = false;
  S.zavriBranu = (z) => { brana.visible = z; };
  // ---------- Pražská kotlina na obzoru: Hradčany, Petřín, Letná (výškopis ČÚZK) s hradištěm a vesnicemi z Křesomyslovy doby ----------
  {
    const P = PRAHA, g = new THREE.PlaneGeometry(P.krok * (P.nx - 1), P.krok * (P.nz - 1), P.nx - 1, P.nz - 1); g.rotateX(-Math.PI / 2);
    g.translate(P.x0 + P.krok * (P.nx - 1) / 2, 0, P.z0 + P.krok * (P.nz - 1) / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const h = prahaH[i] / 5; p.setY(i, h > 0.15 ? h : -0.08); }
    g.computeVertexNormals();
    const tr = new THREE.Color(0x6aa84f), tr2 = new THREE.Color(0x5c9a48), sk = new THREE.Color(0x8a7d6c), c = new THREE.Color(), nn = g.attributes.normal, bv = [];
    for (let i = 0; i < p.count; i++) {
      const strm = 1 - nn.getY(i), sum = Math.sin(p.getX(i) * 0.13) * Math.cos(p.getZ(i) * 0.11) * 0.5 + 0.5;
      c.copy(tr).lerp(tr2, sum).lerp(sk, Math.min(1, Math.max(0, (strm - 0.2) * 3)));
      bv.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(bv, 3));
    const t = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); t.receiveShadow = true; svet.add(t);
    const domek = (x, zz, r, sx = 1) => {
      const y = vyskaPrahy(x, zz), d = new THREE.Group(); d.position.set(x, y - 0.3, zz); d.rotation.y = r; svet.add(d);
      box(4 * sx, 2.9, 3.4, drevoMat, 0, 1.45, 0, d); strecha(4 * sx, 3.4, 2.2, slama, d, 0, 2.9, 0);
    };
    // Pražské hradiště na hradčanském ostrohu: palisáda kolem protáhlého temene, knížecí dvorec a chalupy
    const HX = 52, HZ = -323, HA = 23, HB = 7.5, kulyH = [];
    for (let i = 0, n = Math.round((2 * Math.PI * Math.sqrt((HA * HA + HB * HB) / 2)) / 0.5); i < n; i++) {
      const a = (i / n) * Math.PI * 2, x = HX + Math.cos(a) * HA, zz = HZ + Math.sin(a) * HB;
      if (Math.abs(a - Math.PI) < 0.08) continue; // brána na západě
      kulyH.push([x, zz]);
    }
    const kH = new THREE.InstancedMesh(kulGeo, kulMat, kulyH.length), sH = new THREE.InstancedMesh(spicGeo, spicMat, kulyH.length);
    kulyH.forEach(([x, zz], i) => { dm.position.set(x, vyskaPrahy(x, zz) - 0.3, zz); dm.scale.set(1.3, 1, 1.3); dm.rotation.set(0, rnd() * 3, 0); dm.updateMatrix(); kH.setMatrixAt(i, dm.matrix); sH.setMatrixAt(i, dm.matrix); });
    svet.add(kH, sH);
    { const y = vyskaPrahy(HX + 4, HZ), d = new THREE.Group(); d.position.set(HX + 4, y - 0.3, HZ); svet.add(d); box(11, 4, 5, drevoMat, 0, 2, 0, d); strecha(11, 5, 3, mat(0x8a3a2a), d, 0, 4, 0); }
    for (const [x, zz, r] of [[HX - 12, HZ - 2, 0.2], [HX - 6, HZ + 3.5, -0.1], [HX + 13, HZ + 2.5, 0.4], [HX + 17, HZ - 3, -0.3], [HX - 16, HZ + 2, 1.4]]) domek(x, zz, r, 0.8);
    // osady v podhradí a na druhém břehu
    for (const [cx, cz, n] of [[86, -302, 6], [168, -228, 7], [205, -268, 6], [150, -300, 5]]) {
      for (let i = 0; i < n; i++) domek(cx + (rnd() - 0.5) * 22, cz + (rnd() - 0.5) * 16, rnd() * 3, 0.8 + rnd() * 0.3);
    }
  }
  // knížecí síň na severu nádvoří (otevřená k jihu)
  const sin = new THREE.Group(); sin.position.set(VYSEHRAD.x, 24, VYSEHRAD.z - 20); V.add(sin);
  box(15, 0.5, 9, 0x7a6a58, 0, 0.25, 0, sin);
  box(15, 5.5, 0.4, drevoMat, 0, 3, -4.3, sin);
  box(0.4, 5.5, 8.6, drevoMat, -7.3, 3, 0, sin); box(0.4, 5.5, 8.6, drevoMat, 7.3, 3, 0, sin);
  for (const x of [-7.3, -3.6, 0, 3.6, 7.3]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 5.2, 8), mat(0x6a4424)); s.position.set(x, 2.9, 4.3); sin.add(s); }
  box(15.6, 0.5, 9.6, 0x5a3a1e, 0, 5.75, 0, sin);
  strecha(15.6, 9.6, 3.6, mat(0x8a3a2a), sin, 0, 6, 0);
  const koberec = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 9), mat(0xa61b1b)); koberec.rotation.x = -Math.PI / 2; koberec.position.set(0, 0.52, 1.5); sin.add(koberec);
  // trůn
  const trun = new THREE.Group(); trun.position.set(0, 0.5, -2.6); sin.add(trun);
  box(2.4, 0.3, 1.8, 0x7a6a58, 0, 0.15, 0, trun); box(1.3, 0.55, 0.9, 0x6a3a1a, 0, 0.58, -0.1, trun); box(1.1, 0.12, 0.8, 0xb71c1c, 0, 0.9, -0.1, trun);
  box(1.3, 1.9, 0.2, 0x6a3a1a, 0, 1.6, -0.55, trun); box(0.9, 0.5, 0.05, 0xd4a017, 0, 2.2, -0.43, trun, { metalness: 0.6, roughness: 0.3 });
  for (const s of [-1, 1]) box(0.15, 0.4, 0.9, 0x6a3a1a, 0.6 * s, 0.95, -0.1, trun);
  S.body.trun = new THREE.Vector3(VYSEHRAD.x, 24 + 0.85, VYSEHRAD.z - 22.6);
  // prapory
  const praporMat = new THREE.MeshStandardMaterial({ color: 0xb71c1c, side: THREE.DoubleSide, roughness: 0.8 });
  for (const x of [-5.5, 5.5]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3), praporMat); p.position.set(x, 3.4, -4.05); sin.add(p); const z2 = new THREE.Mesh(new THREE.CircleGeometry(0.4, 12), mat(0xffc107, { metalness: 0.5 })); z2.position.set(x, 3.8, -4.03); sin.add(z2); }
  // domky a ohrada v hradišti
  for (const [x, zz, r] of [[-14, 14, 0.3], [12, 16, -0.5], [-20, -2, 1.2], [18, -10, -1.0], [-4, 22, 0]]) {
    const d = new THREE.Group(); d.position.set(VYSEHRAD.x + x, 24, VYSEHRAD.z + zz); d.rotation.y = r; V.add(d);
    roubenka(4.5, 3.5, 2.4, d, { okna: [1.4] });
  }
  // truhla se stříbrem (havíři ji přinesou knížeti)
  const truhla = new THREE.Group(); truhla.visible = false; V.add(truhla);
  box(1.1, 0.6, 0.7, 0x6a3a1a, 0, 0.3, 0, truhla);
  for (const x of [-0.45, 0.45]) box(0.08, 0.62, 0.72, 0xb08a2a, x, 0.31, 0, truhla, { metalness: 0.6 });
  const vicko = new THREE.Group(); vicko.position.set(0, 0.6, 0.35); truhla.add(vicko);
  box(1.12, 0.18, 0.72, 0x7a4220, 0, 0.09, -0.36, vicko);
  const leskMat = new THREE.MeshStandardMaterial({ color: 0xe8ecf0, metalness: 0.9, roughness: 0.25, emissive: 0x333333 });
  const zlatoMat = new THREE.MeshStandardMaterial({ color: 0xffcc33, metalness: 0.9, roughness: 0.25, emissive: 0x443300 });
  const poklad = new THREE.Group(); poklad.visible = false; truhla.add(poklad);
  for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 10), i % 3 ? leskMat : zlatoMat); m.position.set((rnd() - 0.5) * 0.9, 0.58 + rnd() * 0.08, (rnd() - 0.5) * 0.5); m.rotation.set(rnd(), rnd(), rnd()); poklad.add(m); }
  S.obj.truhla = truhla; S.obj.truhlaVicko = vicko; S.obj.poklad = poklad;
  S.body.nadvori = new THREE.Vector3(VYSEHRAD.x, 24.05, VYSEHRAD.z);

  // ---------- oheň ----------
  const plamenGeo = new THREE.ConeGeometry(1, 2, 6, 1, true); plamenGeo.translate(0, 1, 0);
  const plamenMat = [0xff5a1a, 0xff9a2a, 0xffd25a].map((c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  const kourMat = new THREE.MeshBasicMaterial({ color: 0x3a3632, transparent: true, opacity: 0.35, depthWrite: false });
  const kourGeo = new THREE.IcosahedronGeometry(1, 0);
  S.ohen = (kde, vel = 1) => {
    const g = new THREE.Group(); g.position.copy(kde); svet.add(g);
    const plameny = [];
    for (let i = 0; i < 7; i++) {
      const p = new THREE.Mesh(plamenGeo, plamenMat[i % 3]); const a = rnd() * 6, r = rnd() * 1.4 * vel;
      p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); p.userData.z = { s: (0.6 + rnd() * 0.8) * vel, f: rnd() * 10 }; g.add(p); plameny.push(p);
    }
    const kour = [];
    for (let i = 0; i < 6; i++) { const k = new THREE.Mesh(kourGeo, kourMat); k.userData.t = i / 6; g.add(k); kour.push(k); }
    const o = { g, plameny, kour, vel, sila: 0, cilSila: 1 };
    S.ohne.push(o);
    return o;
  };
  S.zhasniVse = () => { for (const o of S.ohne) svet.remove(o.g); S.ohne = []; ohnoveSvetlo.intensity = 0; };

  S.aktualizuj = (dt, cas, kamera) => {
    krokCasu(dt);
    for (const f of S.animace) f(dt, cas, kamera);
    // oheň: plameny se třepotají, kouř stoupá, jedno společné světlo u nejbližšího ohně
    let nejbl = null, nd = 1e9;
    for (const o of S.ohne) {
      o.sila += (o.cilSila - o.sila) * Math.min(1, dt * 0.8);
      for (const p of o.plameny) { const z2 = p.userData.z; const s = z2.s * o.sila; p.scale.set(s * (0.8 + Math.sin(cas * 13 + z2.f) * 0.15), s * (1.4 + Math.sin(cas * 9 + z2.f * 2) * 0.4), s * 0.8); p.rotation.y = cas * 0.5 + z2.f; }
      for (const k of o.kour) {
        k.userData.t = (k.userData.t + dt * 0.12) % 1; const t = k.userData.t;
        k.position.set(Math.sin(t * 6 + k.id) * o.vel, 2 * o.vel + t * 14 * o.vel, Math.cos(t * 5 + k.id) * o.vel * 0.6);
        k.scale.setScalar((0.6 + t * 2.4) * o.vel * o.sila); k.visible = o.sila > 0.05;
      }
      if (kamera) { const d = o.g.position.distanceToSquared(kamera); if (d < nd) { nd = d; nejbl = o; } }
    }
    if (nejbl) { ohnoveSvetlo.position.copy(nejbl.g.position).add(new THREE.Vector3(0, 2.5, 0)); ohnoveSvetlo.intensity = (40 + Math.sin(cas * 17) * 8) * nejbl.sila; ohnoveSvetlo.distance = 70; }
    else ohnoveSvetlo.intensity = 0;
  };
  // ---------- modely ze Sketchfabu (načtou se až po startu; do té doby a při chybě zůstanou věci z tvarů) ----------
  S.osadModely = (M) => {
    const hotovo = [];
    const zkus = (k, f) => { if (!M[k]) return; try { f(M[k]); hotovo.push(k); } catch (e) { console.warn('Model se nevložil:', k, e); } };
    const skryjTvary = (g, krome = []) => g.children.forEach((c) => { if (!krome.includes(c)) c.visible = false; });
    const dej = (rodic, o, x, y, zz, r = 0) => { o.position.set(x, y, zz); o.rotation.y = r; rodic.add(o); return o; };
    // košík s jablky na sudu: jablka z modelu se dají brát jedno po druhém
    zkus('kosik', (gl) => {
      const o = postavModel(gl, { sirka: 0.62 }); kosik.add(o);
      const nova = []; o.updateMatrixWorld(true);
      o.traverse((m) => { if (m.isMesh && /^Apple/.test(m.name)) nova.push(m); });
      if (!nova.length) throw new Error('košík bez jablek');
      for (const j of nova) kosik.attach(j);
      jablka.forEach((j) => { j.visible = false; kosik.remove(j); });
      kosik.children[0].visible = false;
      nova.sort((a, b) => b.position.y - a.position.y);
      jablka.length = 0; jablka.push(...nova);
    });
    zkus('sudy', (gl) => {
      sud.visible = false;
      dej(N, postavModel(gl, { uzly: ['Barrel_Barrel_0'], vyska: 0.9 }), -8.1, 0, 4.1, 0.4);
      dej(N, postavModel(gl, { delka: 3.4 }), -6.4, 0, -4.4, Math.PI / 2);
    });
    zkus('vuz', (gl) => dej(N, postavModel(gl, { sirka: 3.2 }), 5.5, 0, 8.5, 0.5));
    zkus('pluh', (gl) => { dej(svet, postavModel(gl, { delka: 2.2 }), 25.5, 0, 6, 1.4); dej(svet, postavModel(gl, { delka: 2.2 }), 31, 0, -12, -0.3); });
    // palisáda z opravdových kůlů
    zkus('kmeny', (gl) => {
      const d = dilyModelu(postavModel(gl, { vyska: 3.7, stin: true }));
      const mm = kul.map(([x, zz, s]) => new THREE.Matrix4().compose(new THREE.Vector3(x, 0, zz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * 6.3), new THREE.Vector3(1.1, s, 1.1)));
      instancuj(palisada, d, mm);
      kuly.visible = false; spice.visible = false;
      const mv = kulyV.map(([x, zz, s2]) => new THREE.Matrix4().compose(new THREE.Vector3(x, 24 + 1.5, zz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * 6.3), new THREE.Vector3(1.1, s2, 1.1)));
      instancuj(V, d, mv);
      kulyVal.visible = false; spiceVal.visible = false;
    });
    // opuštěná chalupa u Březových Hor (lidé nechali pole a šli kopat)
    zkus('chalupa', (gl) => dej(BH, postavModel(gl, { sirka: 6.5 }), -34, 0, 22, 0.6));
    // knížecí trůn a louče v síni
    zkus('trun', (gl) => { skryjTvary(trun); dej(trun, postavModel(gl, { vyska: 2.3, otoc: -Math.PI / 2 }), 0, 0, -0.1, 0); });
    zkus('louc', (gl) => {
      const L = postavModel(gl, { vyska: 1.1, stin: false });
      for (const x of [-5.2, -1.8, 1.8, 5.2]) dej(sin, x === -5.2 ? L : L.clone(), x, 2.1, -3.95, 0);
    });
    // truhla havířů: víko z modelu se otevírá zvlášť
    zkus('truhla', (gl) => {
      const o = postavModel(gl, { sirka: 1.1 }); // zámek k hráči (+z), pant vzadu
      const b = obalModelu(o), rez = b.min.y + (b.max.y - b.min.y) * 0.6;
      const { spodek, vrch } = rozrizni(o, rez);
      skryjTvary(truhla, [vicko, poklad]); skryjTvary(vicko);
      truhla.add(spodek);
      vicko.position.set(0, rez, b.min.z); vrch.position.set(0, -rez, -b.min.z); vicko.add(vrch);
      poklad.position.y = rez - 0.68;
    });
    // stromy: blízké z modelů, vzdálené dál z tvarů
    const stromy = (k, vybrat, vyska, o) => zkus(k, (gl) => {
      const kusy = [];
      pozice.forEach((p, i) => {
        if (!vybrat(p, i)) return;
        const skryt = [[...p.koruna]];
        if (p.kmen) skryt.push([...p.kmen]);
        kusy.push({ m: p.m, skryt });
      });
      const f = blizkeModely(svet, kusy, dilyModelu(postavModel(gl, { vyska, ...o.model })), o);
      S.animace.push((dt, cas, kam) => f(dt, kam));
    });
    stromy('smrk', (p) => p.smrk, 9, { max: 60, dosah: 75 });
    const uHor = (p) => Math.hypot(p.x - B.x, p.z - B.z) < 140;
    stromy('brizy', (p, i) => !p.smrk && uHor(p) && i % 2, 8, { max: 30, dosah: 70, model: { uzly: ['birch-1_bark_0', 'birch-1_leaves_0'] } });
    if (M.brizy) stromy('brizy', (p, i) => !p.smrk && uHor(p) && !(i % 2), 8, { max: 30, dosah: 70, model: { uzly: ['birch-3_bark_0', 'birch-3_leaves_0'] } });
    stromy('duby', (p) => !p.smrk && !uHor(p) && p.g === LESY.length, 7.5, { max: 20, dosah: 70, model: {} });
    return hotovo;
  };
  return S;
}
