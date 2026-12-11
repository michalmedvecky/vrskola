// VR jeviště (WebXR, Quest): Tomáš stojí na prknech divadla, před ním porota u stolu, za porotou opona.
// Opona se otvírá podle připravenosti a nad ní svítí zlatá kolejnice s cestou k cíli (start, plán, teď, cíl).
// Tři stanice v prostoru: ladička = sluch (lucerny s odpověďmi), buben = rytmus (tleskání ovladači k sobě),
// klavír = diktát (melodie se hraje na 3D klaviaturu a noty se objevují na 3D osnově na pultu).
// Plakáty získaných rolí visí na bočních stěnách. Postup se zapisuje stejně jako na PC (sdílený stav + server).
import * as THREE from '../three.module.min.js';
import { cedule } from './text3d.js';
import { POROTA } from './kresby.js';

let api = null, renderer, scene, camera, nahled = false;
let kbd, stojan, osnovaSk, otazka, kolejnice, oponaL, oponaP, oponaCil = 0.1, poroci = [], plakatySk;
const klavesy = {};               // midi → { mesh, mat, cerna, x, z, sirka, hloubka, zakl, pul }
const interaktivni = [];          // objekty s userData.akce
const ovladace = [];
let beh = 0;                      // číslo běžícího režimu (při přepnutí se staré smyčky ukončí)
let rezim = 'lobby', naKlavesu = null, naTlesk = null;
const KLAV = [53, 88], KLAV_Y = 0.92, KLAV_Z = -0.42;
const ZLATA = 0xffcf4d, RUZOVA = 0xff7fae;

// ---------------------------------------------------------------------------------------------
export async function spustVR(a) {
  api = a;
  api.Z.odemkni?.();
  if (!renderer) await postavScenu();
  const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
  renderer.xr.setReferenceSpaceType('local-floor');
  await renderer.xr.setSession(session);
  renderer.domElement.style.display = 'block';
  session.addEventListener('end', () => { beh++; renderer.setAnimationLoop(null); renderer.domElement.style.display = 'none'; api.Z.zastav(); api.poKonci(); });
  aktualizujJeviste(true);
  lobby();
  renderer.setAnimationLoop(snimek);
}

// Náhled bez headsetu (?vrnahled=1): kamera ve výšce očí, myš = paprsek, mezerník = tlesknutí.
export async function nahledVR(a) {
  api = a; nahled = true;
  if (!renderer) await postavScenu();
  renderer.domElement.style.display = 'block';
  camera.position.set(0, 1.62, 0.45); camera.lookAt(0, 1.35, -1.4);
  const mys = new THREE.Vector2(), ray = new THREE.Raycaster();
  renderer.domElement.addEventListener('pointerdown', (e) => {
    api.Z.odemkni?.();
    mys.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(mys, camera);
    const cil = zasahRay(ray);
    if (cil) aktivuj(cil, -1);
  });
  addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); naTlesk?.(); } });
  addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
  aktualizujJeviste(true);
  lobby();
  const smycka = () => { if (renderer.domElement.style.display === 'none') return; snimek(); setTimeout(smycka, Number(new URLSearchParams(location.search).get('vrnahled')) || 33); };
  smycka();
  return { lobby, sluch: () => sluchKolo(), rytmus: () => rytmusKolo(), diktat: () => diktatKolo(), klavesa: (m) => naKlavesu?.(m), tlesk: () => naTlesk?.(), stav: () => ({ rezim, interaktivnich: interaktivni.length }) };
}

// ---------------------------------------------------------------------------------------------
// Scéna
async function postavScenu() {
  try { await document.fonts.load('80px Noty'); } catch { /* nic */ }
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.xr.enabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.cssText = 'position:fixed;inset:0;display:none;z-index:50';
  document.body.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d0508);
  scene.fog = new THREE.Fog(0x0d0508, 9, 22);
  camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.03, 60);

  scene.add(new THREE.HemisphereLight(0xffe2c8, 0x2a0a14, 0.55));
  const ref = (x, y, z, cil, barva, sila, uhel = 0.5) => {
    const s = new THREE.SpotLight(barva, sila, 14, uhel, 0.5, 1.2);
    s.position.set(x, y, z); s.target.position.set(...cil); scene.add(s, s.target); return s;
  };
  ref(0, 5.5, 1.5, [0, 0, -0.4], 0xfff1d6, 40, 0.45);         // na Tomáše a klavír
  ref(0, 5, 0, [0, 0.8, -2.3], 0xffd9a8, 30, 0.5);              // na porotu
  ref(-3, 4, 1, [-2.6, 1.6, -0.8], 0xffc9e0, 12, 0.7);          // plakáty vlevo
  ref(3, 4, 1, [2.6, 1.6, -0.8], 0xffc9e0, 12, 0.7);            // plakáty vpravo
  const pred = new THREE.PointLight(0xffb070, 3, 6); pred.position.set(0, 0.3, -2.9); scene.add(pred); // rampa

  postavJeviste();
  postavOponu();
  postavHlediste();
  postavPorotu();
  postavKolejnici();
  postavPlakaty();
  postavKlaviaturu();
  postavStanice();
  otazka = cedule({ w: 1.25, h: 0.36, px: 1024, styl: 'noc' });
  otazka.position.set(0, 1.86, -1.25); otazka.rotation.x = 0.1; scene.add(otazka);
  postavOvladace();
  postavKonfety();
}

function texturaPrken() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    const odst = 30 + Math.random() * 20;
    g.fillStyle = `rgb(${110 + odst},${62 + odst * 0.6},${32 + odst * 0.3})`; g.fillRect(0, i * 64, 512, 64);
    g.strokeStyle = 'rgba(40,18,6,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke();
    g.globalAlpha = 0.15; g.strokeStyle = '#3a1a08'; g.lineWidth = 1;
    for (let k = 0; k < 6; k++) { g.beginPath(); const y = i * 64 + 8 + k * 9; g.moveTo(0, y); g.bezierCurveTo(170, y + 4, 340, y - 4, 512, y + 2); g.stroke(); }
    g.globalAlpha = 1;
    const sp = Math.random() * 512; g.fillStyle = 'rgba(40,18,6,.6)'; g.fillRect(sp, i * 64, 3, 64);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function postavJeviste() {
  const prkna = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.2, 7), new THREE.MeshStandardMaterial({ map: texturaPrken(), roughness: 0.75 }));
  prkna.position.set(0, -0.1, -0.2); scene.add(prkna);
  // zadní opona za Tomášem a boční stěny
  const samet = new THREE.MeshStandardMaterial({ color: 0x3a0612, roughness: 0.95 });
  const zad = new THREE.Mesh(zvlnenaPlocha(7.4, 5, 40, 0.06), samet); zad.position.set(0, 2.5, 3.2); zad.rotation.y = Math.PI; scene.add(zad);
  const stena = new THREE.MeshStandardMaterial({ color: 0x22080f, roughness: 1 });
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.1, 5, 6.6), stena); w.position.set(s * 3.6, 2.5, -0.1); scene.add(w); }
  // rampa: řada světýlek na kraji jeviště
  const svetlo = new THREE.MeshBasicMaterial({ color: 0xffd28a });
  for (let x = -3.3; x <= 3.31; x += 0.3) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), svetlo); b.position.set(x, 0.03, -3.55); scene.add(b); }
  // portál: zlatý rám kolem opony
  const zlato = new THREE.MeshStandardMaterial({ color: 0xc9962e, metalness: 0.7, roughness: 0.3, emissive: 0x3a2400 });
  const horni = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.5, 0.3), zlato); horni.position.set(0, 4.35, -3.3); scene.add(horni);
  for (const s of [-1, 1]) {
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 4.3, 20), zlato); sl.position.set(s * 3.45, 2.15, -3.3); scene.add(sl);
  }
  // lambrekýn (pevná horní drapérie)
  const lam = new THREE.Mesh(zvlnenaPlocha(7, 0.7, 50, 0.07), new THREE.MeshStandardMaterial({ color: 0x8c1424, roughness: 0.8, side: THREE.DoubleSide }));
  lam.position.set(0, 3.8, -3.2); scene.add(lam);
}

