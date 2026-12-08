// Postavy z jednoduchých tvarů (žádné modely ani obrázky): lidé a kůň Šemík. Všechny postavy jsou vymyšlené,
// nikoho skutečného nepředstavují. Každá postava kouká do −Z (jako kamera), kořen skupiny je u země.
import * as THREE from '../three.module.min.js';
import { animujModel } from './kun3d.js';
import { animujModelCloveka, pozujKostru } from './modely.js';

// kde je hráčova hlava (main.js ji každý snímek nastaví): postavy se za ní otáčejí
export const KAMERA = { p: new THREE.Vector3(), platna: false };

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...o });
const cache = {};
function m(color, o) { const k = color + JSON.stringify(o || {}); return cache[k] || (cache[k] = mat(color, o)); }
function mesh(geo, color, o) { const x = new THREE.Mesh(geo, m(color, o)); return x; }

// Kulatý stín pod postavou (místo drahých stínů, ať Quest stíhá).
const stinTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
export function stin(r = 0.5, d = r) {
  const s = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, d * 2), new THREE.MeshBasicMaterial({ map: stinTex, transparent: true, depthWrite: false }));
  s.rotation.x = -Math.PI / 2; s.position.y = 0.02; s.renderOrder = 1;
  return s;
}

// ---------- člověk ----------
// o: { kosile, kalhoty, plast, kuze, vlasy, vousy, cepice: 'kapuce'|'koruna'|'helma'|'satek'|'klobouk', nastroj, vyska, pas }
export function clovek(o = {}) {
  const v = o.vyska || 1;
  const g = new THREE.Group(); g.name = o.jmeno || 'clovek';
  const t = new THREE.Group(); t.scale.setScalar(v); g.add(t);
  const kuze = o.kuze ?? 0xf0c8a0, kos = o.kosile ?? 0x8a6a3a, kal = o.kalhoty ?? 0x5b4632;
  const boty = 0x3a2a1a;
  // nohy
  const nohy = [];
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(0.1 * s, 0.9, 0);
    const n = mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.82, 7), kal); n.position.y = -0.41; p.add(n);
    const b = mesh(new THREE.BoxGeometry(0.13, 0.09, 0.24), boty); b.position.set(0, -0.84, -0.04); p.add(b);
    t.add(p); nohy.push(p);
  }
  // trup (tunika se rozšiřuje dolů)
  const trup = new THREE.Group(); trup.position.y = 0.9; t.add(trup);
  const tunika = mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.68, 8), kos); tunika.position.y = 0.3; tunika.scale.z = 0.7; trup.add(tunika);
  const sukne = mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.22, 8, 1, true), kos); sukne.position.y = -0.08; sukne.scale.z = 0.75; trup.add(sukne);
  const pas = mesh(new THREE.CylinderGeometry(0.235, 0.24, 0.06, 8), o.pas ?? 0x3d2614); pas.position.y = 0.06; pas.scale.z = 0.72; trup.add(pas);
  // ruce
  const ruce = [];
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(0.25 * s, 0.6, 0);
    const r = mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.6, 6), kos); r.position.y = -0.3; p.add(r);
    const d = mesh(new THREE.SphereGeometry(0.055, 6, 5), kuze); d.position.y = -0.62; p.add(d);
    p.rotation.z = 0.08 * s;
    trup.add(p); ruce.push(p);
  }
  // hlava
  const hlava = new THREE.Group(); hlava.position.y = 0.76; trup.add(hlava);
  const krk = mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 6), kuze); krk.position.y = -0.04; hlava.add(krk);
  const leb = mesh(new THREE.SphereGeometry(0.15, 10, 8), kuze); leb.position.y = 0.12; leb.scale.set(0.95, 1.08, 1); hlava.add(leb);
  const nos = mesh(new THREE.ConeGeometry(0.025, 0.06, 4), kuze); nos.rotation.x = -Math.PI / 2; nos.position.set(0, 0.1, -0.155); hlava.add(nos);
  for (const s of [-1, 1]) {
    const oko = mesh(new THREE.SphereGeometry(0.018, 6, 4), 0x1a1a1a, { roughness: 0.3 }); oko.position.set(0.055 * s, 0.15, -0.135); hlava.add(oko);
    const obo = mesh(new THREE.BoxGeometry(0.055, 0.012, 0.01), o.vlasy ?? 0x5a3a1a); obo.position.set(0.055 * s, 0.19, -0.145); obo.rotation.z = -0.15 * s; hlava.add(obo);
  }
  const usta = mesh(new THREE.BoxGeometry(0.06, 0.012, 0.01), 0x8a3a2a); usta.position.set(0, 0.045, -0.145); hlava.add(usta);
  if (o.vlasy !== null) {
    const vl = mesh(new THREE.SphereGeometry(0.16, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), o.vlasy ?? 0x5a3a1a); vl.position.set(0, 0.14, 0.012); hlava.add(vl);
    const vz = mesh(new THREE.BoxGeometry(0.28, 0.16, 0.06), o.vlasy ?? 0x5a3a1a); vz.position.set(0, 0.1, 0.12); hlava.add(vz);
  }
  if (o.vousy) {
    const vo = mesh(new THREE.ConeGeometry(0.12, o.vousy === 'dlouhe' ? 0.3 : 0.18, 7), o.vousyBarva ?? o.vlasy ?? 0x5a3a1a);
    vo.rotation.x = Math.PI; vo.position.set(0, o.vousy === 'dlouhe' ? -0.05 : 0.0, -0.08); vo.scale.z = 0.6; hlava.add(vo);
    const kn = mesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), o.vousyBarva ?? o.vlasy ?? 0x5a3a1a); kn.position.set(0, 0.07, -0.15); hlava.add(kn);
  }
  // pokrývka hlavy (pro postavu z modelu se pak přestěhuje na její hlavu)
  const c = o.cepice, predCepici = hlava.children.length;
  if (c === 'kapuce') {
    // kápě: kulatá kukla otevřená vpředu, vzadu cípek, na ramenou límec (bílé kápě havířů)
    const kb = o.kapuceBarva ?? 0xeeeeee, ds = { side: THREE.DoubleSide };
    const k = mesh(new THREE.SphereGeometry(0.185, 14, 8, Math.PI * 1.5 + 0.75, Math.PI * 2 - 1.5, 0, Math.PI * 0.7), kb, ds); k.position.set(0, 0.12, 0.02); k.scale.set(1, 1.12, 1.05); hlava.add(k);
    const cip = mesh(new THREE.ConeGeometry(0.07, 0.24, 7), kb); cip.position.set(0, 0.2, 0.2); cip.rotation.x = 2.2; hlava.add(cip);
    const lem = mesh(new THREE.CylinderGeometry(0.17, 0.3, 0.2, 12, 1, true), kb, ds); lem.position.set(0, -0.05, 0.02); hlava.add(lem);
  } else if (c === 'koruna') {
    const ob = mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.09, 12, 1, true), 0xb71c1c, { side: THREE.DoubleSide }); ob.position.y = 0.26; hlava.add(ob);
    const lem = mesh(new THREE.TorusGeometry(0.17, 0.03, 5, 14), 0xf3e9d2); lem.rotation.x = Math.PI / 2; lem.position.y = 0.22; hlava.add(lem);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2, z = mesh(new THREE.ConeGeometry(0.03, 0.09, 4), 0xffc107, { metalness: 0.6, roughness: 0.3 });
      z.position.set(Math.sin(a) * 0.16, 0.34, Math.cos(a) * 0.16); hlava.add(z);
    }
  } else if (c === 'helma') {
    const h = mesh(new THREE.ConeGeometry(0.175, 0.28, 10), 0x9aa3ab, { metalness: 0.7, roughness: 0.35 }); h.position.y = 0.3; hlava.add(h);
    const ch = mesh(new THREE.BoxGeometry(0.03, 0.12, 0.03), 0x9aa3ab, { metalness: 0.7, roughness: 0.35 }); ch.position.set(0, 0.13, -0.16); hlava.add(ch);
  } else if (c === 'satek') {
    const s = mesh(new THREE.SphereGeometry(0.175, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.62), o.satekBarva ?? 0xc0392b); s.position.set(0, 0.12, 0.015); hlava.add(s);
    const u = mesh(new THREE.ConeGeometry(0.08, 0.25, 6), o.satekBarva ?? 0xc0392b); u.position.set(0, -0.02, 0.15); u.rotation.x = 2.6; hlava.add(u);
  } else if (c === 'klobouk') {
    const kr = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 12), o.kloboukBarva ?? 0x6d5a3a); kr.position.y = 0.24; hlava.add(kr);
    const vr = mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.14, 10), o.kloboukBarva ?? 0x6d5a3a); vr.position.y = 0.3; hlava.add(vr);
  }
  const cepice = hlava.children.slice(predCepici);
  // plášť
  if (o.plast) {
    const p = mesh(new THREE.BoxGeometry(0.5, 1.05, 0.04), o.plast); p.position.set(0, 0.15, 0.2); p.rotation.x = 0.08; trup.add(p);
    const sp = mesh(new THREE.SphereGeometry(0.035, 6, 4), 0xffc107, { metalness: 0.7, roughness: 0.3 }); sp.position.set(0, 0.62, -0.16); trup.add(sp);
  }
  // nástroj do pravé ruky
  const pr = ruce[1];
  const nastroj = new THREE.Group(); nastroj.position.y = -0.62; pr.add(nastroj);
  const n = o.nastroj;
  if (n === 'kumpac') {
    const h = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 5), 0x7a5230); h.rotation.x = Math.PI / 2; h.position.z = -0.25; nastroj.add(h);
    const z = mesh(new THREE.BoxGeometry(0.04, 0.5, 0.05), 0x666a70, { metalness: 0.6 }); z.position.z = -0.62; nastroj.add(z);
  } else if (n === 'kopi') {
    const h = mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.3, 5), 0x7a5230); h.position.y = 0.4; nastroj.add(h);
    const z = mesh(new THREE.ConeGeometry(0.045, 0.22, 5), 0xb0b8c0, { metalness: 0.7 }); z.position.y = 1.65; nastroj.add(z);
  } else if (n === 'lampa' || n === 'pochoden') {
    const h = mesh(new THREE.CylinderGeometry(0.018, 0.018, n === 'lampa' ? 0.12 : 0.6, 5), 0x7a5230); h.position.y = n === 'lampa' ? -0.06 : 0.15; nastroj.add(h);
    const sv = new THREE.Mesh(new THREE.SphereGeometry(n === 'lampa' ? 0.06 : 0.08, 7, 5), new THREE.MeshBasicMaterial({ color: 0xffb347 }));
    sv.position.y = n === 'lampa' ? -0.15 : 0.48; sv.scale.y = n === 'lampa' ? 1 : 1.6; nastroj.add(sv); g.userData.plamen = sv;
  } else if (n === 'hrabe' || n === 'motyka') {
    const h = mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.6, 5), 0x9a7040); h.position.y = 0.3; nastroj.add(h);
    const z = mesh(new THREE.BoxGeometry(n === 'hrabe' ? 0.4 : 0.15, 0.04, 0.06), n === 'hrabe' ? 0x9a7040 : 0x666a70); z.position.y = 1.1; nastroj.add(z);
  } else if (n === 'mec') {
    const h = mesh(new THREE.BoxGeometry(0.05, 0.75, 0.015), 0xc8d0d8, { metalness: 0.8, roughness: 0.25 }); h.position.y = 0.42; nastroj.add(h);
    const z = mesh(new THREE.BoxGeometry(0.18, 0.03, 0.04), 0x8a6a2a); z.position.y = 0.04; nastroj.add(z);
  }
  if (o.mecUPasu) {
    const pochva = mesh(new THREE.BoxGeometry(0.06, 0.7, 0.04), 0x3d2614); pochva.position.set(-0.27, -0.2, 0); pochva.rotation.z = 0.25; trup.add(pochva);
  }
  g.add(stin(0.42));
  g.userData = { ...g.userData, typ: 'clovek', nohy, ruce, trup, hlava, nastroj, cepice, rezim: 'stoj', faze: Math.random() * 10, vyska: v };
  return g;
}

