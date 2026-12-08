// Další 3D modely ze Sketchfabu (všechny CC BY 4.0, autoři v index.html a nastroje/semik-modely/modely.mjs):
// předměty z příběhu, stromy, kníže a stráž. Každý model je rozdělený na části modely/<klic>.NNN.bin (kvůli limitu
// 1 MiB na ConfigMapu). Tady se stáhnou, slepí, rozbalí a srovnají na skutečnou velikost v metrech.
// Když se model nenačte, ve hře zůstane původní věc z tvarů.
import * as THREE from '../three.module.min.js';
import { GLTFLoader } from './GLTFLoader.js';
import { MeshoptDecoder } from './meshopt_decoder.module.js';
import { clone as kopieKostry } from './SkeletonUtils.js';

let seznamSlib = null;
const nactene = {};
const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder);

function seznam() {
  seznamSlib ??= fetch('modely/seznam.json').then((r) => { if (!r.ok) throw new Error('modely ' + r.status); return r.json(); });
  return seznamSlib;
}

export function nactiModel(klic, prubeh) {
  nactene[klic] ??= (async () => {
    const s = (await seznam())[klic]; if (!s) throw new Error('model ' + klic + ' není v seznamu');
    const casti = await Promise.all(s.casti.map(async (n) => { const b = await (await fetch('modely/' + n)).arrayBuffer(); prubeh?.(b.byteLength); return b; }));
    const vse = new Uint8Array(s.velikost); let o = 0;
    for (const c of casti) { vse.set(new Uint8Array(c), o); o += c.byteLength; }
    return await new Promise((ok, chyba) => ld.parse(vse.buffer, '', ok, chyba));
  })();
  return nactene[klic];
}

// Načte všechny modely najednou; vrátí { klic: gltf } jen s těmi, které se povedly.
export async function nactiModely(klice, prubeh) {
  const s = await seznam();
  const celkem = klice.reduce((a, k) => a + (s[k]?.velikost || 0), 0); let hotovo = 0;
  const vysl = {};
  await Promise.all(klice.map(async (k) => {
    try { vysl[k] = await nactiModel(k, (b) => { hotovo += b; prubeh?.(hotovo / celkem); }); }
    catch (e) { console.warn('Model se nenačetl, zůstává věc z tvarů:', k, e); }
  }));
  return vysl;
}

// Skutečný obal modelu ve světových souřadnicích (u modelů s kostrou podle aktuální pózy).
export function obalModelu(o) {
  o.updateMatrixWorld(true);
  const b = new THREE.Box3(), bb = new THREE.Box3();
  o.traverse((m) => {
    if (!m.isMesh || !m.visible) return;
    if (m.isSkinnedMesh) { m.computeBoundingBox(); bb.copy(m.boundingBox).applyMatrix4(m.matrixWorld); }
    else { m.geometry.boundingBox || m.geometry.computeBoundingBox(); bb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); }
    b.union(bb);
  });
  return b;
}

// Kopie modelu srovnaná do skupiny: spodek na y = 0, střed v x/z = 0, velikost podle o.vyska / o.sirka / o.delka (m).
// o.uzly = vzít jen tyto pojmenované uzly modelu; o.otoc = otočení kolem y (rad) ještě před měřením.
export function postavModel(gltf, o = {}) {
  let m;
  if (o.uzly) {
    gltf.scene.updateMatrixWorld(true);
    m = new THREE.Group();
    for (const n of o.uzly) {
      const u = gltf.scene.getObjectByName(n); if (!u) throw new Error('uzel ' + n);
      const k = u.clone(true); k.matrix.copy(u.matrixWorld); k.matrix.decompose(k.position, k.quaternion, k.scale); m.add(k);
    }
  } else {
    const kostra = !!gltf.animations?.length || hasSkin(gltf.scene);
    m = kostra ? kopieKostry(gltf.scene) : gltf.scene.clone(true);
  }
  const vnitrni = new THREE.Group(); vnitrni.add(m); vnitrni.rotation.y = o.otoc || 0;
  const obal = new THREE.Group(); obal.add(vnitrni);
  if (o.poza) o.poza(m);
  const b = obalModelu(obal), v = b.getSize(new THREE.Vector3());
  const f = o.vyska ? o.vyska / v.y : o.sirka ? o.sirka / v.x : o.delka ? o.delka / v.z : o.max ? o.max / Math.max(v.x, v.y, v.z) : 1;
  vnitrni.scale.setScalar(f);
  const c = b.getCenter(new THREE.Vector3());
  vnitrni.position.set(-c.x * f, -b.min.y * f, -c.z * f);
  m.traverse((x) => { if (x.isMesh) { x.castShadow = o.stin !== false; x.receiveShadow = true; if (x.isSkinnedMesh) x.frustumCulled = false; } });
  obal.userData.model = m;
  return obal;
}
function hasSkin(o) { let s = false; o.traverse((x) => { if (x.isSkinnedMesh) s = true; }); return s; }