function zvlnenaPlocha(w, h, sloupcu, hloubka) {
  const geo = new THREE.PlaneGeometry(w, h, sloupcu, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w) * sloupcu * Math.PI) * hloubka);
  geo.computeVertexNormals();
  return geo;
}

function postavOponu() {
  const mat = new THREE.MeshStandardMaterial({ color: 0x9c1428, roughness: 0.7, side: THREE.DoubleSide, emissive: 0x1a0206 });
  const geo = zvlnenaPlocha(3.6, 4.1, 26, 0.09);
  oponaL = new THREE.Mesh(geo, mat); oponaP = new THREE.Mesh(geo, mat);
  oponaL.position.set(-1.8, 2.05, -3.4); oponaP.position.set(1.8, 2.05, -3.4);
  // zlatý třásňový lem dole
  const lem = new THREE.MeshStandardMaterial({ color: 0xd9a838, metalness: 0.6, roughness: 0.4 });
  for (const o of [oponaL, oponaP]) { const l = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 0.12), lem); l.position.y = -2.0; o.add(l); scene.add(o); }
}

function postavHlediste() {
  // hlediště za oponou: řady sedadel stoupající dozadu a lustr; vidět je víc, čím víc je opona otevřená
  const sedadlo = new THREE.BoxGeometry(0.5, 0.5, 0.45), mat = new THREE.MeshStandardMaterial({ color: 0x7a1020, roughness: 0.9 });
  const rad = 9, sloupcu = 14;
  const inst = new THREE.InstancedMesh(sedadlo, mat, rad * sloupcu);
  const m = new THREE.Matrix4(); let i = 0;
  for (let r = 0; r < rad; r++) for (let s = 0; s < sloupcu; s++) {
    const x = (s - (sloupcu - 1) / 2) * 0.62, z = -4.9 - r * 0.85, y = -0.6 + r * 0.32;
    m.makeTranslation(x, y, z); inst.setMatrixAt(i++, m);
  }
  scene.add(inst);
  const podlaha = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), new THREE.MeshStandardMaterial({ color: 0x1c0a10 }));
  podlaha.rotation.x = -Math.PI / 2 + 0.36; podlaha.position.set(0, 0.4, -8.5); scene.add(podlaha);
  const lustr = new THREE.Group();
  const krist = new THREE.MeshStandardMaterial({ color: 0xfff2c8, emissive: 0xffd88a, emissiveIntensity: 0.9 });
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), krist); b.position.set(Math.cos(a) * 0.7, Math.sin(k) * 0.08, Math.sin(a) * 0.7); lustr.add(b); }
  lustr.position.set(0, 6.2, -8); scene.add(lustr);
  const l = new THREE.PointLight(0xffd8a0, 8, 12); l.position.copy(lustr.position); scene.add(l);
  // nápis snu na balkoně – rozsvítí se naplno, až je opona celá otevřená
  const sen = cedule({ w: 3.2, h: 0.55, px: 1024, styl: 'noc' });
  sen.position.set(0, 3.4, -8.6); scene.add(sen);
  sen.userData.nastav({ nadpis: '🎭 ' + (api?.cil?.sen?.nazev || 'Muzikálové herectví'), text: 'konzervatoř · přijímací zkoušky 6. 1. a 13. 1. 2027' });
}

// ---------- porota ----------
function postavPorotu() {
  const stul = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.7), new THREE.MeshStandardMaterial({ color: 0x3a1c0c, roughness: 0.5 }));
  stul.position.set(0, 0.76, -2.25); scene.add(stul);
  const ubrus = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.62, 0.02), new THREE.MeshStandardMaterial({ color: 0x5a0a18, roughness: 0.9 }));
  ubrus.position.set(0, 0.45, -1.9); scene.add(ubrus);
  const kuze = new THREE.MeshStandardMaterial({ color: 0xf2c9a8, roughness: 0.8 });
  const vzhled = [
    { telo: 0x1e1e2a, vlasy: 0xf4f4f4, doplnek: 'taktovka' },     // Maestro Fermáta
    { telo: 0xb0306a, vlasy: 0x7a3b12, doplnek: 'korunka' },      // Madam Koloratura
    { telo: 0x2a4a7a, vlasy: 0x2a1a10, doplnek: 'baret' },        // Režisér Rubato
  ];
  vzhled.forEach((v, i) => {
    const g = new THREE.Group(); g.position.set((i - 1) * 0.8, 0, -2.6);
    const telo = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.62, 18), new THREE.MeshStandardMaterial({ color: v.telo, roughness: 0.7 }));
    telo.position.y = 0.95; g.add(telo);
    const hlava = new THREE.Group(); hlava.position.y = 1.4; g.add(hlava);
    hlava.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 18), kuze));
    const oko = new THREE.MeshBasicMaterial({ color: 0x1a0a06 });
    for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), oko); o.position.set(s * 0.045, 0.02, 0.118); hlava.add(o); }
    const usmev = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.007, 6, 16, Math.PI), oko); usmev.rotation.z = Math.PI; usmev.position.set(0, -0.035, 0.115); hlava.add(usmev);
    const vlasy = new THREE.Mesh(new THREE.SphereGeometry(0.137, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), new THREE.MeshStandardMaterial({ color: v.vlasy, roughness: 1 }));
    vlasy.rotation.x = -0.35; hlava.add(vlasy);
    if (v.doplnek === 'taktovka') {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.35), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      t.position.set(0.25, 0.85, 0.3); t.rotation.x = 1.1; g.add(t);
      for (const s of [-1, 1]) { const ch = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), vlasy.material); ch.position.set(s * 0.12, 0.02, -0.02); hlava.add(ch); }
    } else if (v.doplnek === 'korunka') {
      const k = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.05, 6, 1, true), new THREE.MeshStandardMaterial({ color: ZLATA, metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide }));
      k.position.set(0, 0.14, 0); hlava.add(k);
    } else {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.14, 0.04, 20), new THREE.MeshStandardMaterial({ color: 0xc81e2e }));
      b.position.set(0.02, 0.12, 0); b.rotation.z = -0.25; hlava.add(b);
      const br = new THREE.MeshBasicMaterial({ color: 0x111111 });
      for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.004, 6, 16), br); r.position.set(s * 0.045, 0.02, 0.122); hlava.add(r); }
    }
    const bublina = cedule({ w: 0.62, h: 0.2, px: 512, styl: 'pergamen' });
    bublina.position.set(0, 1.78, 0.05); bublina.visible = false; g.add(bublina);
    scene.add(g);
    poroci.push({ g, hlava, bublina, kyv: 0, skryjV: 0, jmeno: POROTA[i]?.jmeno || '' });
  });
}
function porotaReaguje(ok, text) {
  const i = Math.floor(Math.random() * poroci.length), p = poroci[i], P = POROTA[i] || {};
  p.bublina.userData.nastav({ nadpis: p.jmeno, text: text || (ok ? P.pochvala : P.vytka), styl: ok ? 'dobre' : 'pergamen' });
  p.bublina.visible = true; p.skryjV = performance.now() + 2600; p.kyv = ok ? 1 : -1; p.kyvT = performance.now();
}