// rezim: stoj, chuze, mluv, kopej, mavej, sedi (na koni), ukazuj, klec, zalomi (zlobí se), drzi (otěže)
export function animujCloveka(g, dt, cas) {
  const u = g.userData; u.faze += dt;
  if (u.model && !u.kostra) { animujModelCloveka(g, dt); return; }
  const f = u.faze, [nl, np] = u.nohy, [rl, rp] = u.ruce;
  let nL = 0, nP = 0, rL = 0, rP = 0, rLz = -0.08, rPz = 0.08, hx = 0, hy = 0, ty = 0.9, tx = 0, roz = 0;
  const dych = Math.sin(f * 1.6) * 0.012;
  switch (u.rezim) {
    case 'chuze': { const s = Math.sin(f * 7); nL = s * 0.55; nP = -s * 0.55; rL = -s * 0.45; rP = s * 0.45; ty = 0.9 + Math.abs(Math.cos(f * 7)) * 0.03; break; }
    case 'beh': { const s = Math.sin(f * 11); nL = s * 0.9; nP = -s * 0.9; rL = -s * 0.8; rP = s * 0.8; ty = 0.92 + Math.abs(Math.cos(f * 11)) * 0.06; tx = 0.15; break; }
    case 'mluv': hx = Math.sin(f * 9) * 0.06; hy = Math.sin(f * 2.3) * 0.15; rP = -0.5 + Math.sin(f * 3) * 0.25; rPz = 0.3; break;
    case 'kopej': { const s = Math.sin(f * 5); rL = -2.2 + s * 1.0; rP = -2.2 + s * 1.0; tx = 0.3 + s * 0.25; hx = 0.2; break; }
    case 'mavej': rP = -2.6; rPz = 0.5 + Math.sin(f * 8) * 0.4; hy = Math.sin(f * 2) * 0.2; break;
    case 'ukazuj': rP = -1.5; rPz = 0.1; hx = -0.05; break;
    case 'zlobi': rL = -0.9 + Math.sin(f * 6) * 0.3; rP = -0.9 - Math.sin(f * 6) * 0.3; rLz = -0.6; rPz = 0.6; hx = Math.sin(f * 10) * 0.08; break;
    case 'zalost': hx = 0.45; rL = -0.6; rP = -0.6; rLz = 0.3; rPz = -0.3; tx = 0.15; break;
    case 'klec': nL = -1.6; nP = -0.2; ty = 0.48; tx = 0.2; hx = 0.3; rP = -0.9; break;
    case 'sedi': nL = -1.35; nP = -1.35; roz = 0.45; ty = 0.9; rL = -0.85; rP = -0.85; rLz = 0.15; rPz = -0.15; break;
    case 'trun': nL = -1.5; nP = -1.5; ty = 0.9; rL = -0.4; rP = -0.4; break;
    case 'nese': rL = -0.9; rP = -0.9; rLz = 0.35; rPz = -0.35; { const s = Math.sin(f * 7); nL = s * 0.45; nP = -s * 0.45; } break;
    default: hy = Math.sin(f * 0.5 + 1) * 0.15; rL = Math.sin(f * 1.1) * 0.04; rP = -Math.sin(f * 1.1) * 0.04;
  }
  if (u.kostra) {
    // model s kostrou: stejná póza + kolena a lokty, které postava z tvarů nemá
    let kL = 0.05, kP = 0.05, lL = 0.2, lP = 0.2;
    if (u.rezim === 'chuze' || u.rezim === 'nese') { kL = 0.1 + Math.max(0, Math.cos(f * 7)) * 0.7; kP = 0.1 + Math.max(0, -Math.cos(f * 7)) * 0.7; }
    if (u.rezim === 'beh') { kL = 0.2 + Math.max(0, Math.cos(f * 11)) * 1.2; kP = 0.2 + Math.max(0, -Math.cos(f * 11)) * 1.2; lL = lP = 1.3; }
    if (u.rezim === 'sedi') { kL = kP = 1.45; lL = lP = 1.0; rL = rP = -0.35; rLz = rPz = 0; }
    if (u.rezim === 'trun') { kL = kP = 1.5; lL = lP = 0.9; }
    if (u.rezim === 'klec') { kL = 1.6; kP = 1.75; nP = 0.15; ty = 0.5; }
    if (u.rezim === 'zlobi') { lL = lP = 1.9; rL = rP = -0.35; rLz = -0.3; rPz = 0.3; }
    if (u.rezim === 'zalost') { lL = lP = 1.4; rL = rP = -0.5; rLz = rPz = 0; }
    // život: dech, přenášení váhy, drobné pohyby rukou, rozhlížení; při řeči gesta oběma rukama a kývání hlavou
    const dech = Math.sin(f * 1.7), stoji = u.rezim === 'stoj' || u.rezim === 'mluv' || u.rezim === 'ukazuj';
    let bok = 0, hz = 0, zapL = 0.1, zapP = 0.1;
    if (stoji) {
      const vaha = Math.sin(f * 0.23 + (u.seme || 0)) + 0.4 * Math.sin(f * 0.61); bok = vaha * 0.035;
      rL += Math.sin(f * 0.9) * 0.05; rP += Math.sin(f * 0.8 + 1) * 0.05; lL += 0.1 + Math.sin(f * 0.7) * 0.06; lP += 0.1 + Math.sin(f * 0.75 + 2) * 0.06;
      hy = Math.sin(f * 0.31) * 0.35 + Math.sin(f * 0.83) * 0.12; hz = Math.sin(f * 0.4) * 0.05;
    }
    if (u.rezim === 'mluv') {
      // gesta: každé ~1,3 s nová poloha rukou (deterministicky z času), mezi nimi plynule
      const b = Math.floor(f / 1.3), sl = (n) => { const x = Math.sin(b * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
      rP = -0.3 - sl(1) * 0.5; lP = 0.7 + sl(2) * 0.7; rPz = 0.2 + sl(3) * 0.35; zapP = -0.4 + sl(4) * 0.6;
      if (sl(5) > 0.4) { rL = -0.25 - sl(6) * 0.45; lL = 0.6 + sl(7) * 0.7; rLz = -0.15 - sl(8) * 0.3; zapL = -0.3 + sl(9) * 0.5; }
      hx = Math.sin(f * 4.5) * 0.06 + Math.sin(f * 1.9) * 0.04; hy = Math.sin(f * 0.7) * 0.2; hz = Math.sin(f * 1.1) * 0.06;
    }
    // hlava za hráčem, když stojí blízko (do 12 m) a není otočený zády
    if (stoji && KAMERA.platna) {
      const p = g.worldToLocal(KAMERA.p.clone()), uhel = Math.atan2(-p.x, -p.z), d = Math.hypot(p.x, p.z);
      if (d < 12 && Math.abs(uhel) < 1.6) { hy = hy * 0.3 + Math.max(-1.1, Math.min(1.1, uhel)) * 0.85; hx += Math.atan2(-(p.y - 1.6), d) * 0.4; }
    }
    if (u.rezim === 'mavej') lP = 0.5;
    if (u.rezim === 'kopej') lL = lP = 0.6;
    pozujKostru(g, { nL, nP, rL, rP, rLz, rPz, hx, hy, hz, ty, tx, roz, kL, kP, lL, lP, bok, dech, zapL, zapP }, dt);
    return;
  }
  const k = Math.min(1, dt * 10);
  const lerp = (o, cil) => o + (cil - o) * k;
  nl.rotation.x = lerp(nl.rotation.x, -nL); np.rotation.x = lerp(np.rotation.x, -nP);
  nl.rotation.z = lerp(nl.rotation.z, -roz); np.rotation.z = lerp(np.rotation.z, roz);
  rl.rotation.x = lerp(rl.rotation.x, -rL); rp.rotation.x = lerp(rp.rotation.x, -rP);
  rl.rotation.z = lerp(rl.rotation.z, rLz); rp.rotation.z = lerp(rp.rotation.z, rPz);
  u.hlava.rotation.x = lerp(u.hlava.rotation.x, -hx); u.hlava.rotation.y = lerp(u.hlava.rotation.y, hy);
  u.trup.position.y = lerp(u.trup.position.y, ty + dych); u.trup.rotation.x = lerp(u.trup.rotation.x, -tx);
  for (const n of u.nohy) n.position.y = u.rezim === 'klec' ? lerp(n.position.y, 0.5) : lerp(n.position.y, 0.9);
  if (u.plamen) u.plamen.scale.setScalar(0.85 + Math.sin(f * 23) * 0.1 + Math.sin(f * 37) * 0.08);
}

// ---------- kůň ----------
export function kun(o = {}) {
  const barva = o.barva ?? 0xf4f4ef, hriva = o.hriva ?? 0xd8d6cf, kopyto = 0x4a4038;
  const g = new THREE.Group(); g.name = o.jmeno || 'kun';
  const telo = new THREE.Group(); telo.position.y = 1.32; g.add(telo);
  const trup = mesh(new THREE.SphereGeometry(0.5, 14, 10), barva); trup.scale.set(0.82, 0.92, 1.85); telo.add(trup);
  const hrudnik = mesh(new THREE.SphereGeometry(0.42, 10, 8), barva); hrudnik.position.set(0, 0.06, -0.6); telo.add(hrudnik);
  const zadek = mesh(new THREE.SphereGeometry(0.43, 10, 8), barva); zadek.position.set(0, 0.05, 0.62); telo.add(zadek);
  // krk a hlava
  const krk = new THREE.Group(); krk.position.set(0, 0.25, -0.78); telo.add(krk);
  const kg = mesh(new THREE.CylinderGeometry(0.17, 0.28, 0.85, 9), barva); kg.position.y = 0.38; krk.add(kg);
  krk.rotation.x = -0.62;
  const hriv = new THREE.Group(); krk.add(hriv);
  for (let i = 0; i < 7; i++) {
    const h = mesh(new THREE.BoxGeometry(0.07, 0.16, 0.14), hriva); h.position.set(0, 0.05 + i * 0.12, 0.2 - i * 0.012); h.rotation.x = 0.2; hriv.add(h);
  }
  const hlava = new THREE.Group(); hlava.position.y = 0.82; krk.add(hlava);
  const lebka = mesh(new THREE.BoxGeometry(0.24, 0.26, 0.36), barva); lebka.position.set(0, 0.0, -0.05); hlava.add(lebka);
  const cumak = mesh(new THREE.BoxGeometry(0.2, 0.2, 0.36), barva); cumak.position.set(0, -0.05, -0.36); cumak.rotation.x = 0.1; hlava.add(cumak);
  const nos = mesh(new THREE.BoxGeometry(0.2, 0.16, 0.08), 0xd9c2bd); nos.position.set(0, -0.08, -0.56); hlava.add(nos);
  for (const s of [-1, 1]) {
    const ucho = mesh(new THREE.ConeGeometry(0.05, 0.16, 4), barva); ucho.position.set(0.08 * s, 0.18, 0.06); ucho.rotation.z = -0.25 * s; hlava.add(ucho);
    const oko = mesh(new THREE.SphereGeometry(0.035, 6, 5), 0x1b130e, { roughness: 0.2 }); oko.position.set(0.122 * s, 0.04, -0.12); hlava.add(oko);
    const chr = mesh(new THREE.SphereGeometry(0.018, 5, 4), 0x2a2020); chr.position.set(0.06 * s, -0.08, -0.6); hlava.add(chr);
  }
  const ofina = mesh(new THREE.BoxGeometry(0.1, 0.06, 0.14), hriva); ofina.position.set(0, 0.15, -0.08); hlava.add(ofina);
  hlava.rotation.x = -0.25;
  // uzda
  const uzda = mesh(new THREE.TorusGeometry(0.15, 0.012, 4, 12), 0x5a3418); uzda.position.set(0, -0.05, -0.38); hlava.add(uzda);
  // ocas
  const ocas = new THREE.Group(); ocas.position.set(0, 0.25, 0.9); telo.add(ocas);
  const oc = mesh(new THREE.ConeGeometry(0.11, 0.85, 7), hriva); oc.position.y = -0.4; oc.rotation.x = Math.PI; ocas.add(oc);
  ocas.rotation.x = -0.35;
  // nohy: rameno/kyčel → koleno → kopyto
  const nohy = [];
  for (const [x, z] of [[-0.22, -0.62], [0.22, -0.62], [-0.22, 0.62], [0.22, 0.62]]) {
    const p = new THREE.Group(); p.position.set(x, -0.15, z); telo.add(p);
    const horni = mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.52, 7), barva); horni.position.y = -0.26; p.add(horni);
    const kol = new THREE.Group(); kol.position.y = -0.52; p.add(kol);
    const dol = mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.52, 6), barva); dol.position.y = -0.26; kol.add(dol);
    const kop = mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 7), kopyto); kop.position.y = -0.56; kol.add(kop);
    nohy.push({ p, kol, predni: z < 0 });
  }
  // sedlo s dečkou
  if (o.sedlo !== false) {
    const decka = mesh(new THREE.BoxGeometry(0.86, 0.04, 0.8), o.decka ?? 0x1f4e9a); decka.position.set(0, 0.44, -0.08); telo.add(decka);
    const lem = mesh(new THREE.BoxGeometry(0.88, 0.05, 0.06), 0xffc107); lem.position.set(0, 0.43, 0.32); telo.add(lem);
    const sedlo = mesh(new THREE.BoxGeometry(0.46, 0.1, 0.62), 0x6b3e1e); sedlo.position.set(0, 0.5, -0.08); telo.add(sedlo);
    const hrusk = mesh(new THREE.BoxGeometry(0.2, 0.12, 0.08), 0x6b3e1e); hrusk.position.set(0, 0.58, -0.38); telo.add(hrusk);
    for (const s of [-1, 1]) {
      const r = mesh(new THREE.BoxGeometry(0.015, 0.5, 0.03), 0x3d2614); r.position.set(0.44 * s, 0.25, -0.08); telo.add(r);
      const tr = mesh(new THREE.TorusGeometry(0.05, 0.012, 4, 8), 0x9aa3ab, { metalness: 0.7 }); tr.position.set(0.45 * s, -0.02, -0.08); telo.add(tr);
    }
  }
  g.add(stin(0.6, 1.3));
  g.userData = { typ: 'kun', telo, krk, hlava, ocas, nohy, rezim: 'stoj', faze: Math.random() * 10, rychlost: 0, krokFaze: 0, kopyta: 0 };
  return g;
}

