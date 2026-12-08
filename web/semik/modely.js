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

// ---------- postava s kostrou bez vhodných animací: pózy skládané přímo z kostí ----------
// Model musí mít kostru se jmény kostí v Unreal stylu (pelvis, spine_0N, thigh_l, calf_l, upperarm_l, lowerarm_l, neck_01, head…).
// Pózu popisují stejná čísla jako u postavy z tvarů (pozaCloveka v postavy.js): nohy dopředu, ruce dopředu/do stran, hlava, předklon, dřep.
// Každá kost dostane natočení v osách těla (dopředu, vlevo, nahoru), skládá se od pánve k dlaním, takže dítě kosti jede s rodičem.
export function oblecKostrou(g, gltf, o) {
  const u = g.userData;
  const obal = postavModel(gltf, { vyska: o.vyska, otoc: o.otoc || 0 });
  g.children[0].visible = false;
  g.add(obal);
  const model = obal.userData.model;
  let kostra = null; model.traverse((m) => { if (m.isSkinnedMesh && !kostra) kostra = m.skeleton; });
  // pleť a vlasy mají v modelu průhlednost BLEND: oči a zuby pak prosvítají obličejem. Ořez průhlednosti (MASK) kreslí správně.
  model.traverse((m) => { if (m.isMesh && m.material.transparent) { m.material.transparent = false; m.material.alphaTest = 0.12; m.material.depthWrite = true; m.material.needsUpdate = true; } });
  // o.barvy: { 'Tunic': 0x555560 } – přebarví (vynásobí) látku, jejíž materiál se tak jmenuje; kopie, ať ostatní postavy zůstanou
  for (const [jm, barva] of Object.entries(o.barvy || {})) model.traverse((m) => { if (m.isMesh && m.material.name.includes(jm)) { m.material = m.material.clone(); m.material.color.setHex(barva); } });
  // kostra v klidu (T-póza) vymezuje kouli dost velkou i pro ruce; nemusí se tedy kreslit postavy mimo zorné pole
  model.traverse((m) => { if (m.isSkinnedMesh) { m.geometry.computeBoundingSphere(); m.geometry.boundingSphere = m.geometry.boundingSphere.clone(); m.geometry.boundingSphere.radius *= 1.3; m.frustumCulled = true; } });
  const najdi = (jm) => kostra.bones.find((b) => b.name.toLowerCase().replace(/_\d+$/, '') === jm);
  const K = {};
  for (const jm of ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head', 'upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'hand_l', 'hand_r', 'thigh_l', 'thigh_r', 'calf_l', 'calf_r', 'foot_l', 'foot_r']) {
    const b = najdi(jm); if (!b) throw new Error('chybí kost ' + jm); K[jm] = b;
  }
  g.updateMatrixWorld(true);
  const rootInv = new THREE.Quaternion(), mInv = new THREE.Matrix4().copy(model.matrixWorld).invert();
  model.getWorldQuaternion(rootInv).invert();
  const bindRoot = new Map(), bindLocal = new Map(), poz = (b) => new THREE.Vector3().setFromMatrixPosition(b.matrixWorld).applyMatrix4(mInv);
  for (const b of kostra.bones) { const q = new THREE.Quaternion(); b.getWorldQuaternion(q); bindRoot.set(b, rootInv.clone().multiply(q)); bindLocal.set(b, b.quaternion.clone()); }
  // osy těla v souřadnicích modelu
  const nahoru = poz(K.head).sub(poz(K.pelvis)).normalize();
  const vlevo = poz(K.thigh_l).sub(poz(K.thigh_r)); vlevo.addScaledVector(nahoru, -vlevo.dot(nahoru)).normalize();
  const vpred = new THREE.Vector3().crossVectors(vlevo, nahoru).normalize(); // thigh_l je levá noha postavy
  const dolu = nahoru.clone().negate();
  const osa = (a, b) => new THREE.Vector3().crossVectors(a, b).normalize(); // otočení o +úhel posune a směrem k b
  const O = {
    predklon: osa(nahoru, vpred), noha: osa(dolu, vpred), koleno: osa(dolu, vpred.clone().negate()),
    venL: osa(dolu, vlevo), venP: osa(dolu, vlevo.clone().negate()), nahoru, vpred,
  };
  // ruce z T/A pózy dolů podél těla
  const kRukam = {};
  for (const s of ['l', 'r']) {
    const smer = poz(K['lowerarm_' + s]).sub(poz(K['upperarm_' + s])).normalize();
    const cil = dolu.clone().addScaledVector(s === 'l' ? vlevo : vlevo.clone().negate(), 0.1).normalize();
    kRukam[s] = new THREE.Quaternion().setFromUnitVectors(smer, cil);
  }
  // pořadí od pánve dolů; rodič = nejbližší předek v seznamu
  const retez = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head', 'upperarm_l', 'lowerarm_l', 'hand_l', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_l', 'calf_l', 'foot_l', 'thigh_r', 'calf_r', 'foot_r'].map((k) => K[k]);
  const predek = new Map();
  for (const b of retez) { let p = b.parent; while (p && !retez.includes(p)) p = p.parent; predek.set(b, p && retez.includes(p) ? p : null); }
  const kycel = poz(K.thigh_l).applyMatrix4(model.matrixWorld).applyMatrix4(new THREE.Matrix4().copy(g.matrixWorld).invert()).y;
  Object.assign(u, { model: obal, kostra: { K, O, kRukam, retez, predek, bindRoot, bindLocal, kycel, p: null } });
  pozujKostru(g, null, 0);
  // nástroj (motyka, kumpač, lampa…) a pokrývka hlavy z postavy z tvarů se přestěhují na kosti ruky a hlavy:
  // držák má otočení celé postavy, když ruce visí podél těla, takže nástroje sedí stejně jako dřív
  g.updateMatrixWorld(true);
  const drzak = (kost, posun) => {
    const d = new THREE.Group(), qg = new THREE.Quaternion(), qk = new THREE.Quaternion(), sk = new THREE.Vector3(), pk = new THREE.Vector3();
    g.getWorldQuaternion(qg); kost.matrixWorld.decompose(pk, qk, sk);
    d.quaternion.copy(qk.invert().multiply(qg)); d.scale.set(1 / sk.x, 1 / sk.y, 1 / sk.z);
    d.position.copy(posun || new THREE.Vector3()).applyQuaternion(d.quaternion).multiply(d.scale);
    kost.add(d); return d;
  };
  if (u.nastroj) {
    const r = drzak(K.hand_r, new THREE.Vector3(0, -0.06, 0)); u.ruka = r;
    u.nastroj.position.set(0, 0, 0); r.add(u.nastroj);
  }
  if (o.cepice && u.cepice?.length) {
    const h = drzak(K.head, new THREE.Vector3(...(o.cepice.posun || [0, -0.06, 0.01])));
    h.scale.multiplyScalar(o.cepice.mira || 0.85);
    for (const c of u.cepice) h.add(c);
  }
}

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const rotq = (osa, uhel) => new THREE.Quaternion().setFromAxisAngle(osa, uhel);
export function pozujKostru(g, cil, dt) {
  const u = g.userData, k = u.kostra;
  const nula = { nL: 0, nP: 0, rL: 0, rP: 0, rLz: 0, rPz: 0, hx: 0, hy: 0, hz: 0, ty: 0.9, tx: 0, roz: 0, kL: 0.05, kP: 0.05, lL: 0.15, lP: 0.15, bok: 0, dech: 0, zapL: 0, zapP: 0 };
  cil = { ...nula, ...(cil || {}) };
  if (!k.p || !dt) k.p = { ...cil };
  const a = Math.min(1, dt * 7);
  for (const kl in cil) k.p[kl] += (cil[kl] - k.p[kl]) * a;
  const p = k.p, { K, O } = k;
  const own = new Map();
  // bok = přenesení váhy (pánev se nakloní, páteř vyrovná), dech = nádech hrudníku
  own.set(K.pelvis, rotq(O.vpred, p.bok));
  own.set(K.spine_01, rotq(O.predklon, p.tx * 0.5).multiply(rotq(O.vpred, -p.bok * 0.6)));
  own.set(K.spine_02, rotq(O.predklon, p.tx * 0.5 - p.dech * 0.03).multiply(rotq(O.vpred, -p.bok * 0.4)));
  own.set(K.spine_03, rotq(O.predklon, -p.dech * 0.03));
  own.set(K.neck_01, rotq(O.predklon, p.hx * 0.4).multiply(rotq(O.nahoru, p.hy * 0.4)));
  own.set(K.head, rotq(O.nahoru, p.hy * 0.6).multiply(rotq(O.predklon, p.hx * 0.6)).multiply(rotq(O.vpred, p.hz)));

  own.set(K.upperarm_l, rotq(O.noha, -p.rL).multiply(rotq(O.venL, -p.rLz)).multiply(k.kRukam.l));
  own.set(K.upperarm_r, rotq(O.noha, -p.rP).multiply(rotq(O.venP, p.rPz)).multiply(k.kRukam.r));
  // loket a zápěstí se ohýbají v rámci paže spuštěné podél těla (v klidové T-póze míří předloktí do strany)
  const vPazi = (s, q) => k.kRukam[s].clone().invert().multiply(q).multiply(k.kRukam[s]);
  own.set(K.lowerarm_l, vPazi('l', rotq(O.noha, p.lL))); own.set(K.lowerarm_r, vPazi('r', rotq(O.noha, p.lP)));
  own.set(K.hand_l, vPazi('l', rotq(O.noha, p.zapL))); own.set(K.hand_r, vPazi('r', rotq(O.noha, p.zapP)));
  own.set(K.thigh_l, rotq(O.noha, -p.nL).multiply(rotq(O.venL, p.roz))); own.set(K.thigh_r, rotq(O.noha, -p.nP).multiply(rotq(O.venP, p.roz)));
  own.set(K.calf_l, rotq(O.koleno, p.kL)); own.set(K.calf_r, rotq(O.koleno, p.kP));
  own.set(K.foot_l, rotq(O.noha, -p.kL * 0.5)); own.set(K.foot_r, rotq(O.noha, -p.kP * 0.5));
  const C = new Map(), koren = (b) => { const pr = k.predek.get(b); return pr ? C.get(pr) : new THREE.Quaternion(); };
  for (const b of k.retez) {
    const c = koren(b).clone().multiply(own.get(b) || _q.identity());
    C.set(b, c);
    // lokální = (kořen rodiče)^-1 · kořen kosti; rodič kosti nemusí být v řetězu (klíční kost), ten jede s nejbližším předkem
    const pr = k.predek.get(b), rodic = b.parent;
    const rodicRoot = _q2.copy(pr ? C.get(pr) : new THREE.Quaternion()).multiply(k.bindRoot.get(rodic) || new THREE.Quaternion());
    b.quaternion.copy(rodicRoot.invert().multiply(c.clone().multiply(k.bindRoot.get(b))));
  }
  const sedi = u.rezim === 'sedi' || u.rezim === 'trun';
  u.model.position.y = (p.ty - 0.9) + (sedi ? 0.9 - k.kycel : 0);
}