// ---------- kolejnice připravenosti nad oponou ----------
function postavKolejnici() {
  kolejnice = new THREE.Group(); kolejnice.position.set(0, 3.25, -3.0); kolejnice.rotation.x = 0.2; scene.add(kolejnice);
  const L = 5.2;
  const trubka = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, L, 16), new THREE.MeshStandardMaterial({ color: 0x3a2030, roughness: 0.6 }));
  trubka.rotation.z = Math.PI / 2; kolejnice.add(trubka);
  const vypln = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 16), new THREE.MeshStandardMaterial({ color: ZLATA, emissive: 0xc08010, emissiveIntensity: 0.9 }));
  vypln.rotation.z = Math.PI / 2; kolejnice.add(vypln);
  const koule = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: ZLATA, emissiveIntensity: 1.2 }));
  kolejnice.add(koule);
  const start = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), new THREE.MeshBasicMaterial({ color: 0xd3b9c4 })); kolejnice.add(start);
  const planT = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.26, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff })); kolejnice.add(planT);
  const hvezda = new THREE.Mesh(hvezdaGeo(0.16, 0.07), new THREE.MeshStandardMaterial({ color: ZLATA, emissive: 0xffa000, emissiveIntensity: 0.7, metalness: 0.5 }));
  kolejnice.add(hvezda);
  const popis = cedule({ w: 3.6, h: 0.42, px: 1280, styl: 'noc' }); popis.position.set(0, -0.42, 0.02); kolejnice.add(popis);
  const stitky = ['start', 'teď', 'cíl'].map(() => { const c = cedule({ w: 0.5, h: 0.16, px: 384, styl: 'noc' }); kolejnice.add(c); return c; });
  kolejnice.userData = { L, vypln, koule, start, planT, hvezda, popis, stitky };
}
function hvezdaGeo(R, r) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false });
}

// ---------- plakáty na bočních stěnách ----------
function postavPlakaty() {
  plakatySk = new THREE.Group(); scene.add(plakatySk);
}
function kresliPlakat(p) {
  const c = document.createElement('canvas'); c.width = 384; c.height = 576;
  const g = c.getContext('2d');
  if (p.ziskan) {
    const gr = g.createLinearGradient(0, 0, 0, 576); gr.addColorStop(0, p.barva || '#7a1020'); gr.addColorStop(1, '#14060c');
    g.fillStyle = gr; g.fillRect(0, 0, 384, 576);
    g.font = '150px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(p.emoji || '🎭', 192, 210);
    g.fillStyle = '#ffe9a8'; g.font = '900 40px system-ui,sans-serif'; zalomText(g, p.nazev, 192, 360, 340, 44);
    g.fillStyle = '#ffffffcc'; g.font = '600 24px system-ui,sans-serif'; zalomText(g, p.podtitul || '', 192, 470, 340, 28);
    g.fillStyle = '#ffcf4d'; g.font = '800 22px system-ui,sans-serif'; g.fillText('★ hlavní role: Tomáš ★', 192, 545);
  } else {
    g.fillStyle = '#1c0c14'; g.fillRect(0, 0, 384, 576);
    g.strokeStyle = '#5a2a4c'; g.lineWidth = 6; g.setLineDash([16, 12]); g.strokeRect(18, 18, 348, 540); g.setLineDash([]);
    g.fillStyle = '#5a2a4c'; g.font = '900 170px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 192, 220);
    g.fillStyle = '#d3b9c4'; g.font = '700 30px system-ui,sans-serif'; zalomText(g, p.tema, 192, 390, 330, 36);
    g.fillStyle = p.p >= 60 ? '#5fe08a' : '#ff7fae'; g.font = '800 34px system-ui,sans-serif'; g.fillText(`${p.p} %`, 192, 490);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function zalomText(g, text, x, y, max, rad) {
  const slova = String(text).split(' '), radky = []; let r = '';
  for (const s of slova) { const z = r ? r + ' ' + s : s; if (g.measureText(z).width > max && r) { radky.push(r); r = s; } else r = z; }
  radky.push(r);
  radky.forEach((q, i) => g.fillText(q, x, y + (i - (radky.length - 1) / 2) * rad));
}
function obnovPlakaty() {
  while (plakatySk.children.length) plakatySk.remove(plakatySk.children[0]);
  const vse = api.J.stavPlakatu(api.st, api.kurz, api.cil);
  const ram = new THREE.MeshStandardMaterial({ color: 0xc9962e, metalness: 0.7, roughness: 0.35 });
  vse.forEach((p, i) => {
    const s = i < 7 ? -1 : 1, j = i % 7;
    const g = new THREE.Group();
    g.position.set(s * 3.52, 1.65, -2.6 + j * 0.78); g.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2;
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.9, 0.03), ram); g.add(r);
    const obraz = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.84), new THREE.MeshBasicMaterial({ map: kresliPlakat(p), toneMapped: false })); obraz.position.z = 0.017; g.add(obraz);
    plakatySk.add(g);
  });
}

// ---------- klaviatura a pult s 3D osnovou ----------
const jeCerna = (m) => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
function postavKlaviaturu() {
  kbd = new THREE.Group(); kbd.position.set(0, KLAV_Y, KLAV_Z); scene.add(kbd);
  const bile = []; for (let m = KLAV[0]; m <= KLAV[1]; m++) if (!jeCerna(m)) bile.push(m);
  const W = 0.034, D = 0.16, sirka = bile.length * W;
  const cerna = new THREE.MeshStandardMaterial({ color: 0x14080c, roughness: 0.3, metalness: 0.3 });
  const telo = new THREE.Mesh(new THREE.BoxGeometry(sirka + 0.1, 0.07, D + 0.12), cerna); telo.position.set(0, -0.05, -0.03); kbd.add(telo);
  for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.BoxGeometry(0.05, KLAV_Y, 0.08), cerna); n.position.set(s * (sirka / 2 + 0.02), -KLAV_Y / 2 - 0.05, -0.05); kbd.add(n); }
  for (let m = KLAV[0]; m <= KLAV[1]; m++) {
    const c = jeCerna(m);
    let x, geo;
    if (c) { const i = bile.indexOf(m - 1); x = -sirka / 2 + (i + 1) * W; geo = new THREE.BoxGeometry(W * 0.58, 0.026, D * 0.62); }
    else { x = -sirka / 2 + bile.indexOf(m) * W + W / 2; geo = new THREE.BoxGeometry(W - 0.002, 0.02, D); }
    const mat = new THREE.MeshStandardMaterial({ color: c ? 0x111111 : 0xfffaf0, roughness: 0.4, emissive: c ? 0x000000 : 0x202020 });
    const mesh = new THREE.Mesh(geo, mat);
    const z = c ? -D * 0.19 : 0, y = c ? 0.016 : 0;
    mesh.position.set(x, y, z); mesh.userData.akce = () => naKlavesu?.(m); mesh.userData.klavesa = m;
    kbd.add(mesh);
    if (m % 12 === 0) { // popisek céček
      const l = cedule({ w: 0.03, h: 0.02, px: 96, styl: 'pergamen' }); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.011, D / 2 - 0.016);
      l.userData.nastav({ text: m === 60 ? 'c¹' : m === 72 ? 'c²' : m === 84 ? 'c³' : 'c', velikost: 0.7 }); mesh.add(l);
    }
    klavesy[m] = { mesh, mat, cerna: c, x, z, sirka: c ? W * 0.58 : W, hloubka: c ? D * 0.62 : D, zakl: y, pul: c ? 0.013 : 0.01 };
  }
  // pult s osnovou
  stojan = new THREE.Group(); stojan.position.set(0, KLAV_Y + 0.24, KLAV_Z - 0.17); stojan.rotation.x = -0.25; stojan.visible = false; scene.add(stojan);
  const deska = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 0.015), new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.9 }));
  stojan.add(deska);
  const okraj = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.025, 0.05), cerna); okraj.position.set(0, -0.16, 0.02); stojan.add(okraj);
  osnovaSk = new THREE.Group(); osnovaSk.position.set(0, 0.0, 0.012); stojan.add(osnovaSk);
}
function stiskniKlavesu(m, svetlo = true) {
  const k = klavesy[m]; if (!k) return;
  api.Z.hrajTon(m, 0, 1.2, 0.8);
  if (!svetlo) return;
  k.mesh.position.y = k.zakl - 0.007; k.mat.color.setHex(k.cerna ? 0xb08a20 : 0xffd166);
  setTimeout(() => { k.mesh.position.y = k.zakl; k.mat.color.setHex(k.cerna ? 0x111111 : 0xfffaf0); }, 220);
}