// Místo, kde sedí jezdec (v souřadnicích koně): sedlo je nad hřbetem.
export const SEDLO = new THREE.Vector3(0, 1.88, -0.1);

// rezim: stoj, krok, klus, cval, skok, plave, lezi, poklona, zere, kyvne, vzpina
export function animujKone(g, dt) {
  const u = g.userData; u.faze += dt;
  if (u.model) { animujModel(g, dt); return; } // realistický model (kun3d.js)
  const f = u.faze;
  let telY = 1.32, telX = 0, krkX = -0.62, hlX = -0.25, ocX = 0.35, ocZ = Math.sin(f * 1.3) * 0.15;
  const n = [0, 0, 0, 0], k = [0, 0, 0, 0];
  const r = u.rezim;
  let tempo = 0;
  if (r === 'krok' || r === 'klus' || r === 'cval') {
    tempo = r === 'krok' ? 5 : r === 'klus' ? 9 : 12;
    u.krokFaze += dt * tempo;
    const p = u.krokFaze;
    if (r === 'cval') {
      // cval: zadní nohy, pak přední, s houpáním těla
      const fz = [p + 0.5, p + 0.8, p, p + 0.25];
      for (let i = 0; i < 4; i++) { const s = Math.sin(fz[i]); n[i] = s * (i < 2 ? 0.75 : 0.6); k[i] = Math.max(0, -Math.cos(fz[i])) * (i < 2 ? -1.4 : 0.9); }
      telX = Math.sin(p) * 0.12; telY = 1.38 + Math.sin(p * 2) * 0.05; krkX = -0.75 + Math.sin(p) * 0.15; hlX = 0.05; ocX = 0.9;
    } else {
      const off = r === 'krok' ? [0, Math.PI, Math.PI * 0.5, Math.PI * 1.5] : [0, Math.PI, Math.PI, 0];
      const a = r === 'krok' ? 0.4 : 0.55;
      for (let i = 0; i < 4; i++) { const s = Math.sin(p + off[i]); n[i] = s * a; k[i] = Math.max(0, Math.cos(p + off[i])) * (i < 2 ? -0.9 : 0.6); }
      telY = 1.32 + Math.abs(Math.sin(p)) * (r === 'klus' ? 0.05 : 0.015); krkX = -0.62 + Math.sin(p * 2) * 0.05; ocX = r === 'klus' ? 0.6 : 0.4;
    }
    // zvuk kopyt: čtyři údery na krok
    const uder = Math.floor(p / (Math.PI / 2));
    if (uder !== u.kopyta) { u.kopyta = uder; u.uder = true; }
  } else if (r === 'skok') {
    n[0] = n[1] = 1.2; k[0] = k[1] = -2.0; n[2] = n[3] = -0.9; k[2] = k[3] = 0.3; telX = -0.15; krkX = -0.9; hlX = 0.4; ocX = 1.2;
  } else if (r === 'dopad') {
    n[0] = n[1] = 0.5; n[2] = n[3] = 0.4; telX = 0.25; krkX = -0.3; hlX = -0.4; ocX = 1.0;
  } else if (r === 'plave') {
    u.krokFaze += dt * 4; const p = u.krokFaze;
    for (let i = 0; i < 4; i++) { n[i] = Math.sin(p + i * 1.6) * 0.8; k[i] = Math.max(0, Math.cos(p + i * 1.6)) * (i < 2 ? -1.2 : 0.8); }
    krkX = -1.0; hlX = 0.7; telX = -0.08; ocX = 1.2; telY = 1.32 + Math.sin(p * 2) * 0.04;
  } else if (r === 'lezi') {
    for (let i = 0; i < 4; i++) { n[i] = i < 2 ? -1.4 : 1.4; k[i] = i < 2 ? 2.6 : -2.6; }
    telY = 0.42; krkX = -0.4; hlX = -0.4; ocX = 0.1;
  } else if (r === 'umira') {
    for (let i = 0; i < 4; i++) { n[i] = i < 2 ? -1.4 : 1.4; k[i] = i < 2 ? 2.6 : -2.6; }
    telY = 0.42; krkX = -1.75; hlX = 0.15; ocX = 0.05; ocZ = 0;
  } else if (r === 'poklona') {
    n[0] = 0.2; k[0] = -1.7; n[1] = 0.9; k[1] = -0.9; telX = 0.3; telY = 1.12; krkX = -1.9; hlX = 0.4;
  } else if (r === 'zere') {
    krkX = -2.1; hlX = 0.6; ocZ = Math.sin(f * 2) * 0.3;
  } else if (r === 'kyvne') {
    krkX = -0.62 - Math.max(0, Math.sin(f * 7)) * 0.5; hlX = -0.25 + Math.max(0, Math.sin(f * 7)) * 0.3;
  } else if (r === 'vzpina') {
    n[0] = n[1] = 1.0 + Math.sin(f * 9) * 0.4; k[0] = k[1] = -1.8; n[2] = n[3] = 0.6; telX = -0.6; telY = 1.6; krkX = -0.95; hlX = 0.0; ocX = 0.7;
  } else if (r === 'tlapa') {
    n[0] = 0.5 + Math.max(0, Math.sin(f * 6)) * 0.5; k[0] = -1.4;
  } else {
    // stání: dýchá, občas pohne hlavou a uchem
    telY = 1.32 + Math.sin(f * 1.4) * 0.008; krkX = -0.62 + Math.sin(f * 0.4) * 0.06; hlX = -0.25 + Math.sin(f * 0.7) * 0.05;
  }
  const s = Math.min(1, dt * (r === 'skok' || r === 'dopad' ? 14 : 8));
  const lerp = (a, b) => a + (b - a) * s;
  u.telo.position.y = lerp(u.telo.position.y, telY); u.telo.rotation.x = lerp(u.telo.rotation.x, -telX);
  u.krk.rotation.x = lerp(u.krk.rotation.x, krkX); u.hlava.rotation.x = lerp(u.hlava.rotation.x, hlX);
  u.ocas.rotation.x = lerp(u.ocas.rotation.x, -ocX); u.ocas.rotation.z = lerp(u.ocas.rotation.z, ocZ);
  for (let i = 0; i < 4; i++) {
    const nn = u.nohy[i];
    const tempoS = tempo ? 1 : s;
    nn.p.rotation.x = tempo ? n[i] : lerp(nn.p.rotation.x, n[i]);
    nn.kol.rotation.x = tempo ? k[i] : lerp(nn.kol.rotation.x, k[i]);
    void tempoS;
  }
}
