// Realistický Šemík: model „Horse“ od henrysteve973 (Sketchfab, CC BY 4.0, https://sketchfab.com/3d-models/horse-a6f860e43e364619bccb174a1ac7d0c9),
// srst přebarvená na bílou, zkomprimovaný (meshopt). Model je rozdělený na části kun/kun.NNN.bin (kvůli limitu 1 MiB na ConfigMapu),
// tady se stáhnou, slepí a vloží do skupiny koně místo koně z tvarů. Když se nenačte, zůstane kůň z tvarů.
// Režimy (userData.rezim) jsou stejné jako u koně z tvarů a mapují se na animace modelu.
import * as THREE from '../three.module.min.js';
import { GLTFLoader } from './GLTFLoader.js';
import { MeshoptDecoder } from './meshopt_decoder.module.js';
import { SEDLO } from './postavy.js';

let slib = null;
export function nactiKone(prubeh) {
  if (!slib) {
    slib = (async () => {
      const r = await fetch('kun/seznam.json'); if (!r.ok) throw new Error('kun ' + r.status);
      const s = await r.json();
      let hotovo = 0;
      const casti = await Promise.all(s.casti.map(async (n) => {
        const b = await (await fetch(`kun/${n}`)).arrayBuffer();
        hotovo += b.byteLength; prubeh?.(hotovo / s.velikost); return b;
      }));
      const vse = new Uint8Array(s.velikost); let o = 0;
      for (const c of casti) { vse.set(new Uint8Array(c), o); o += c.byteLength; }
      const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder);
      return await new Promise((ok, chyba) => ld.parse(vse.buffer, '', ok, chyba));
    })();
    slib.catch((e) => console.warn('Realistický kůň se nenačetl, zůstává kůň z tvarů.', e));
  }
  return slib;
}

// Animace: režim → [klip, smyčka?, rychlost, zastavit na zlomku délky]
const KLIPY = {
  stoj: ['1 Ilde', true, 1], kyvne: ['2 Ilde', true, 1.3], krok: ['Walk', true, 1], klus: ['Gallop', true, 0.75], cval: ['Gallop', true, 1],
  skok: ['Jump_Run', false, 1], dopad: ['Jump_Land', false, 1], plave: ['Swim', true, 0.8], lezi: ['Fallen', false, 1], umira: ['Fallen', false, 0.7],
  poklona: ['6 Eat', false, 0.9, 0.3], zere: ['6 Eat', true, 1], vzpina: ['Buck_3', true, 1], tlapa: ['5 Attack_2', true, 1],
};
export const HRBET_POD_SEDLEM = 0.42, POSUN_Z = 0.3; // doladěno podle sedícího Horymíra
const UDERY = { krok: 4, klus: 4, cval: 4 }; // zvuk kopyt: úderů na jednu smyčku

// Vloží model do skupiny koně g (vytvořené kun()), schová tvary. Velikost se srovná tak, aby sedlo sedělo tam, kde SEDLO.
export function oblecKone(g, gltf) {
  const u = g.userData;
  const m = gltf.scene;
  m.rotation.y = Math.PI; // model kouká na +z, hra na −z
  m.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      if (o.material.map) o.material.map.anisotropy = 4;
      if (/Hair/i.test(o.material.name)) o.material.color.setRGB(1.3, 1.27, 1.2);
      if (/^Horse$/i.test(o.material.name)) o.material.color.setRGB(1.18, 1.16, 1.12); // svět hry nemá odrazy oblohy, bílá by šedla
    }
  });
  // kořenová kost nesmí kůň posouvat (pohyb řídí hra) – z jejích posunů necháme jen výšku
  for (const c of gltf.animations) {
    for (const t of c.tracks) {
      if (!/BN_Root.*\.position$/.test(t.name)) continue;
      const v = t.values, x0 = v[0], z0 = v[2];
      for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; }
    }
  }
  const obal = new THREE.Group(); obal.add(m); g.add(obal);
  const mixer = new THREE.AnimationMixer(m);
  const akce = {}; for (const c of gltf.animations) akce[c.name] = mixer.clipAction(c);
  // velikost v klidové póze podle kostí: sedlo (hřbet) na výšku SEDLO.y
  akce['1 Ilde'].play(); mixer.update(0); obal.updateMatrixWorld(true);
  const box = new THREE.Box3();
  m.traverse((o) => { if (o.isSkinnedMesh) { o.computeBoundingBox(); box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld).applyMatrix4(new THREE.Matrix4().copy(g.matrixWorld).invert())); } });
  const kost = (re) => { let k = null; m.traverse((o) => { if (!k && o.isBone && re.test(o.name)) k = o; }); return k; };
  const hrbet = kost(/BN_Spine_02/), hlava = kost(/BN_Head_00/);
  const ph = new THREE.Vector3(); hrbet.getWorldPosition(ph); g.worldToLocal(ph);
  // kost hřbetu je uvnitř těla, sedlo je nad ní – srovnáme ji pod místo jezdce (SEDLO) a doprostřed pod něj
  const f = (SEDLO.y - HRBET_POD_SEDLEM) / (ph.y - box.min.y);
  m.scale.multiplyScalar(f);
  obal.position.set(-ph.x * f, -box.min.y * f, -ph.z * f + SEDLO.z + POSUN_Z);
  akce['1 Ilde'].stop();
  // schovat koně z tvarů (kromě stínu na zemi)
  for (const k of ['telo']) if (u[k]) u[k].visible = false;
  u.model = { mixer, akce, aktivni: null, rezim: null, smycka: 0 };
  u.hlava = hlava || u.hlava;
  u.huba = kost(/BN_UP_Lip_030/) || null; // horní pysk: sem letí jablko
  u.hrbet = hrbet;
  u.telo3d = null; m.traverse((o) => { if (o.isSkinnedMesh && (!u.telo3d || o.geometry.attributes.position.count > u.telo3d.geometry.attributes.position.count)) u.telo3d = o; });
}

export function animujModel(g, dt) {
  const u = g.userData, md = u.model;
  const [nazev, smycka, rychlost, stop] = KLIPY[u.rezim] || KLIPY.stoj;
  if (md.rezim !== u.rezim) {
    const nova = md.akce[nazev] || md.akce['1 Ilde'];
    if (nova !== md.aktivni) {
      nova.reset(); nova.setLoop(smycka ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); nova.clampWhenFinished = !smycka;
      nova.timeScale = rychlost; nova.paused = false; nova.play();
      if (md.aktivni) md.aktivni.crossFadeTo(nova, u.rezim === 'skok' || u.rezim === 'dopad' ? 0.15 : 0.35, false);
      md.aktivni = nova;
    } else nova.timeScale = rychlost;
    md.rezim = u.rezim; md.smycka = 0;
  }
  md.mixer.update(dt);
  if (stop && md.aktivni && !md.aktivni.paused && md.aktivni.time >= stop * md.aktivni.getClip().duration) md.aktivni.paused = true; // poklona: zůstat skloněný
  const n = UDERY[u.rezim];
  if (n && md.aktivni) {
    const d = md.aktivni.getClip().duration, uder = Math.floor((md.aktivni.time / d) * n);
    if (uder !== md.smycka) { md.smycka = uder; u.uder = true; }
  }
}