// 3D osnova: linky jako tenké lišty, noty jako zploštělé kuličky, posuvky a klíč z notového písma.
const S = 0.022;                 // vzdálenost linek (m)
const yKroku = (k) => (k - 13) * S / 2;  // h¹ (krok 13) leží na prostřední lince
const glyfy = {};
function glyf(znak, px = 128) {
  if (glyfy[znak]) return glyfy[znak];
  const c = document.createElement('canvas'); c.width = px; c.height = px * 2;
  const g = c.getContext('2d'); g.fillStyle = '#1a0a10'; g.font = `${px * 0.9}px Noty`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillText(znak, px / 2, px * 1.2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return (glyfy[znak] = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
}
// rozměr glyfu: v canvasu je em = 0.9·px a účaří 1.2·px od horního okraje (0.2·px pod středem); em = 4 mezery
function glyfMesh(znak) {
  const w = 4 * S / 0.9, h = w * 2;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glyf(znak));
  m.userData.ucari = -0.2 * w; // poloha = y účaří − ucari
  return m;
}
const POZ_KRIZKU = [17, 14, 18, 15, 12, 16, 13], POZ_BECEK = [13, 16, 12, 15, 11, 14, 10];
const PORADI_K = [3, 0, 4, 1, 5, 2, 6], PORADI_B = [6, 2, 5, 1, 4, 0, 3];
function kresliOsnovu3D({ predz = 0, tony = [], barvy = [], duchove = [] } = {}) {
  while (osnovaSk.children.length) osnovaSk.remove(osnovaSk.children[0]);
  const sirka = 0.92, x0 = -sirka / 2;
  const linka = new THREE.MeshBasicMaterial({ color: 0x2a1a20 });
  for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(sirka, 0.0016, 0.003), linka); l.position.set(0, yKroku(9 + i * 2), 0.002); osnovaSk.add(l); }
  const klic = glyfMesh(''); klic.position.set(x0 + 0.04, yKroku(11) - klic.userData.ucari, 0.004); osnovaSk.add(klic);
  let x = x0 + 0.1;
  const n = Math.abs(predz);
  for (let i = 0; i < n; i++) {
    const g = glyfMesh(predz > 0 ? '' : ''); g.position.set(x, yKroku(predz > 0 ? POZ_KRIZKU[i] : POZ_BECEK[i]) - g.userData.ucari, 0.004); osnovaSk.add(g);
    x += 0.022;
  }
  const xNot = x + 0.04, krok = Math.min(0.095, (sirka / 2 - xNot - 0.04) / Math.max(1, Math.max(tony.length, duchove.length, 8) - 1) * 1);
  const vNaKlici = new Set((predz > 0 ? PORADI_K : PORADI_B).slice(0, n));
  const kresliNotu = (t, i, barva, posun = 0) => {
    const k = t.o * 7 + t.l, y = yKroku(k), xx = xNot + i * krok + posun;
    const mat = new THREE.MeshStandardMaterial({ color: barva, roughness: 0.4, emissive: barva === 0x1a0a10 ? 0x000000 : barva, emissiveIntensity: 0.35 });
    const hl = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), mat); hl.scale.set(S * 0.62, S * 0.45, 0.006); hl.rotation.z = 0.35; hl.position.set(xx, y, 0.008); osnovaSk.add(hl);
    const nahoru = k < 13;
    const nz = new THREE.Mesh(new THREE.BoxGeometry(0.0022, S * 3.4, 0.003), mat);
    nz.position.set(xx + (nahoru ? S * 0.58 : -S * 0.58), y + (nahoru ? 1 : -1) * S * 1.7, 0.008); osnovaSk.add(nz);
    for (let p = 7; p >= k; p -= 2) if (p <= 7) { const l = new THREE.Mesh(new THREE.BoxGeometry(S * 2, 0.0016, 0.003), linka); l.position.set(xx, yKroku(p), 0.003); osnovaSk.add(l); }
    for (let p = 21; p <= k; p += 2) { const l = new THREE.Mesh(new THREE.BoxGeometry(S * 2, 0.0016, 0.003), linka); l.position.set(xx, yKroku(p), 0.003); osnovaSk.add(l); }
    // posuvka, jen když se liší od předznamenání
    const vychozi = vNaKlici.has(t.l) ? Math.sign(predz) : 0;
    if (t.a !== vychozi) { const g = glyfMesh(t.a > 0 ? '' : t.a < 0 ? '' : ''); g.position.set(xx - S * 1.4, y - g.userData.ucari, 0.004); osnovaSk.add(g); }
  };
  duchove.forEach((t, i) => { if (t) kresliNotu(t, i, 0xd9a838, krok * 0.32); });
  tony.forEach((t, i) => kresliNotu(t, i, barvy[i] ?? 0x1a0a10));
}
// MIDI → zápis tónu podle předznamenání (béčkové tóniny píšou černé klávesy jako béčka)
function tonZMidi(m, predz) {
  const pc = ((m % 12) + 12) % 12, o = Math.floor(m / 12) - 4;
  const bila = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
  if (pc in bila) return { l: bila[pc], a: 0, o };
  if (predz < 0) { const l = bila[pc + 1]; return { l, a: -1, o: Math.floor((m + 1) / 12) - 4 }; }
  return { l: bila[pc - 1], a: 1, o };
}

// ---------- stanice ----------
let stanice = [];
function postavStanice() {
  const zlato = new THREE.MeshStandardMaterial({ color: ZLATA, metalness: 0.85, roughness: 0.25, emissive: 0x402800 });
  const podstavec = (x, z) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.95, 24), new THREE.MeshStandardMaterial({ color: 0x3a1424, roughness: 0.6 }));
    p.position.set(x, 0.475, z); scene.add(p);
  };
  // ladička – sluch
  podstavec(-0.95, -0.25);
  const lad = new THREE.Group(); lad.position.set(-0.95, 1.08, -0.25);
  const rukojet = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 12), zlato); lad.add(rukojet);
  const ohyb = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.011, 10, 20, Math.PI), zlato); ohyb.rotation.z = Math.PI; ohyb.position.y = 0.06; lad.add(ohyb);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.2, 10), zlato); r.position.set(s * 0.035, 0.16, 0); lad.add(r); }
  scene.add(lad);
  // buben – rytmus
  podstavec(0.95, -0.25);
  const buben = new THREE.Group(); buben.position.set(0.95, 1.03, -0.25);
  const kotel = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 28), new THREE.MeshStandardMaterial({ color: 0xc81e2e, roughness: 0.4, metalness: 0.2 })); buben.add(kotel);
  const blana = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.005, 28), new THREE.MeshStandardMaterial({ color: 0xfff6e0, roughness: 0.9 })); blana.position.y = 0.062; buben.add(blana);
  for (const y of [-0.058, 0.058]) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.008, 8, 32), zlato); o.rotation.x = Math.PI / 2; o.position.y = y; buben.add(o); }
  const kruh = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.012, 8, 48), new THREE.MeshBasicMaterial({ color: RUZOVA, transparent: true, opacity: 0 }));
  kruh.rotation.x = Math.PI / 2; kruh.position.y = 0.08; buben.add(kruh); buben.userData.kruh = kruh;
  scene.add(buben);
  // klavír – diktát: na stanici se ťuká na zlatou notu nad pultem
  const nota = new THREE.Group(); nota.position.set(0, KLAV_Y + 0.3, KLAV_Z - 0.2);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), zlato); hl.scale.set(0.05, 0.036, 0.03); hl.rotation.z = 0.35; nota.add(hl);
  const nz = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.2), zlato); nz.position.set(0.045, 0.1, 0); nota.add(nz);
  const vl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.012), zlato); vl.position.set(0.07, 0.19, 0); vl.rotation.z = -0.5; nota.add(vl);
  scene.add(nota);
  const popisky = [
    { obj: lad, nadpis: '👂 Sluch', text: 'tóny, intervaly, akordy', akce: () => sluchKolo() },
    { obj: buben, nadpis: '👏 Rytmus', text: 'tleskej ovladači', akce: () => rytmusKolo() },
    { obj: nota, nadpis: '🎹 Diktát', text: 'melodii zahraj na klavír', akce: () => diktatKolo() },
  ];
  stanice = popisky.map((p) => {
    const c = cedule({ w: 0.42, h: 0.17, px: 512, styl: 'drevo' });
    c.position.copy(p.obj.position).add(new THREE.Vector3(0, p.obj === nota ? 0.33 : 0.42, 0));
    c.userData.nastav({ nadpis: p.nadpis, text: p.text });
    scene.add(c);
    aktivni(p.obj, p.akce, 0.22); aktivni(c, p.akce, 0.2);
    return { ...p, cedule: c };
  });
  // odchod z jeviště
  const dvere = cedule({ w: 0.36, h: 0.14, px: 384, styl: 'noc' }); dvere.position.set(1.35, 1.55, -0.1); dvere.rotation.y = -0.6;
  dvere.userData.nastav({ nadpis: '🚪 Zpět', text: 'z jeviště' }); scene.add(dvere);
  aktivni(dvere, () => konecVR(), 0.18);
  stanice.dvere = dvere;
}
function ukazStanice(ano) { stanice.forEach((s) => { s.cedule.visible = ano; if (s.nadpis.includes('Diktát')) s.obj.visible = ano; }); stojan.visible = !ano && rezim.startsWith('diktat'); }