// Rozloží srovnaný model (z postavModel) na díly pro InstancedMesh: geometrie s „upečenou“ polohou + materiál.
export function dilyModelu(obal) {
  obal.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(obal.matrixWorld).invert(), d = [];
  obal.traverse((m) => {
    if (!m.isMesh) return;
    const g = m.geometry.clone();
    for (const k of ['position', 'normal', 'tangent']) { const a = g.attributes[k]; if (a && (a.normalized || a.isInterleavedBufferAttribute || !(a.array instanceof Float32Array))) g.setAttribute(k, rozbal(a)); }
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    d.push({ geo: g, mat: m.material });
  });
  return d;
}

// Stromy: blízké kusy se kreslí jako model (InstancedMesh), vzdálené zůstanou z jednoduchých tvarů.
// kusy: [{ m: Matrix4 pro model, skryt: [[InstancedMesh, index], …] }] – co se u blízkého kusu schová. dily: z dilyModelu.
export function blizkeModely(rodic, kusy, dily, o = {}) {
  const max = o.max || 60, dosah2 = (o.dosah || 70) ** 2;
  const im = dily.map(({ geo, mat }) => { const x = new THREE.InstancedMesh(geo, mat, max); x.count = 0; x.castShadow = o.stin ?? true; x.receiveShadow = true; x.frustumCulled = false; rodic.add(x); return x; });
  for (const k of kusy) for (const s of k.skryt) { const mm = new THREE.Matrix4(); s[0].getMatrixAt(s[1], mm); s[2] = mm; }
  const p = new THREE.Vector3(), nula = new THREE.Matrix4().makeScale(0, 0, 0), blizko = new Set(), zmenene = new Set();
  let cekej = 0;
  return (dt, kamera) => {
    if (!kamera || (cekej -= dt) > 0) return;
    cekej = 0.4;
    const vzd = [];
    kusy.forEach((k, i) => { p.setFromMatrixPosition(k.m); const d = p.distanceToSquared(kamera); if (d < dosah2) vzd.push([d, i]); });
    vzd.sort((a, b) => a[0] - b[0]); vzd.length = Math.min(vzd.length, max);
    const nove = new Set(vzd.map((x) => x[1]));
    if (nove.size === blizko.size && [...nove].every((i) => blizko.has(i))) return;
    zmenene.clear();
    for (const i of blizko) if (!nove.has(i)) for (const [z, j, mm] of kusy[i].skryt) { z.setMatrixAt(j, mm); zmenene.add(z); }
    for (const i of nove) if (!blizko.has(i)) for (const [z, j] of kusy[i].skryt) { z.setMatrixAt(j, nula); zmenene.add(z); }
    for (const z of zmenene) z.instanceMatrix.needsUpdate = true;
    let n = 0;
    for (const i of nove) { for (const x of im) x.setMatrixAt(n, kusy[i].m); n++; }
    for (const x of im) { x.count = n; x.instanceMatrix.needsUpdate = true; }
    blizko.clear(); for (const i of nove) blizko.add(i);
  };
}