// ---------- interaktivní objekty ----------
function aktivni(obj, akce, r = 0.12) { obj.userData.akce = akce; obj.userData.r = r; if (!interaktivni.includes(obj)) interaktivni.push(obj); }
function odeber(obj) { const i = interaktivni.indexOf(obj); if (i >= 0) interaktivni.splice(i, 1); obj.parent?.remove(obj); }
function viditelny(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function vlastnik(o) { while (o && !o.userData.akce) o = o.parent; return o; }
function zasahRay(ray) {
  const cile = [...interaktivni.filter(viditelny), ...Object.values(klavesy).map((k) => k.mesh)];
  const hit = ray.intersectObjects(cile, true).find((h) => viditelny(h.object) && vlastnik(h.object));
  return hit ? vlastnik(hit.object) : null;
}
function aktivuj(obj, i) {
  if (obj.userData.klavesa != null) { if (rezim === 'diktat') { obj.userData.akce(); vibruj(i, 0.5, 25); } return; }
  vibruj(i, 0.35, 20);
  obj.userData.akce();
}

// ---------- ovladače: paprsek + palička; tlesknutí = ovladače k sobě ----------
function postavOvladace() {
  for (let i = 0; i < 2; i++) {
    const c = renderer.xr.getController(i);
    const paprsek = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]), new THREE.LineBasicMaterial({ color: ZLATA, transparent: true, opacity: 0.7 }));
    paprsek.scale.z = 3; c.add(paprsek);
    const tecka = new THREE.Mesh(new THREE.SphereGeometry(0.01), new THREE.MeshBasicMaterial({ color: ZLATA })); tecka.visible = false; scene.add(tecka);
    c.addEventListener('selectstart', () => spoust(i));
    c.addEventListener('squeezestart', () => { if (rezim !== 'lobby') lobby(); });
    c.addEventListener('connected', (e) => { ovladace[i].zdroj = e.data; });
    scene.add(c);
    const grip = renderer.xr.getControllerGrip(i);
    const palicka = new THREE.Group();
    const nasada = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.16), new THREE.MeshStandardMaterial({ color: 0x8b5a2b }));
    nasada.rotation.x = -Math.PI / 2 - 0.5; nasada.position.set(0, -0.035, -0.07);
    const kulicka = new THREE.Mesh(new THREE.SphereGeometry(0.016), new THREE.MeshStandardMaterial({ color: i ? 0x7cc4ff : RUZOVA, emissive: i ? 0x103a50 : 0x501030 }));
    kulicka.position.set(0, -0.072, -0.14);
    palicka.add(nasada, kulicka); grip.add(palicka); scene.add(grip);
    ovladace.push({ c, grip, paprsek, tecka, kulicka, zdroj: null, cil: null, drzi: null, predY: null, dotyk: null });
  }
}
function vibruj(i, sila = 0.4, ms = 25) { const h = ovladace[i]?.zdroj?.gamepad?.hapticActuators?.[0]; if (h?.pulse) h.pulse(sila, ms); }
function spoust(i) {
  if (naTlesk && rezim === 'rytmus-nahravani') { naTlesk(); vibruj(i, 0.7, 40); return; }
  const cil = ovladace[i].cil; if (cil) aktivuj(cil, i);
}

// ---------- konfety ----------
let konfety = null;
function postavKonfety() {
  const n = 160, geo = new THREE.PlaneGeometry(0.035, 0.022);
  konfety = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n);
  konfety.userData.cast = Array.from({ length: n }, () => ({ p: new THREE.Vector3(0, -10, 0), v: new THREE.Vector3(), r: new THREE.Euler(), w: Math.random() * 6 }));
  const barvy = [0xffcf4d, 0xff7fae, 0x7cc4ff, 0x5fe08a, 0xc9a0ff].map((b) => new THREE.Color(b));
  for (let i = 0; i < n; i++) konfety.setColorAt(i, barvy[i % barvy.length]);
  konfety.frustumCulled = false; scene.add(konfety);
}
function vystrel() {
  konfety.userData.cast.forEach((c) => { c.p.set((Math.random() - 0.5) * 1.5, 3.2 + Math.random(), -1 - Math.random() * 1.5); c.v.set((Math.random() - 0.5) * 0.8, -0.3 - Math.random() * 0.5, (Math.random() - 0.5) * 0.8); });
}

// ---------------------------------------------------------------------------------------------
// Stav jeviště podle postupu
function aktualizujJeviste(plakaty = false) {
  const pl = api.J.plan(api.st, api.kurz, api.cil);
  const cilP = api.cil.cilPripravenosti || 85;
  oponaCil = Math.max(0.06, Math.min(1, pl.ted / cilP));
  const k = kolejnice.userData, x = (p) => -k.L / 2 + k.L * Math.max(0, Math.min(100, p)) / 100;
  k.vypln.scale.y = Math.max(0.001, k.L * pl.ted / 100); k.vypln.position.x = -k.L / 2 + k.L * pl.ted / 200;
  k.koule.position.x = x(pl.ted); k.start.position.x = x(pl.startPct); k.planT.position.x = x(pl.idealniTed); k.hvezda.position.set(x(cilP), 0, -0.015);
  const [sS, sT, sC] = k.stitky;
  sS.position.set(x(pl.startPct), 0.2, 0); sS.userData.nastav({ text: `start ${pl.startPct} %`, styl: 'noc' });
  sT.position.set(x(pl.ted), 0.24, 0.02); sT.userData.nastav({ text: `teď ${pl.ted} %`, styl: 'noc' });
  sC.position.set(x(cilP), 0.24, 0); sC.userData.nastav({ text: `cíl ${cilP} %`, styl: 'noc' });
  const stav = { hotovo: 'Cíl splněn – opona je dokořán!', pred: `před plánem o ${pl.rozdil} %`, vplanu: 'jdeš podle plánu', za: `za plánem o ${-pl.rozdil} % – přidej` }[pl.stav];
  k.popis.userData.nastav({ nadpis: `Do zkoušky ${pl.doZkousky} ${pl.doZkousky === 1 ? 'den' : pl.doZkousky < 5 ? 'dny' : 'dní'}`, text: `chybí ${pl.chybi} % · denně +${pl.denne} % · ${stav}`, styl: 'noc' });
  if (plakaty) obnovPlakaty();
}

function zapis(u, vysledek, info, t0) {
  api.zapisVysledek(u, vysledek, info || {});
  api.J.pridejCas(api.st, u.tid, Math.min(120000, performance.now() - t0));
  api.J.pridejXP(api.st, vysledek === 'ok' ? 10 : vysledek === 'castecne' ? 4 : 0);
  api.uloz();
  aktualizujJeviste();
}
function konecKola(nazev, ok, celkem) {
  const nove = api.J.zkontrolujPlakaty(api.st, api.kurz, api.cil);
  api.uloz();
  aktualizujJeviste(true);
  vystrel(); api.Z.znelka?.hotovo?.();
  const plak = nove.length ? ` Nový plakát: „${nove[0].nazev}“!` : '';
  otazka.userData.nastav({ nadpis: `${nazev}: ${ok} z ${celkem} 👏`, text: `Porota tleská.${plak} Vyber další stanici.`, pokyn: 'stisk boku ovladače = zpět' });
  porotaReaguje(ok >= celkem * 0.7, ok >= celkem * 0.7 ? 'Bravo! Přijďte zase.' : 'Ještě potrénujeme.');
  rezim = 'lobby'; naKlavesu = null; naTlesk = null; ukazStanice(true);
}
function konecVR() {
  beh++;
  if (nahled) { renderer.domElement.style.display = 'none'; api.poKonci(); return; }
  renderer.xr.getSession()?.end();
}

// ---------------------------------------------------------------------------------------------
// Režimy
let docasne = [];
function uklid() { docasne.forEach(odeber); docasne = []; naKlavesu = null; naTlesk = null; api.Z.zastav(); }
const pockej = (ms) => new Promise((ok) => setTimeout(ok, ms));
const cisty = (html) => String(html).replace(/<sup>1<\/sup>/g, '¹').replace(/<sup>2<\/sup>/g, '²').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

function lobby() {
  beh++; uklid(); rezim = 'lobby'; ukazStanice(true);
  const pl = api.J.plan(api.st, api.kurz, api.cil);
  otazka.userData.nastav({ nadpis: `Vítej na jevišti, ${api.cil.jmeno || 'Tomáši'}!`, text: `Připravenost ${pl.ted} % – opona se otvírá s každým zlepšením. Ťukni paličkou nebo paprskem na stanici.`, pokyn: '👂 sluch · 👏 rytmus · 🎹 diktát' });
}

// výběr dovednosti: slabší častěji
function vyberZ(pary) {
  const v = pary.map(([tid, did]) => 1.15 - api.J.skoreDovednosti(api.J.tema(api.st, tid).dov[did]));
  let r = Math.random() * v.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pary.length; i++) { r -= v[i]; if (r <= 0) return pary[i]; }
  return pary[pary.length - 1];
}
function uloha(pary, filtr, nedavne) {
  for (let pokus = 0; pokus < 12; pokus++) {
    const [tid, did] = vyberZ(pary);
    const t = api.kurz.tema(tid), d = t?.dovednosti.find((x) => x.id === did);
    if (!d) continue;
    const u = api.vytvorUlohu(t, d, api.data, nedavne);
    if (filtr(u)) { nedavne.add(u.klic); return u; }
  }
  return null;
}

// ----- sluch: lucerny s odpověďmi -----
const SLUCH = [['sluch', 'vyssi'], ['sluch', 'pocet'], ['sluch', 'tonorod'], ['sluch', 'intervaly'], ['stupnice', 'sluch'], ['kvintakordy', 'sluch'], ['kvintakordy', 'sluch4'], ['septakord', 'sluch'], ['diktat', 'smer']];
async function sluchKolo() {
  const muj = ++beh; uklid(); rezim = 'sluch'; ukazStanice(false);
  const nedavne = new Set(); let ok = 0; const N = 8;
  for (let i = 0; i < N; i++) {
    const u = uloha(SLUCH, (x) => x.typ === 'volba' && !x.svgMoznosti && !x.notyHTML && x.zvuk && x.moznosti.length <= 6, nedavne);
    if (!u) break;
    const v = await sluchUloha(u, muj, i, N);
    if (muj !== beh) return;
    if (v === 'ok') ok++;
  }
  if (muj === beh) { uklid(); konecKola('Sluch', ok, N); }
}
function sluchUloha(u, muj, i, N) {
  return new Promise((hotovo) => {
    const t0 = performance.now();
    otazka.userData.nastav({ nadpis: `Sluch ${i + 1}/${N}`, text: cisty(u.zadani), pokyn: '🔊 = přehrát znovu' });
    const hraj = () => api.hrajZvuk(u.zvuk);
    setTimeout(() => { if (muj === beh) hraj(); }, 500);
    // reproduktor (přehrát znovu)
    const repro = new THREE.Group(); repro.position.set(0.62, 1.62, -1.1);
    const trychtyr = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 24, 1, true), new THREE.MeshStandardMaterial({ color: ZLATA, metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide }));
    trychtyr.rotation.x = -Math.PI / 2; repro.add(trychtyr);
    const c = cedule({ w: 0.22, h: 0.08, px: 256, styl: 'noc' }); c.position.y = -0.11; c.userData.nastav({ text: '🔊 znovu' }); repro.add(c);
    scene.add(repro); docasne.push(repro); aktivni(repro, hraj, 0.13);
    // lucerny v oblouku
    const n = u.moznosti.length, lucerny = [];
    let pokus = 1, konec = false;
    u.moznosti.forEach((m, j) => {
      const a = (j - (n - 1) / 2) * (n > 4 ? 0.36 : 0.42);
      const g = new THREE.Group(); g.position.set(Math.sin(a) * 0.8, 1.22 + (n > 3 ? (j % 2) * 0.17 : 0), -Math.cos(a) * 0.8 + 0.05); g.lookAt(0, 1.4, 0.3);
      const mat = new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffa040, emissiveIntensity: 0.6, roughness: 0.3 });
      const koule = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), mat); g.add(koule);
      const vicko = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.03, 12), new THREE.MeshStandardMaterial({ color: 0x3a2010, metalness: 0.5 })); vicko.position.y = 0.065; g.add(vicko);
      const st = cedule({ w: 0.27, h: 0.1, px: 512, styl: 'pergamen' }); st.position.y = 0.13; st.userData.nastav({ text: cisty(m), velikost: 0.42 }); g.add(st);
      g.userData.faze = Math.random() * 6; g.userData.zakladY = g.position.y;
      scene.add(g); docasne.push(g); lucerny.push({ g, mat, st });
      aktivni(g, () => vyber(j), 0.13);
    });
    const vyber = (j) => {
      if (konec || muj !== beh) return;
      const L = lucerny[j];
      if (j === u.spravne) {
        konec = true;
        L.mat.emissive.setHex(0x30c060); L.mat.color.setHex(0x9effc0);
        const v = pokus === 1 ? 'ok' : 'castecne';
        zapis(u, v, { odpoved: cisty(u.moznosti[j]), spravne: cisty(u.moznosti[u.spravne]) }, t0);
        api.Z.znelka?.dobre?.(); porotaReaguje(true);
        setTimeout(() => { lucerny.forEach((x) => odeber(x.g)); odeber(repro); hotovo(v); }, 1500);
        return;
      }
      L.mat.emissive.setHex(0x801020); L.mat.color.setHex(0xff8090); L.g.userData.akce = () => {};
      api.Z.znelka?.spatne?.();
      if (pokus === 1 && n > 2) { pokus = 2; porotaReaguje(false, 'Ještě jednou poslouchej…'); setTimeout(() => { if (!konec && muj === beh) hraj(); }, 700); return; }
      konec = true;
      const S = lucerny[u.spravne]; S.mat.emissive.setHex(0x30c060); S.mat.color.setHex(0x9effc0);
      zapis(u, 'spatne', { odpoved: cisty(u.moznosti[j]), spravne: cisty(u.moznosti[u.spravne]) }, t0);
      porotaReaguje(false);
      otazka.userData.nastav({ nadpis: 'Správně bylo:', text: cisty(u.moznosti[u.spravne]) + (u.kroky?.length ? ' – ' + cisty(u.kroky[0]) : ''), pokyn: 'poslechni si to ještě jednou' });
      setTimeout(() => { if (muj === beh) hraj(); }, 400);
      setTimeout(() => { lucerny.forEach((x) => odeber(x.g)); odeber(repro); hotovo('spatne'); }, 3600);
    };
  });
}