// Statický model rozmístěný na mnoha místech (kůly palisády): jeden InstancedMesh na díl.
export function instancuj(rodic, dily, matice, o = {}) {
  return dily.map(({ geo, mat }) => {
    const x = new THREE.InstancedMesh(geo, mat, matice.length);
    matice.forEach((m, i) => x.setMatrixAt(i, m));
    x.castShadow = o.stin ?? true; x.receiveShadow = true; rodic.add(x); return x;
  });
}

// Rozřízne srovnaný statický model vodorovně ve výšce y (m): vrátí { spodek, vrch } jako skupiny ve stejných souřadnicích
// (víko truhly se pak dá otevřít zvlášť). Trojúhelník patří nahoru, když je jeho těžiště nad řezem.
export function rozrizni(obal, y) {
  obal.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(obal.matrixWorld).invert();
  const spodek = new THREE.Group(), vrch = new THREE.Group();
  obal.traverse((m) => {
    if (!m.isMesh) return;
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    for (const k of Object.keys(g.attributes)) { const a = g.attributes[k]; if (a.isInterleavedBufferAttribute || a.normalized || !(a.array instanceof Float32Array)) g.setAttribute(k, rozbal(a)); }
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    const pos = g.attributes.position, n = pos.count / 3, dolu = [], nahoru = [];
    for (let t = 0; t < n; t++) ((pos.getY(3 * t) + pos.getY(3 * t + 1) + pos.getY(3 * t + 2)) / 3 > y ? nahoru : dolu).push(t);
    for (const [seznamT, cil] of [[dolu, spodek], [nahoru, vrch]]) {
      if (!seznamT.length) continue;
      const ng = new THREE.BufferGeometry();
      for (const k of Object.keys(g.attributes)) {
        const a = g.attributes[k], vel = a.itemSize, d = new a.array.constructor(seznamT.length * 3 * vel);
        seznamT.forEach((t, i) => d.set(a.array.subarray(t * 3 * vel, (t + 1) * 3 * vel), i * 3 * vel));
        ng.setAttribute(k, new THREE.BufferAttribute(d, vel));
      }
      const x = new THREE.Mesh(ng, m.material); x.castShadow = x.receiveShadow = true; cil.add(x);
    }
  });
  return { spodek, vrch };
}
function rozbal(a) {
  const d = new Float32Array(a.count * a.itemSize);
  const f = ['getX', 'getY', 'getZ', 'getW'];
  for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) d[i * a.itemSize + j] = a[f[j]](i);
  return new THREE.BufferAttribute(d, a.itemSize);
}

// Postava z modelu místo člověka z tvarů (kníže, stráž). Skupina g zůstává (pohyb, otáčení, stín), schová se jen tělo z tvarů.
// o.klipy: režim → [jméno klipu, rychlost]; režim, který chybí, použije o.klipy.stoj. o.dopredu: posun modelu dopředu v režimu (m).
export function oblecCloveka(g, gltf, o) {
  const u = g.userData;
  const obal = postavModel(gltf, { vyska: o.vyska, otoc: o.otoc || 0 });
  g.children[0].visible = false; // tělo z tvarů (stín zůstává)
  g.add(obal);
  const mixer = new THREE.AnimationMixer(obal.userData.model);
  const akce = {};
  for (const [rezim, [klip, rychlost = 1]] of Object.entries(o.klipy)) {
    const c = gltf.animations.find((a) => a.name === klip); if (!c) continue;
    akce[rezim] = mixer.clipAction(c); akce[rezim].timeScale = rychlost;
  }
  Object.assign(u, { model: obal, mixer, akce, aktivni: null, dopredu: o.dopredu || {} });
  animujModelCloveka(g, 0);
  mixer.setTime(Math.random() * 5); // ať se stráže nehýbou stejně
}

export function animujModelCloveka(g, dt) {
  const u = g.userData, a = u.akce[u.rezim] || u.akce.stoj;
  if (a && a !== u.aktivni) {
    a.reset().play();
    if (u.aktivni) u.aktivni.crossFadeTo(a, dt ? 0.3 : 0, false);
    u.aktivni = a;
  }
  u.model.position.z = -(u.dopredu[u.rezim] || 0);
  u.mixer.update(dt);
}