// ----- rytmus: poslechni a zatleskej (ovladače k sobě nebo spoušť) -----
async function rytmusKolo() {
  const muj = ++beh; uklid(); rezim = 'rytmus'; ukazStanice(false);
  const nedavne = new Set(); let ok = 0; const N = 5;
  for (let i = 0; i < N; i++) {
    const u = uloha([['rytmus', 'opakuj']], (x) => x.typ === 'tap', nedavne);
    if (!u) break;
    const v = await rytmusUloha(u, muj, i, N);
    if (muj !== beh) return;
    if (v === 'ok') ok++;
  }
  if (muj === beh) { uklid(); konecKola('Rytmus', ok, N); }
}
async function rytmusUloha(u, muj, i, N) {
  const t0 = performance.now();
  const doba = 60 / u.tempo, nTaktu = { '2/4': 2, '3/4': 3, '4/4': 4 }[u.takt] || 4;
  const pocet = u.delky.filter((d) => d > 0).length, celkem = u.delky.reduce((a, d) => a + Math.abs(d), 0);
  const buben = stanice[1].obj, kruh = buben.userData.kruh;
  // časová osa v prostoru
  const osa = new THREE.Group(); osa.position.set(0, 1.42, -1.0); scene.add(osa); docasne.push(osa);
  const lista = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.01, 0.01), new THREE.MeshBasicMaterial({ color: 0x8a6a7a })); osa.add(lista);
  const vysledek = async (pokus) => {
    while (osa.children.length > 1) osa.remove(osa.children[1]);
    otazka.userData.nastav({ nadpis: `Rytmus ${i + 1}/${N} · ${u.takt}`, text: pokus === 1 ? 'Poslouchej dvoutaktí…' : 'Poslouchej ještě jednou…', pokyn: 'pak tleskej: ovladače k sobě nebo spoušť' });
    rezim = 'rytmus';
    await pockej(500); if (muj !== beh) return null;
    const r = api.Z.hrajRytmus(u.delky, { tempo: u.tempo, odpocet: nTaktu });
    await pockej((r.delka + doba) * 1000); if (muj !== beh) return null;
    const odp = api.Z.odpocitej(nTaktu, u.tempo);
    const tStart = performance.now() + odp * 1000; const casy = [];
    for (let k = 0; k < nTaktu; k++) setTimeout(() => { if (muj === beh) otazka.userData.nastav({ nadpis: `${k + 1}…`, text: 'připrav ruce', pokyn: '' }); }, k * doba * 1000);
    setTimeout(() => { if (muj === beh) otazka.userData.nastav({ nadpis: '👏 Teď!', text: `${pocet} tlesknutí`, pokyn: '' }); }, odp * 1000);
    rezim = 'rytmus-nahravani';
    return new Promise((hotovo) => {
      let konecT;
      const vyhodnot = () => {
        if (rezim !== 'rytmus-nahravani') return;
        rezim = 'rytmus'; naTlesk = null; clearTimeout(konecT);
        hotovo(api.zkontrolujTap(u, casy));
      };
      naTlesk = () => {
        const t = performance.now() - tStart;
        if (t < -doba * 400) return;
        casy.push(t); api.Z.tlesk(0, 0.7);
        kruh.material.opacity = 1; kruh.scale.setScalar(1);
        const tecka = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), new THREE.MeshBasicMaterial({ color: ZLATA }));
        tecka.position.x = -0.5 + Math.max(0, Math.min(1, t / ((celkem + 0.5) * doba * 1000))); osa.add(tecka);
        if (casy.length >= pocet) { clearTimeout(konecT); konecT = setTimeout(vyhodnot, 350); }
      };
      konecT = setTimeout(vyhodnot, (odp + (celkem + 2) * doba) * 1000);
    });
  };
  for (let pokus = 1; pokus <= 2; pokus++) {
    const v = await vysledek(pokus);
    if (!v || muj !== beh) return null;
    // přepočet teček podle nalezeného tempa a správné rysky
    while (osa.children.length > 1) osa.remove(osa.children[1]);
    const b = v.b || doba * 1000, a = v.a || 0, max = celkem * b + 400, x = (t) => -0.55 + 1.1 * (t - a + 200) / max;
    (v.ocek || []).forEach((d) => { const r = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.1, 0.008), new THREE.MeshBasicMaterial({ color: 0xffffff })); r.position.x = x(a + d * b); osa.add(r); });
    (v.casy || []).forEach((t, k) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), new THREE.MeshBasicMaterial({ color: (v.spatne || []).includes(k) ? 0xff6b7a : v.ok ? 0x5fe08a : ZLATA })); s.position.x = x(t); osa.add(s); });
    if (v.ok) {
      const vys = pokus === 1 ? 'ok' : 'castecne';
      zapis(u, vys, { odpoved: `${v.casy.length} tlesknutí` }, t0);
      api.Z.znelka?.dobre?.(); porotaReaguje(true);
      otazka.userData.nastav({ nadpis: 'Přesně v rytmu!', text: 'Bílé rysky = správně, zelené tečky = tvoje tlesknutí.', pokyn: '' });
      await pockej(2200); odeber(osa); return vys;
    }
    porotaReaguje(false, v.zprava);
    otazka.userData.nastav({ nadpis: pokus === 1 ? 'Skoro…' : 'Tentokrát ne', text: v.zprava, pokyn: pokus === 1 ? 'zkusíme to ještě jednou' : '' });
    await pockej(2600); if (muj !== beh) return null;
  }
  zapis(u, 'spatne', { odpoved: 'rytmus nesedí', spravne: '' }, t0);
  odeber(osa);
  return 'spatne';
}

// ----- diktát: melodie na 3D klavír, noty na pultu -----
async function diktatKolo() {
  const muj = ++beh; uklid(); rezim = 'diktat-cekani'; ukazStanice(false); stojan.visible = true;
  const nedavne = new Set(); let ok = 0; const N = 4;
  for (let i = 0; i < N; i++) {
    const u = uloha([['diktat', 'kratky'], ['diktat', 'dlouhy']], (x) => x.typ === 'diktat', nedavne);
    if (!u) break;
    const v = await diktatUloha(u, muj, i, N);
    if (muj !== beh) return;
    if (v === 'ok') ok++;
  }
  kresliOsnovu3D();
  if (muj === beh) { uklid(); konecKola('Diktát', ok, N); }
}
function tlacitko3D(text, x, akce) {
  const c = cedule({ w: 0.2, h: 0.08, px: 256, styl: 'drevo' });
  c.position.set(x, KLAV_Y + 0.08, KLAV_Z + 0.16); c.rotation.x = -0.9;
  c.userData.nastav({ text }); scene.add(c); docasne.push(c); aktivni(c, akce, 0.08);
  return c;
}
function diktatUloha(u, muj, i, N) {
  return new Promise((hotovo) => {
    const t0 = performance.now();
    const prvni = u.melodie[0].ton, ocek = u.melodie.map((x) => x.ton);
    let zahrane = [prvni], pokus = 1, konec = false;
    const kresli = (barvy, duchove) => kresliOsnovu3D({ predz: u.predz, tony: zahrane.map((m) => (typeof m === 'number' ? tonZMidi(m, u.predz) : m)), barvy, duchove });
    const zadani = () => otazka.userData.nastav({ nadpis: `Diktát ${i + 1}/${N} · ${cisty(u.zadani).match(/Tónina ([^,]+),/)?.[1] || ''}`, text: `${ocek.length} tónů. První je zapsaný – zbytek zahraj paličkami na klavír.`, pokyn: '▶ přehrát · ⌫ zpět · ✓ hotovo' });
    zadani(); kresli();
    const hraj = () => api.hrajZvuk(u.zvuk);
    setTimeout(() => { if (muj === beh) hraj(); }, 600);
    rezim = 'diktat';
    naKlavesu = (m) => {
      if (konec || muj !== beh) return;
      stiskniKlavesu(m);
      if (zahrane.length < ocek.length) { zahrane.push(m); kresli(); }
    };
    const midiZahrane = () => zahrane.map((m, j) => (j === 0 ? midiTonu(prvni) : m));
    const tl = [
      tlacitko3D('▶ přehrát', -0.26, hraj),
      tlacitko3D('⌫ zpět', 0, () => { if (!konec && zahrane.length > 1) { zahrane.pop(); kresli(); } }),
      tlacitko3D('✓ hotovo', 0.26, () => {
        if (konec || muj !== beh) return;
        if (zahrane.length < ocek.length) { otazka.userData.nastav({ nadpis: 'Ještě chybí tóny', text: `Melodie má ${ocek.length} tónů, máš ${zahrane.length}.`, pokyn: '' }); setTimeout(zadani, 1800); return; }
        const v = api.zkontrolujDiktat(u, midiZahrane());
        if (v.ok) {
          konec = true;
          const vys = pokus === 1 ? 'ok' : 'castecne';
          kresli(zahrane.map(() => 0x2a9a50));
          zapis(u, vys, { odpoved: 'melodie' }, t0); api.Z.znelka?.dobre?.(); porotaReaguje(true);
          otazka.userData.nastav({ nadpis: 'Přesně!', text: 'Takhle se píše diktát.', pokyn: '' });
          setTimeout(() => { tl.forEach(odeber); hotovo(vys); }, 2200);
          return;
        }
        const barvy = zahrane.map((_, j) => ((v.spatne || []).includes(j) ? 0xd0303a : 0x2a9a50));
        if (pokus === 1) {
          pokus = 2; kresli(barvy);
          porotaReaguje(false, v.zprava);
          otazka.userData.nastav({ nadpis: 'Ještě ne', text: `${v.zprava} Červené noty oprav: ⌫ a zahraj znovu.`, pokyn: '▶ přehrát · ⌫ zpět · ✓ hotovo' });
          return;
        }
        konec = true;
        kresli(barvy, ocek.map((t, j) => ((v.spatne || []).includes(j) ? t : null)));
        zapis(u, 'spatne', { odpoved: 'melodie', spravne: cisty(u.kroky?.[0] || '') }, t0); porotaReaguje(false);
        otazka.userData.nastav({ nadpis: 'Správně bylo (zlaté noty):', text: cisty(u.kroky?.[0] || ''), pokyn: 'poslechni si ji ještě jednou' });
        setTimeout(() => { if (muj === beh) hraj(); }, 500);
        setTimeout(() => { tl.forEach(odeber); hotovo('spatne'); }, 5200);
      }),
    ];
  });
}
function midiTonu(t) { return 12 * (t.o + 4) + [0, 2, 4, 5, 7, 9, 11][t.l] + t.a; }

// ---------------------------------------------------------------------------------------------
// Snímek
const ray = new THREE.Raycaster(), mat4 = new THREE.Matrix4(), v = new THREE.Vector3(), lok = new THREE.Vector3();
const pozice = [new THREE.Vector3(), new THREE.Vector3()]; let predVzdal = 1, posledniTlesk = 0;
let predT = performance.now();
function snimek() {
  const ted = performance.now(), dt = Math.min(0.05, (ted - predT) / 1000); predT = ted;
  // opona
  for (const [o, s] of [[oponaL, -1], [oponaP, 1]]) {
    const cil = s * (1.8 + oponaCil * 2.9);
    o.position.x += (cil - o.position.x) * Math.min(1, dt * 1.5);
  }
  // porota: kývání a bubliny
  poroci.forEach((p) => {
    if (p.bublina.visible && ted > p.skryjV) p.bublina.visible = false;
    const t = (ted - (p.kyvT || 0)) / 1000;
    if (t < 1.2) { if (p.kyv > 0) p.hlava.rotation.x = Math.sin(t * 14) * 0.18 * (1.2 - t); else p.hlava.rotation.y = Math.sin(t * 12) * 0.3 * (1.2 - t); }
    else { p.hlava.rotation.x *= 0.9; p.hlava.rotation.y *= 0.9; }
  });
  // lucerny se pohupují
  docasne.forEach((g) => { if (g.userData.zakladY != null) g.position.y = g.userData.zakladY + Math.sin(ted / 600 + g.userData.faze) * 0.012; });
  // kruh kolem bubnu dozní
  const kruh = stanice[1]?.obj.userData.kruh;
  if (kruh && kruh.material.opacity > 0) { kruh.material.opacity = Math.max(0, kruh.material.opacity - dt * 3); kruh.scale.multiplyScalar(1 + dt * 0.8); }
  // hvězda cíle se točí, koule teď pulzuje
  const k = kolejnice.userData; k.hvezda.rotation.y += dt; k.koule.scale.setScalar(1 + Math.sin(ted / 300) * 0.08);
  // konfety
  if (konfety) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    konfety.userData.cast.forEach((c, i) => {
      if (c.p.y > -1) { c.v.y -= dt * 0.5; c.v.multiplyScalar(0.99); c.p.addScaledVector(c.v, dt); c.r.x += dt * c.w; c.r.y += dt * c.w * 0.7; }
      q.setFromEuler(c.r); m.compose(c.p, q, v.set(1, 1, 1)); konfety.setMatrixAt(i, m);
    });
    konfety.instanceMatrix.needsUpdate = true;
  }
  if (renderer.xr.isPresenting) ovladaceSnimek();
  renderer.render(scene, camera);
}
function ovladaceSnimek() {
  const cileKlaves = Object.values(klavesy).map((q) => q.mesh);
  ovladace.forEach((o, i) => {
    // paprsek
    mat4.identity().extractRotation(o.c.matrixWorld);
    ray.ray.origin.setFromMatrixPosition(o.c.matrixWorld);
    ray.ray.direction.set(0, 0, -1).applyMatrix4(mat4);
    const cile = [...interaktivni.filter(viditelny), ...(rezim === 'diktat' ? cileKlaves : [])];
    const hit = ray.intersectObjects(cile, true).find((h) => viditelny(h.object) && vlastnik(h.object));
    o.cil = null; o.tecka.visible = false; o.paprsek.scale.z = 3;
    if (hit) { o.paprsek.scale.z = hit.distance; o.tecka.visible = true; o.tecka.position.copy(hit.point); o.cil = vlastnik(hit.object); }
    o.paprsek.visible = rezim !== 'rytmus-nahravani';
    // palička: dotyk objektu
    o.kulicka.getWorldPosition(v); pozice[i].copy(v);
    let dotyk = null;
    for (const obj of interaktivni) {
      if (!viditelny(obj)) continue;
      obj.getWorldPosition(lok);
      if (lok.distanceTo(v) < (obj.userData.r || 0.1)) { dotyk = obj; break; }
    }
    if (dotyk && dotyk !== o.dotyk) aktivuj(dotyk, i);
    o.dotyk = dotyk;
    // palička: ťuknutí shora do klávesy (jen v diktátu)
    if (rezim !== 'diktat') { o.predY = null; return; }
    kbd.worldToLocal(lok.copy(v));
    let zasah = null;
    for (const [m, q] of Object.entries(klavesy)) {
      if (Math.abs(lok.x - q.x) < q.sirka / 2 && Math.abs(lok.z - q.z) < q.hloubka / 2) {
        if (q.cerna) { zasah = { m: +m, q }; break; }
        if (!zasah) zasah = { m: +m, q };
      }
    }
    const povrch = zasah ? zasah.q.zakl + zasah.q.pul + 0.012 : null;
    if (o.drzi !== null && (!zasah || zasah.m !== o.drzi || lok.y > povrch + 0.012)) o.drzi = null;
    if (zasah && o.drzi === null && lok.y <= povrch && o.predY !== null && o.predY > povrch - 0.004) {
      o.drzi = zasah.m; naKlavesu?.(zasah.m); vibruj(i, 0.6, 30);
    }
    o.predY = zasah ? lok.y : null;
  });
  // tlesknutí: kuličky paliček se k sobě přiblíží
  const d = pozice[0].distanceTo(pozice[1]);
  if (rezim === 'rytmus-nahravani' && d < 0.1 && predVzdal >= 0.1 && performance.now() - posledniTlesk > 120) {
    posledniTlesk = performance.now(); naTlesk?.(); vibruj(0, 0.8, 40); vibruj(1, 0.8, 40);
  }
  predVzdal = d;
}
