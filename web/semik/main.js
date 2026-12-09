// Šemík – pověst o Horymírovi a jeho koni, kterou dítě prožije ve 3D (Quest přes WebXR, i na PC a tabletu).
// Tady je „režisér“: renderer, hráč (kamera), ovládání, titulky, výběr předmětů a API R, kterým se píše příběh
// (pribeh.js). Celý zážitek je 3D scéna; na PC/tabletu se rozhlíží tažením a klepe se na předměty,
// ve VR se míří paprskem z ovladače a mačká spoušť.
import * as THREE from '../three.module.min.js';
import { postavSvet } from './svet.js';
import { animujCloveka, animujKone, SEDLO, KAMERA } from './postavy.js';
import { cedule } from './text3d.js';
import * as Z from './zvuk.js';
const RADOVE = ['', 'První', 'Druhá', 'Třetí', 'Čtvrtá', 'Pátá', 'Šestá', 'Sedmá', 'Osmá', 'Devátá', 'Desátá'];
import { KAPITOLY, vytvorHerce } from './pribeh.js';
import { nactiKone, oblecKone } from './kun3d.js';
import { nactiModely, oblecCloveka, oblecKostrou } from './modely.js';

const q = new URLSearchParams(location.search);
const RYCHLE = q.has('rychle') ? Number(q.get('rychle')) || 6 : 1; // jen pro testy: zrychlí čas
const AUTO = q.has('auto');                                          // jen pro testy: sám kliká a odpovídá
const KLIC = 'semik-v1';
let maVR = false; // prohlížeč umí immersive-vr (Quest)
const ulozeno = (() => { try { return JSON.parse(localStorage.getItem(KLIC)) || {}; } catch { return {}; } })();
const uloz = () => { try { localStorage.setItem(KLIC, JSON.stringify(ulozeno)); } catch { /* nic */ } };
ulozeno.podkovy ??= {}; ulozeno.hotovo ??= 0;

// ---------- renderer, scéna, hráč ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.xr.enabled = true;
renderer.xr.setFoveation?.(1);
document.getElementById('scena').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.05, 1500);
const hrac = new THREE.Group(); hrac.add(camera); scene.add(hrac);
const S = postavSvet(scene);
const H = vytvorHerce(scene);
// realistický Šemík se stahuje na pozadí; než dorazí, je tu kůň z tvarů
let kunStav = '';
const nacteno = { kun: 0, modely: 0 };
const ukazNacitani = () => {
  const k = (nacteno.kun * 4.2 + nacteno.modely * 5.6) / 9.8;
  kunStav = k < 1 ? `Načítám Šemíka a 3D modely… ${Math.round(k * 100)} %` : '';
  const e = document.getElementById('kunInfo'); if (e) e.textContent = kunStav;
};
const kunHotov = nactiKone((k) => { nacteno.kun = k; ukazNacitani(); })
  .then((gl) => { oblecKone(H.semik, gl); return true; })
  .catch(() => false)
  .finally(() => { nacteno.kun = 1; ukazNacitani(); });
// další modely (předměty, palisáda, stromy, kníže, stráž); dokud nedorazí, jsou tu věci z tvarů
const MODELY = ['kosik', 'sudy', 'vuz', 'pluh', 'kmeny', 'chalupa', 'trun', 'louc', 'truhla', 'smrk', 'brizy', 'duby', 'knize', 'straz', 'horymir', 'sedlak', 'selka'];
const modelyHotovy = nactiModely(MODELY, (k) => { nacteno.modely = k; ukazNacitani(); })
  .then((M) => {
    const ok = S.osadModely(M);
    const obleč = (k, herci, o) => { if (!M[k]) return; try { for (const h of herci) oblecCloveka(h, M[k], o); ok.push(k); } catch (e) { console.warn('Postava z modelu se nepovedla:', k, e); } };
    // kníže stojí před trůnem (model nemá animaci sezení); stráže dýchají a rozhlížejí se
    obleč('knize', [H.knize], { vyska: 1.85, otoc: 0.6, klipy: { stoj: ['FIGHTIDLE_Root', 0.6], chuze: ['WALK_player_Root'], beh: ['run_player_Root'] }, dopredu: { trun: 0.9 } });
    obleč('straz', H.strazci, { vyska: 1.9, otoc: Math.PI, klipy: { stoj: ['mixamo.com'] } });
    // Horymír: realistický muž ve vlněné tunice; model má jen běh, pózy (chůze, jízda v sedle, klečení…) se skládají z kostí
    const kostrou = (k, h, o) => { if (!M[k]) return; try { oblecKostrou(h, M[k], { otoc: Math.PI, ...o }); ok.includes(k) || ok.push(k); } catch (e) { console.warn('Postava z modelu se nepovedla:', k, e); } };
    kostrou('horymir', H.horymir, { vyska: 1.7 });
    // sedláci a havíři: stejní realističtí lidé, pózy z kostí; havíři v tmavé tunice a bílé kápi (horníci z Březových Hor)
    kostrou('sedlak', H.sedlak, { vyska: 1.72, cepice: { posun: [0, -0.15, 0.01] } });
    kostrou('selka', H.selka, { vyska: 1.6 });
    H.haviri.forEach((h, i) => kostrou(i % 2 ? 'sedlak' : 'horymir', h, { vyska: 1.66 + i * 0.04, barvy: { Tunic: [0x5a5a62, 0x4a4a50, 0x66625a, 0x505058][i] }, cepice: { mira: 0.8, posun: [0, -0.1, 0.0] } }));
    H.lide.forEach((h, i) => kostrou(i % 2 ? 'selka' : 'sedlak', h, { vyska: i % 2 ? 1.58 : 1.7 + i * 0.02, barvy: { Tunic: [0xffffff, 0xd8c8a8, 0xc8b898, 0xe8d0b0][i] }, }));
    kostrou('sedlak', H.posel, { vyska: 1.74, barvy: { Tunic: 0x9ac08a }, cepice: { posun: [0, -0.15, 0.01] } });
    window.__semik && (window.__semik.modely = ok); return ok;
  })
  .catch((e) => { console.warn('Modely se nenačetly', e); return []; })
  .finally(() => { nacteno.modely = 1; ukazNacitani(); });
const herci = Object.values(H).flatMap((h) => (Array.isArray(h) ? h : [h]));
const VYSKA_OCI = 1.35;           // dítě
let pcYaw = 0, pcPitch = 0;
const veVR = () => renderer.xr.isPresenting;

addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

// zatmívání (koule kolem hlavy, funguje i ve VR) a tunel proti nevolnosti při jízdě
const zatmeni = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide, transparent: true, opacity: 1, depthTest: false, depthWrite: false, fog: false }));
zatmeni.renderOrder = 999; camera.add(zatmeni);
const tunelTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 28, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const tunel = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: tunelTex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
tunel.position.z = -0.2; tunel.renderOrder = 998; camera.add(tunel);
// mrknutí při otočení po krocích (ve VR na koni)
const mrk = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
mrk.renderOrder = 997; camera.add(mrk);

// titulky ve VR: pergamen pod pohledem, líně sleduje natočení hlavy
const hud = new THREE.Group(); hrac.add(hud); // jede s hráčem (i na koni), jinak by při jízdě ujížděl a skákal
const titulek3d = cedule({ w: 1.25, h: 0.4, styl: 'pergamen', vzdy: true }); hud.add(titulek3d); hud.visible = false;

// ---------- HTML vrstva (menu, titulky na PC) ----------
const $ = (s) => document.querySelector(s);
const elTit = $('#titulky'), elKdo = $('#titulky .kdo'), elText = $('#titulky .text'), elPokyn = $('#titulky .pokyn');
const elNadpis = $('#nadpis');

let titulekStav = null;
function ukazTitulek(o) {
  titulekStav = o;
  if (!o) { elTit.classList.add('skryte'); hud.visible = false; return; }
  elTit.classList.remove('skryte');
  elTit.dataset.styl = o.styl || '';
  elKdo.textContent = o.kdo || ''; elKdo.style.display = o.kdo ? '' : 'none';
  elText.textContent = o.text || '';
  elPokyn.textContent = o.pokyn ? (veVR() ? o.pokyn.vr : o.pokyn.pc) : '';
  titulek3d.userData.nastav({ nadpis: o.kdo, text: o.text, pokyn: o.pokyn ? o.pokyn.vr : '', styl: o.styl });
  hud.visible = veVR();
}
const POKYN_DAL = { pc: '▶ Dál (klepni nebo mezerník)', vr: '▶ spoušť = dál' };

// ---------- čas, tweeny, rušení ----------
const ZRUSENO = Symbol('zruseno');
let token = 0;
const casovace = [], tweeny = [];
function zrusitelne(fn) {
  const muj = token;
  return new Promise((ok, ko) => { fn((v) => (muj === token ? ok(v) : ko(ZRUSENO)), ko); });
}
const cekej = (s) => zrusitelne((ok) => casovace.push({ t: s, ok, tok: token }));
function tween(s, fn, ease = (k) => k) {
  return zrusitelne((ok) => tweeny.push({ t: 0, d: Math.max(0.0001, s), fn, ease, ok, tok: token }));
}
const hladce = (k) => k * k * (3 - 2 * k);

// ---------- čekání na hráče ----------
let cekani = null;        // { typ: 'dal'|'klik'|'volba', cile, ok }
const vybiratelne = () => (cekani?.cile || []);
function vyber(cil) {
  if (!cekani) return;
  if (cekani.typ === 'dal') { const c = cekani; cekani = null; Z.zvuk.klik(); c.ok(); return; }
  if (cil) { const c = cekani; cekani = null; c.ok(cil); }
  else if (cekani.typ === 'klik') { napovedaSipkou(); }
}
function najdiCil(ray) {
  const cile = vybiratelne(); if (!cile.length) return null;
  const zasahy = ray.intersectObjects(cile, true);
  for (const z of zasahy) {
    let o = z.object;
    while (o && !cile.includes(o)) o = o.parent;
    if (o && o.visible !== false) return o;
  }
  return null;
}

// šipka nad cílem
const sipka = new THREE.Group(); scene.add(sipka); sipka.visible = false;
{
  const zlata = new THREE.MeshBasicMaterial({ color: 0xffc93c, fog: false });
  const k = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 12), zlata); k.rotation.x = Math.PI; sipka.add(k);
  const kr = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 6, 24), zlata); kr.rotation.x = Math.PI / 2; kr.position.y = 0.35; sipka.add(kr);
}
let sipkaCil = null, sipkaTrhnuti = 0;
function napovedaSipkou() { sipkaTrhnuti = 1; }
const box3 = new THREE.Box3();

// ---------- ovládání PC / tablet ----------
const el = renderer.domElement;
let tah = null, mys = new THREE.Vector2(9, 9), mysAktivni = false, kartacTah = null;
el.addEventListener('pointerdown', (e) => {
  tah = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, pohyb: 0 }; el.setPointerCapture(e.pointerId);
  mys.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  if (kartacTah) { const rc = new THREE.Raycaster(); rc.setFromCamera(mys, camera); tah.kartac = rc.intersectObject(kartacTah, false).length > 0; } // drhnutí koně neotáčí pohledem
});
el.addEventListener('pointermove', (e) => {
  mys.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); mysAktivni = e.pointerType === 'mouse';
  if (!tah || tah.kartac) return;
  const dx = e.clientX - tah.x, dy = e.clientY - tah.y; tah.x = e.clientX; tah.y = e.clientY; tah.pohyb += Math.abs(dx) + Math.abs(dy);
  const k = e.pointerType === 'touch' ? 0.006 : 0.005;
  pcYaw += dx * k; pcPitch = Math.max(-1.2, Math.min(1.2, pcPitch + dy * k));
  if (tah.pohyb > 30) $('#rozhlizeni')?.classList.add('skryte');
});
el.addEventListener('pointerup', (e) => {
  if (tah && tah.pohyb < 12) {
    mys.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(mys, camera);
    vyber(najdiCil(rc));
  }
  tah = null;
});
addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'Enter') { if (cekani?.typ === 'dal') { e.preventDefault(); vyber(null); } }
  if (e.code === 'ArrowLeft') pcYaw += 0.15; if (e.code === 'ArrowRight') pcYaw -= 0.15;
  if (e.code === 'ArrowUp') pcPitch = Math.min(1.2, pcPitch + 0.1); if (e.code === 'ArrowDown') pcPitch = Math.max(-1.2, pcPitch - 0.1);
  if (e.code === 'Escape' && hraBezi) doMenu();
});

// chůze na tabletu (páčka vlevo dole) a na počítači (W A S D): stejně jako levá páčka ve VR
const packa = { x: 0, y: 0, id: null, klavesy: new Set() };
{
  const p = $('#packa'), knofl = p.querySelector('.knofl');
  const posun = (e) => {
    const r = p.getBoundingClientRect(), R = r.width / 2;
    let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; }
    packa.x = x; packa.y = y; knofl.style.transform = `translate(${x * R * 0.6}px, ${y * R * 0.6}px)`;
  };
  p.addEventListener('pointerdown', (e) => { e.stopPropagation(); packa.id = e.pointerId; p.setPointerCapture(e.pointerId); posun(e); $('#rozhlizeni')?.classList.add('skryte'); });
  p.addEventListener('pointermove', (e) => { if (e.pointerId === packa.id) posun(e); });
  const pust = (e) => { if (e.pointerId !== packa.id) return; packa.id = null; packa.x = packa.y = 0; knofl.style.transform = ''; };
  p.addEventListener('pointerup', pust); p.addEventListener('pointercancel', pust);
  const KL = { KeyW: 1, KeyA: 1, KeyS: 1, KeyD: 1 };
  addEventListener('keydown', (e) => { if (KL[e.code]) packa.klavesy.add(e.code); });
  addEventListener('keyup', (e) => packa.klavesy.delete(e.code));
  addEventListener('blur', () => packa.klavesy.clear());
}
function chodPesky(x, y, dt) { // x vpravo, y dopředu záporně (jako osy páčky)
  const e = new THREE.Euler().setFromQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()), 'YXZ');
  const vpred = new THREE.Vector3(-Math.sin(e.y), 0, -Math.cos(e.y)), vpravo = new THREE.Vector3(Math.cos(e.y), 0, -Math.sin(e.y));
  hrac.position.addScaledVector(vpred, -y * 1.4 * dt).addScaledVector(vpravo, x * 1.4 * dt);
  const od = new THREE.Vector3(hrac.position.x - kotva.x, 0, hrac.position.z - kotva.z);
  if (od.length() > 12) { od.setLength(12); hrac.position.x = kotva.x + od.x; hrac.position.z = kotva.z + od.z; }
}

// ---------- ovládání VR ----------
const ovladace = [];
for (let i = 0; i < 2; i++) {
  const c = renderer.xr.getController(i);
  const paprsek = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1)]), new THREE.LineBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.8 }));
  paprsek.scale.z = 6; c.add(paprsek);
  c.addEventListener('selectstart', () => { const rc = paprsekZ(c); vyber(najdiCil(rc)); vibruj(i); });
  c.addEventListener('squeezestart', () => { if (cekani?.typ === 'dal') vyber(null); });
  c.addEventListener('connected', (e) => { ovladace[i].zdroj = e.data; });
  hrac.add(c);
  const grip = renderer.xr.getControllerGrip(i);
  const ruka = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf0c8a0, roughness: 0.7 }));
  grip.add(ruka); hrac.add(grip);
  ovladace.push({ c, paprsek, zdroj: null });
}
function paprsekZ(c) {
  const rc = new THREE.Raycaster(); const m = new THREE.Matrix4().extractRotation(c.matrixWorld);
  rc.ray.origin.setFromMatrixPosition(c.matrixWorld); rc.ray.direction.set(0, 0, -1).applyMatrix4(m); rc.far = 60;
  return rc;
}
function vibruj(i, sila = 0.3, ms = 30) { ovladace[i]?.zdroj?.gamepad?.hapticActuators?.[0]?.pulse?.(sila, ms); }

// ---------- hráč: kde stojí, na koni ----------
let jizda = null;            // { kun, vpredu }
let vrZakladVysky = null;
function kamDivat(od, na) { return Math.atan2(-(na.x - od.x), -(na.z - od.z)); }
function hlavaYaw() {
  if (!veVR()) return 0;
  const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ'); return e.y;
}
const kotva = new THREE.Vector3();
function postavHrace(pos, divatSeNa) {
  jizda = null;
  hrac.position.copy(pos); kotva.copy(pos);
  const yaw = divatSeNa ? kamDivat(pos, divatSeNa) : hrac.rotation.y;
  hrac.rotation.set(0, yaw - hlavaYaw(), 0);
  pcYaw = 0; pcPitch = divatSeNa ? Math.max(-0.5, Math.min(0.4, Math.atan2(divatSeNa.y - (pos.y + VYSKA_OCI), Math.hypot(divatSeNa.x - pos.x, divatSeNa.z - pos.z)))) : 0;
}
function nasedni(k) { jizda = { kun: k, nova: true }; vrZakladVysky = veVR() ? camera.position.y : null; pcYaw = 0; pcPitch = -0.12; }
const sedloSvet = new THREE.Vector3();
const KROK_OTOCENI = Math.PI / 6, OSA_Y = new THREE.Vector3(0, 1, 0);

// ---------- jednotné API pro příběh ----------
const otazkyStat = { spravne: 0, celkem: 0 };
function mluvciAnim(m, zap) {
  if (!m) return;
  const u = m.userData;
  if (u.typ === 'kun') { if (zap) { u.predMluvou = u.rezim; if (u.rezim === 'stoj' || u.rezim === 'lezi') u.rezim = u.rezim === 'lezi' ? 'lezi' : 'kyvne'; } else if (u.predMluvou) { u.rezim = u.predMluvou; u.predMluvou = null; } return; }
  if (zap) { u.predMluvou = u.rezim; if (u.rezim === 'stoj') u.rezim = 'mluv'; } else if (u.predMluvou) { if (u.rezim === 'mluv') u.rezim = u.predMluvou; u.predMluvou = null; }
}

export const R = {
  S, H, VYSKA_OCI,
  cekej: (s) => cekej(s),
  tween,
  hladce,
  async rekni(kdo, text, mluvci = null, o = {}) {
    ukazTitulek({ kdo, text, pokyn: POKYN_DAL, styl: o.styl });
    mluvciAnim(mluvci, true);
    const hlas = o.hlas ? Z.mluvPostupne(o.hlas) : Z.mluv(text, kdo);
    try {
      await cekej(0.35);
      await zrusitelne((ok) => {
        cekani = { typ: 'dal', cile: [], ok };
        if (AUTO) casovace.push({ t: 0.05, ok: () => cekani?.typ === 'dal' && vyber(null), tok: token });
        if (hlas) hlas.then(() => casovace.push({ t: 1.0, ok: () => { if (cekani?.typ === 'dal' && cekani.ok === ok) vyber(null); }, tok: token }));
      });
    } finally { mluvciAnim(mluvci, false); Z.umlkni(); }
  },
  // titulek bez čekání (během jízdy); zmizí sám
  titulek(kdo, text, s = 4) {
    ukazTitulek({ kdo, text }); Z.mluv(text, kdo);
    const muj = titulekStav; casovace.push({ t: s, ok: () => { if (titulekStav === muj) ukazTitulek(null); }, tok: token });
  },
  skryjTitulek() { ukazTitulek(null); },
  async nadpis(cislo, nazev) {
    elNadpis.querySelector('.cislo').textContent = cislo ? `${cislo}. kapitola` : '';
    elNadpis.querySelector('.nazev').textContent = nazev;
    elNadpis.classList.remove('skryte');
    ukazTitulek({ kdo: cislo ? `${cislo}. kapitola` : '', text: nazev, styl: 'drevo' });
    const hlas = cislo ? Z.mluv(`${RADOVE[cislo]} kapitola. ${nazev}`) : null;
    await cekej(2.6);
    if (hlas) await Promise.race([hlas, cekej(2)]);
    elNadpis.classList.add('skryte'); ukazTitulek(null);
  },
  async klikni(cil, pokyn, mluvci = null) {
    const cile = Array.isArray(cil) ? cil : [cil];
    ukazTitulek({ kdo: '👉 Úkol', text: pokyn, styl: 'ukol' }); Z.mluv(pokyn);
    sipkaCil = cile.length === 1 ? cile[0] : null;
    void mluvci;
    try {
      return await zrusitelne((ok) => {
        cekani = { typ: 'klik', cile, ok };
        if (AUTO) casovace.push({ t: 0.1, ok: () => cekani?.typ === 'klik' && vyber(cile[0]), tok: token });
      });
    } finally { sipkaCil = null; Z.zvuk.klik(); Z.umlkni(); ukazTitulek(null); }
  },
  // Kartáčování: na boku koně jsou fleky bláta, hráč je vydrhne kartáčem. Na PC/tabletu kartáč jede za myší/prstem po koni,
  // ve VR za paprskem ovladače. Tah se počítá jen po srsti (neviditelný elipsoid kolem trupu); flek mizí, když se přes něj drhne.
  async kartacuj(kun, kartac, pokyn, o = {}) {
    const u = kun.userData; kun.updateMatrixWorld(true);
    // elipsoid trupu: střed a poloměry změřené paprsky na skutečnou srst (hřbet, břicho, bok), jinak odhad
    const stred = new THREE.Vector3(0, 1.22, 0.05), R3 = new THREE.Vector3(0.36, 0.36, 0.85);
    if (u.hrbet) { u.hrbet.getWorldPosition(stred); kun.worldToLocal(stred); stred.x = 0; }
    if (u.telo3d) {
      const rcm = new THREE.Raycaster(), loc = (v) => kun.localToWorld(v), smer = (v) => v.transformDirection(kun.matrixWorld);
      const paprsek = (od, sm) => { rcm.set(loc(od), smer(sm)); rcm.far = 3; const z = rcm.intersectObject(u.telo3d, false)[0]; return z ? kun.worldToLocal(z.point.clone()) : null; };
      const vrch = paprsek(new THREE.Vector3(0, stred.y + 1.5, stred.z), new THREE.Vector3(0, -1, 0));
      const spod = paprsek(new THREE.Vector3(0, 0.2, stred.z), new THREE.Vector3(0, 1, 0));
      if (vrch && spod) { stred.y = (vrch.y + spod.y) / 2; R3.y = (vrch.y - spod.y) / 2 + 0.02; }
      const bok = paprsek(new THREE.Vector3(1.5, stred.y, stred.z), new THREE.Vector3(-1, 0, 0));
      if (bok) R3.x = Math.abs(bok.x) + 0.02;
      if (window.__ladeni) console.warn('elip', stred.toArray().map((x) => x.toFixed(2)), R3.toArray().map((x) => x.toFixed(2)));
    }
    const elip = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ visible: !!window.__ladeni, wireframe: true, color: 0xff0000 }));
    elip.position.copy(stred); elip.scale.copy(R3); kun.add(elip); elip.updateMatrixWorld(true);
    // strana koně ke hráči; hráč se přesune k jeho boku (krátké zatmění), aby na srst dosáhl
    const kHraci = kun.worldToLocal(camera.getWorldPosition(new THREE.Vector3())).sub(stred); const strana = Math.sign(kHraci.x) || 1;
    const stani = kun.localToWorld(new THREE.Vector3(strana * 1.35, 0, stred.z + 0.1)); stani.y = kun.position.y;
    await R.prechod(() => postavHrace(stani, kun.localToWorld(stred.clone())), 0.35);
    kun.updateMatrixWorld(true);
    // fleky bláta: kreslí je přímo shader srsti koně podle klidové polohy vrcholu, takže sedí na kůži a hýbou se s ní
    const fleky = [], rc0 = new THREE.Raycaster(), telo = u.telo3d;
    if (telo && !u.blatoU) {
      u.blatoU = { uBlato: { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uBlatoR: { value: 0.1 } };
      const mt = telo.material; const puv = mt.onBeforeCompile;
      mt.onBeforeCompile = (sh, r) => {
        puv?.(sh, r); Object.assign(sh.uniforms, u.blatoU);
        sh.vertexShader = 'varying vec3 vKlid;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvKlid = position;');
        sh.fragmentShader = 'varying vec3 vKlid; uniform vec4 uBlato[5]; uniform float uBlatoR;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          float bl = 0.0;
          for (int i = 0; i < 5; i++) { float d = distance(vKlid, uBlato[i].xyz) / uBlatoR;
            float sum = sin(vKlid.x * 90.0 / uBlatoR) * sin(vKlid.y * 70.0 / uBlatoR) * sin(vKlid.z * 80.0 / uBlatoR);
            bl = max(bl, uBlato[i].w * (1.0 - smoothstep(0.55 + sum * 0.25, 1.0, d))); }
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.24, 0.16, 0.08), bl * 0.95);`);
      };
      mt.customProgramCacheKey = () => 'kun-blato'; mt.needsUpdate = true;
    }
    const MISTA = [[0.55, 0.15], [-0.5, 0.05], [0.4, -0.45], [-0.42, -0.42], [0.62, -0.15]]; // za plecí, slabina, břicho – mimo sedlo a podbřišník
    if (u.blatoU) u.blatoU.uBlato.value.forEach((v) => (v.w = 0));
    for (const [z, y] of MISTA.slice(0, o.fleku || 4)) {
      const n = new THREE.Vector3(strana * Math.sqrt(Math.max(0.05, 1 - y * y - z * z)), y, z).normalize();
      const p = new THREE.Vector3(n.x * R3.x, n.y * R3.y, n.z * R3.z).add(stred);
      const nn = new THREE.Vector3(n.x / R3.x, n.y / R3.y, n.z / R3.z).normalize();
      const f = { spina: 1, svet: kun.localToWorld(p.clone()), i: fleky.length };
      if (telo) {
        const pw = kun.localToWorld(p.clone().addScaledVector(nn, 0.4)), dw = nn.clone().transformDirection(kun.matrixWorld).negate();
        rc0.set(pw, dw); rc0.far = 0.9; const z0 = rc0.intersectObject(telo, false)[0];
        if (z0) {
          f.svet.copy(z0.point); const pa = telo.geometry.attributes.position, A = z0.face.a, Bv = z0.face.c;
          u.blatoU.uBlato.value[f.i].set(pa.getX(A), pa.getY(A), pa.getZ(A), 1);
          // měřítko klidových souřadnic vůči světu (u kvantizované skinned geometrie není v matici sítě)
          const ka = new THREE.Vector3().fromBufferAttribute(pa, A), kb = new THREE.Vector3().fromBufferAttribute(pa, Bv);
          const wa = telo.getVertexPosition(A, new THREE.Vector3()).applyMatrix4(telo.matrixWorld), wb = telo.getVertexPosition(Bv, new THREE.Vector3()).applyMatrix4(telo.matrixWorld);
          const dw = wa.distanceTo(wb); if (dw > 1e-4) u.blatoU.uBlatoR.value = 0.15 * ka.distanceTo(kb) / dw;
        }
      }
      if (!telo || u.blatoU.uBlato.value[f.i].w > 0) fleky.push(f); // flek, který paprsek netrefil, by nebyl vidět
    }
    const nastavFlek = (f) => { if (u.blatoU) u.blatoU.uBlato.value[f.i].w = Math.max(0, f.spina); };
    const prach = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(60 * 3), 3)),
      new THREE.PointsMaterial({ color: 0xc8b090, size: 0.03, transparent: true, opacity: 0.8, depthWrite: false }));
    const prachV = Array.from({ length: 60 }, () => ({ p: new THREE.Vector3(0, -99, 0), v: new THREE.Vector3(), t: 0 })); let prachI = 0;
    scene.add(prach); prach.frustumCulled = false;
    const domov = { p: kartac.position.clone(), q: kartac.quaternion.clone(), rodic: kartac.parent };
    scene.attach(kartac);
    ukazTitulek({ kdo: '👉 Úkol', text: pokyn, styl: 'ukol' }); Z.mluv(pokyn);
    const rc = new THREE.Raycaster(), posl = new THREE.Vector3(), cilP = new THREE.Vector3(), cilQ = new THREE.Quaternion(), m4 = new THREE.Matrix4();
    let maPosl = false, zvukT = 0, autoT = 0;
    kartacTah = elip;
    const zasah = () => {
      if (AUTO) { // automat: kartáč jezdí přes fleky
        autoT += 0.016 * RYCHLE * 3; const f = fleky.find((x) => x.spina > 0); if (!f) return null;
        const p = f.svet.clone().add(new THREE.Vector3(0, Math.sin(autoT * 6) * 0.08, Math.cos(autoT * 5) * 0.12));
        const n = new THREE.Vector3(strana, 0, 0).transformDirection(kun.matrixWorld); return { point: p, n };
      }
      if (veVR()) { for (const ov of ovladace) { const r = paprsekZ(ov.c); const z = r.intersectObject(elip, false)[0]; if (z) { ov.zasah = true; return { point: z.point, n: z.face.normal.clone().transformDirection(elip.matrixWorld), ov }; } } return null; }
      if (!mysAktivni && !tah) return null;
      rc.setFromCamera(mys, camera); const z = rc.intersectObject(elip, false)[0];
      return z ? { point: z.point, n: z.face.normal.clone().transformDirection(elip.matrixWorld) } : null;
    };
    try {
      await zrusitelne((ok) => {
        cekani = { typ: 'kartac', cile: [], ok };
        tweeny.push({ tok: token, ok, krok: (dt) => {
          kun.updateMatrixWorld(); elip.updateMatrixWorld(true);
          const z = zasah();
          if (z) {
            cilP.copy(z.point).addScaledVector(z.n, 0.03);
            m4.lookAt(cilP, z.point, new THREE.Vector3(0, 1, 0)); cilQ.setFromRotationMatrix(m4).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)));
            kartac.position.lerp(cilP, Math.min(1, dt * 25)); kartac.quaternion.slerp(cilQ, Math.min(1, dt * 15));
            const d = maPosl ? posl.distanceTo(z.point) : 0; posl.copy(z.point); maPosl = true;
            if (d > 0.002 && d < 0.3) {
              zvukT -= d; if (zvukT < 0) { Z.zvuk.sustot(); zvukT = 0.35; if (z.ov) vibruj(ovladace.indexOf(z.ov), 0.25, 25); }
              for (const f of fleky) { if (f.spina <= 0) continue; if (f.svet.distanceTo(z.point) < 0.24) { f.spina -= d * 1.6; nastavFlek(f); if (f.spina <= 0) Z.zvuk.dobre(); } }
              if (Math.random() < 0.5) { const pr = prachV[prachI++ % 60]; pr.p.copy(z.point).addScaledVector(z.n, 0.04); pr.v.copy(z.n).multiplyScalar(0.3).add(new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.15, (Math.random() - 0.5) * 0.3)); pr.t = 1; }
            }
          } else maPosl = false;
          const pa = prach.geometry.attributes.position;
          prachV.forEach((pr, i) => { if (pr.t > 0) { pr.t -= dt; pr.v.y -= dt * 0.25; pr.p.addScaledVector(pr.v, dt); } else pr.p.y = -99; pa.setXYZ(i, pr.p.x, pr.p.y, pr.p.z); }); pa.needsUpdate = true;
          return fleky.every((f) => f.spina <= 0);
        } });
      });
      cekani = null;
    } finally {
      kartacTah = null; kun.remove(elip); fleky.forEach((f) => { f.spina = 0; nastavFlek(f); }); scene.remove(prach); ukazTitulek(null); Z.umlkni();
      for (const ov of ovladace) ov.zasah = false;
      const z0 = kartac.position.clone(), q0 = kartac.quaternion.clone();
      domov.rodic.attach(kartac);
      await tween(0.5, (k) => { kartac.position.lerpVectors(kartac.parent.worldToLocal(z0.clone()), domov.p, hladce(k)); kartac.quaternion.slerpQuaternions(q0, domov.q, hladce(k)); }).catch(() => {});
    }
  },
  async otazka(text, moznosti) {
    otazkyStat.celkem++;
    ukazTitulek({ kdo: '❓ Otázka', text, styl: 'otazka' });
    Z.mluv(text, 'Vypravěč');
    const poradi = [...moznosti].sort(() => Math.random() - 0.5);
    const tabule = postavTabule(poradi.map((m) => ({ text: m.t, ikona: m.ikona })), 2.3, 1.25);
    let napoprve = true;
    try {
      for (;;) {
        const t = await zrusitelne((ok) => {
          cekani = { typ: 'volba', cile: tabule.filter((x) => !x.userData.vyrazena), ok };
          if (AUTO) casovace.push({ t: 0.1, ok: () => cekani?.typ === 'volba' && vyber(tabule[poradi.findIndex((m) => m.ok)]), tok: token });
        });
        const m = poradi[tabule.indexOf(t)];
        if (m.ok) {
          t.userData.nastav({ text: m.t, ikona: m.ikona, styl: 'dobre' }); Z.zvuk.dobre();
          if (napoprve) { otazkyStat.spravne++; Z.zvuk.podkova(); }
          tabule.forEach((x) => { if (x !== t) x.visible = false; });
          await tween(0.5, (k) => t.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.15));
          await R.rekni(napoprve ? '✔ Správně! 🐴' : '✔ Teď je to správně!', m.proc || m.t, null, { styl: 'dobre' });
          return napoprve;
        }
        napoprve = false;
        t.userData.nastav({ text: m.t, ikona: m.ikona, styl: 'spatne' }); t.userData.vyrazena = true; Z.zvuk.spatne();
        const x0 = t.position.clone();
        await tween(0.5, (k) => { t.position.copy(x0).addScaledVector(t.userData.vpravo, Math.sin(k * 30) * 0.04 * (1 - k)); });
        await R.rekni('Ještě jednou', m.proc || /*hlas*/'To nebylo ono. Zkus to znovu.', null, { styl: 'spatne' });
        ukazTitulek({ kdo: '❓ Otázka', text, styl: 'otazka' }); Z.mluv(text);
        await tween(0.4, (k) => { t.material.opacity = 1 - k * 0.65; });
      }
    } finally { tabule.forEach((t) => { scene.remove(t); t.geometry.dispose(); }); }
  },
  async serad(polozky) {
    const RADA = /*hlas*/'Klepej na obrázky v tom pořadí, jak šly v pověsti po sobě. Co bylo první?';
    ukazTitulek({ kdo: '🧩 Seřaď příběh', text: RADA, styl: 'otazka' }); Z.mluv(RADA);
    const poradi = polozky.map((p, i) => ({ ...p, i })).sort(() => Math.random() - 0.5);
    const tabule = postavTabule(poradi.map((p) => ({ text: p.t, ikona: p.ikona })), 2.7, 0.95, 0.92, 0.5, -0.45);
    let dalsi = 0, chyby = 0;
    try {
      while (dalsi < polozky.length) {
        const t = await zrusitelne((ok) => {
          cekani = { typ: 'volba', cile: tabule.filter((x) => !x.userData.hotovo), ok };
          if (AUTO) casovace.push({ t: 0.1, ok: () => cekani?.typ === 'volba' && vyber(tabule[poradi.findIndex((p) => p.i === dalsi)]), tok: token });
        });
        const p = poradi[tabule.indexOf(t)];
        if (p.i === dalsi) {
          Z.zvuk.dobre(); t.userData.hotovo = true;
          t.userData.nastav({ text: `${dalsi + 1}. ${p.t}`, ikona: p.ikona, styl: 'dobre' });
          const z0 = t.position.clone(), cil = t.userData.radaPozice(dalsi, polozky.length);
          const s0 = t.scale.x;
          await tween(0.5, (k) => { t.position.lerpVectors(z0, cil, hladce(k)); t.scale.setScalar(s0 + (0.62 - s0) * k); });
          dalsi++;
          if (dalsi < polozky.length) { const t2 = /*hlas*/'Výborně! A co se stalo potom?'; ukazTitulek({ kdo: '🧩 Seřaď příběh', text: t2, styl: 'otazka' }); Z.mluv(t2); }
        } else {
          chyby++; Z.zvuk.spatne();
          const x0 = t.position.clone();
          await tween(0.45, (k) => t.position.copy(x0).addScaledVector(t.userData.vpravo, Math.sin(k * 30) * 0.04 * (1 - k)));
          const t2 = /*hlas*/'Tohle přišlo až později. Co se stalo dřív?'; ukazTitulek({ kdo: '🧩 Seřaď příběh', text: t2, styl: 'spatne' }); Z.mluv(t2);
        }
      }
      await cekej(0.8);
      return chyby;
    } finally { tabule.forEach((t) => scene.remove(t)); }
  },
  // Výzva „Šemíku, hop!“ – stačí zmáčknout spoušť / klepnout, nebo to opravdu zavolat (když prohlížeč umí rozpoznat řeč).
  async hop() {
    const VYZVA = /*hlas*/'Zavolej s Horymírem: „Šemíku, hop!“';
    ukazTitulek({ kdo: '📣 Teď!', text: VYZVA, pokyn: { pc: '▶ klepni, nebo to nahlas zavolej', vr: '▶ zmáčkni spoušť' }, styl: 'ukol' });
    // nejdřív výzvu doříct, ať rozpoznávání řeči neslyší „hop“ z reproduktoru
    const hl = Z.mluv(VYZVA); if (hl) await Promise.race([hl, cekej(4)]);
    let rozp = null;
    try {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR && !AUTO) {
        rozp = new SR(); rozp.lang = 'cs-CZ'; rozp.interimResults = true; rozp.continuous = true;
        rozp.onresult = (e) => { for (const r of e.results) if (/hop/i.test(r[0].transcript) && cekani?.typ === 'dal') vyber(null); };
        rozp.onerror = () => {}; rozp.start();
      }
    } catch { rozp = null; }
    try {
      await zrusitelne((ok) => { cekani = { typ: 'dal', cile: [], ok }; if (AUTO) casovace.push({ t: 0.05, ok: () => cekani?.typ === 'dal' && vyber(null), tok: token }); });
    } finally { try { rozp?.stop(); } catch { /* nic */ } ukazTitulek(null); }
  },
  async prechod(fn, s = 0.6) {
    await tween(s, (k) => { zatmeni.material.opacity = Math.max(zatmeni.material.opacity, k); });
    zatmeni.material.opacity = 1;
    await fn?.();
    await cekej(0.15);
    await tween(s, (k) => { zatmeni.material.opacity = 1 - k; });
    zatmeni.material.opacity = 0;
  },
  stuj(pos, divatSeNa) { postavHrace(pos, divatSeNa); },
  nasedni(k) { nasedni(k); },
  sesedni(pos, divatSeNa) { postavHrace(pos, divatSeNa); },
  jizda: () => jizda,
  veVR: () => veVR(),
  otoc(o, na) { o.rotation.y = kamDivat(o.position, na); },
  async otocPlynule(o, na, s = 0.6) {
    const y0 = o.rotation.y; let y1 = kamDivat(o.position, na);
    while (y1 - y0 > Math.PI) y1 -= Math.PI * 2; while (y1 - y0 < -Math.PI) y1 += Math.PI * 2;
    await tween(s, (k) => { o.rotation.y = y0 + (y1 - y0) * hladce(k); });
  },
  // Pohyb postavy nebo koně po křivce bodů [x,y,z]. rychlost m/s, rezim animace během pohybu.
  async jed(o, body, { rychlost = 6, rezim = null, konec = 'stoj', otacet = true, zrychleni = true } = {}) {
    const pts = [o.position.clone(), ...body.map((b) => (b.isVector3 ? b.clone() : new THREE.Vector3(...b)))];
    const krivka = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const delka = krivka.getLength();
    if (delka < 0.01) return;
    const u = o.userData;
    u.rezim = rezim || (u.typ === 'kun' ? (rychlost > 7 ? 'cval' : rychlost > 3.5 ? 'klus' : 'krok') : rychlost > 2.5 ? 'beh' : 'chuze');
    u.rychlost = rychlost;
    let s = 0;
    await zrusitelne((ok) => {
      tweeny.push({ t: 0, d: 1e9, tok: token, ok, ease: (k) => k, fn: null, krok: (dt) => {
        const v = zrychleni ? rychlost * Math.min(1, 0.35 + s / 6) * Math.min(1, 0.3 + (delka - s) / 5) : rychlost;
        s = Math.min(delka, s + v * dt);
        const k = s / delka; const p = krivka.getPointAt(k);
        o.position.copy(p);
        if (otacet) { const t = krivka.getTangentAt(Math.min(0.999, k)); if (Math.abs(t.x) + Math.abs(t.z) > 0.01) { let cil = Math.atan2(-t.x, -t.z), y = o.rotation.y; while (cil - y > Math.PI) cil -= Math.PI * 2; while (cil - y < -Math.PI) cil += Math.PI * 2; o.rotation.y = y + (cil - y) * Math.min(1, dt * 6); } }
        return s >= delka;
      } });
    });
    u.rezim = konec; u.rychlost = 0;
  },
  // obecný pohyb s vlastní funkcí (skok)
  async drah(s, fn) { await tween(s, fn); },
  rychle: RYCHLE, auto: AUTO,
  vibruj: () => { vibruj(0, 0.8, 120); vibruj(1, 0.8, 120); },
  stat: otazkyStat,
  ulozeno, uloz,
  tunel: (v) => { tunelCil = v; },
  // na PC/tabletu natočí pohled nahoru/dolů (ve VR se dívá hráč sám)
  pohled: (pitch) => { if (!veVR()) pcPitch = pitch; },
};
let tunelCil = 0;

// tabule s odpověďmi ve 3D před hráčem
function postavTabule(polozky, vzdal, rozestup, w = 1.15, h = 0.55, dy = -0.1) {
  camera.updateMatrixWorld();
  const oko = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld);
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromRotationMatrix(camera.matrixWorld), 'YXZ');
  const vpred = new THREE.Vector3(-Math.sin(e.y), 0, -Math.cos(e.y)), vpravo = new THREE.Vector3(Math.cos(e.y), 0, -Math.sin(e.y));
  const n = polozky.length;
  // na úzké obrazovce (tablet na výšku) se tabule dají pod sebe
  const podSebou = !veVR() && innerWidth < innerHeight * 0.9 && n <= 3;
  return polozky.map((p, i) => {
    const t = cedule({ w, h, styl: 'drevo', vzdy: true, px: 640 });
    t.userData.nastav({ text: p.text, ikona: p.ikona, styl: 'drevo' });
    const off = i - (n - 1) / 2;
    const stred = oko.clone().addScaledVector(vpred, vzdal);
    if (podSebou) t.position.copy(stred).addScaledVector(vpravo, 0).add(new THREE.Vector3(0, -off * (h + 0.12) + dy, 0));
    else t.position.copy(stred).addScaledVector(vpravo, off * rozestup).add(new THREE.Vector3(0, dy - Math.abs(off) * 0.04, 0));
    t.lookAt(oko.x, t.position.y, oko.z);
    t.userData.vpravo = vpravo; t.userData.zaklad = t.position.clone(); t.userData.faze = i;
    t.userData.radaPozice = (j, celkem) => stred.clone().addScaledVector(vpravo, (j - (celkem - 1) / 2) * (w * 0.74)).add(new THREE.Vector3(0, dy + h + 0.1, 0)).addScaledVector(vpred, 0.15);
    t.scale.setScalar(0.85 * (podSebou ? Math.min(1, innerWidth / innerHeight * 1.25) : 1));
    scene.add(t);
    tween(0.35, (k) => t.scale.setScalar((0.85 + 0.15 * hladce(k)) * (podSebou ? Math.min(1, innerWidth / innerHeight * 1.25) : 1)));
    return t;
  });
}

// ---------- smyčka ----------
const hodiny = new THREE.Clock();
let cas = 0, hover = null;
const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
renderer.setAnimationLoop(() => {
  const dtReal = Math.min(0.05, hodiny.getDelta()), dt = dtReal * RYCHLE;
  cas += dt;
  // časovače a tweeny (rušené když token nesouhlasí)
  for (let i = casovace.length - 1; i >= 0; i--) {
    const c = casovace[i]; if (c.tok !== token) { casovace.splice(i, 1); continue; }
    c.t -= dt; if (c.t <= 0) { casovace.splice(i, 1); c.ok(); }
  }
  for (let i = tweeny.length - 1; i >= 0; i--) {
    const t = tweeny[i]; if (t.tok !== token) { tweeny.splice(i, 1); continue; }
    if (t.krok) { if (t.krok(dt)) { tweeny.splice(i, 1); t.ok(); } continue; }
    t.t += dt; const k = Math.min(1, t.t / t.d); t.fn(t.ease(k));
    if (k >= 1) { tweeny.splice(i, 1); t.ok(); }
  }
  // postavy
  camera.getWorldPosition(KAMERA.p); KAMERA.platna = true;
  for (const h of herci) {
    if (!h.visible) continue;
    if (h.userData.typ === 'kun') {
      animujKone(h, dt);
      if (h.userData.uder) {
        h.userData.uder = false;
        const d = h.position.distanceTo(hrac.position);
        if (d < 45) { const sila = Math.max(0.15, 1 - d / 45) * (jizda?.kun === h ? 0.9 : 0.7); (h.position.y > 20 ? Z.zvuk.kopytoKamen : Z.zvuk.kopyto)(sila); }
      }
    } else animujCloveka(h, dt, cas);
  }
  // hráč na koni: sedí vpředu v sedle bez houpání; na PC se otáčí s koněm plynule, ve VR po krocích
  if (jizda) {
    const k = jizda.kun;
    k.updateMatrixWorld();
    sedloSvet.copy(SEDLO).add(new THREE.Vector3(0, 0, -0.3)).applyMatrix4(k.matrixWorld);
    const oci = sedloSvet.y + 0.72;
    if (!veVR() || jizda.nova || ulozeno.pohodli === false) { hrac.rotation.y = k.rotation.y; jizda.nova = false; }
    else {
      // ve VR se jezdec neotáčí plynule s koněm (to dělá nejvíc zle), ale po krocích 30° s mrknutím
      let d = k.rotation.y - hrac.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) > KROK_OTOCENI) {
        hrac.rotation.y += d; mrk.material.opacity = 1;
        hud.position.applyAxisAngle(OSA_Y, -d); hud.rotation.y -= d; // titulek zůstane ve světě, kde byl
      }
    }
    if (veVR()) {
      if (vrZakladVysky == null) vrZakladVysky = camera.position.y;
      hrac.position.set(sedloSvet.x, Math.max(0.35 - vrZakladVysky + 0.3, oci - vrZakladVysky), sedloSvet.z);
    } else {
      const hup = k.userData.rezim === 'cval' ? Math.sin(k.userData.krokFaze * 2) * 0.03 : 0;
      hrac.position.set(sedloSvet.x, Math.max(0.3, oci - VYSKA_OCI + hup), sedloSvet.z);
    }
  }
  // pěšky ve VR: levá páčka = chůze (ve směru pohledu, s tunelem), pravá páčka = otočení po 30° s mrknutím.
  // Hráč se vzdálí nejvýš 12 m od místa, kam ho postavil příběh (ať neodejde ze scény ani nespadne ze skály).
  let chuzeTunel = 0;
  if (veVR() && !jizda) {
    for (const ov of ovladace) {
      const gp = ov.zdroj?.gamepad; if (!gp || gp.axes.length < 4) continue;
      const x = gp.axes[2], y = gp.axes[3];
      if (ov.zdroj.handedness === 'left') {
        if (Math.hypot(x, y) > 0.18) {
          chodPesky(x, y, dtReal);
          if (ulozeno.pohodli !== false) chuzeTunel = 0.6;
        }
      } else {
        if (Math.abs(x) > 0.7 && !ov.otoceno) {
          ov.otoceno = true; const d = -Math.sign(x) * KROK_OTOCENI;
          const hlava = camera.getWorldPosition(new THREE.Vector3());
          hrac.position.sub(hlava).applyAxisAngle(OSA_Y, d).add(hlava); hrac.rotation.y += d; mrk.material.opacity = 1;
        } else if (Math.abs(x) < 0.3) ov.otoceno = false;
      }
    }
  }
  // pěšky na tabletu a počítači; páčka je vidět, jen když hra běží a hráč nesedí na koni
  const pesky = !veVR() && !jizda && hraBezi;
  if (pesky !== packa.videt) { packa.videt = pesky; $('#packa').classList.toggle('skryte', !pesky); }
  if (!veVR()) camera.position.set(0, VYSKA_OCI, 0), camera.rotation.set(pcPitch, pcYaw, 0, 'YXZ');
  if (pesky) {
    const k = packa.klavesy;
    const x = packa.x + (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0), y = packa.y + (k.has('KeyS') ? 1 : 0) - (k.has('KeyW') ? 1 : 0);
    if (Math.hypot(x, y) > 0.15) chodPesky(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)), dtReal);
  }
  // tunel proti nevolnosti: jen ve VR při rychlé jízdě
  const tunelChci = veVR() && jizda && jizda.kun.userData.rychlost > 3 && ulozeno.pohodli !== false ? 0.85 : Math.max(tunelCil, chuzeTunel);
  tunel.material.opacity += (tunelChci - tunel.material.opacity) * Math.min(1, dtReal * 3);
  mrk.material.opacity = Math.max(0, mrk.material.opacity - dtReal * 7); mrk.visible = mrk.material.opacity > 0.01;
  // titulky ve VR
  if (veVR() && hud.visible) {
    // vše v souřadnicích hráče (hud je jeho dítě), takže jízda titulkem necuká
    const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
    const cil = camera.position.clone().add(new THREE.Vector3(-Math.sin(e.y) * 1.35, -0.5, -Math.cos(e.y) * 1.35));
    if (hud.position.distanceTo(cil) > 3) hud.position.copy(cil); else hud.position.lerp(cil, Math.min(1, dtReal * 2.5));
    camera.getWorldPosition(tmpV); hud.lookAt(tmpV);
  }
  // šipka nad cílem úkolu
  if (sipkaCil && sipkaCil.visible !== false) {
    box3.setFromObject(sipkaCil);
    sipka.visible = true; sipkaTrhnuti = Math.max(0, sipkaTrhnuti - dtReal * 1.5);
    sipka.position.set((box3.min.x + box3.max.x) / 2, box3.max.y + 0.45 + Math.sin(cas * 4) * 0.12 + sipkaTrhnuti * 0.5, (box3.min.z + box3.max.z) / 2);
    sipka.rotation.y = cas * 2;
    const vel = Math.max(1, sipka.position.distanceTo(hrac.position) / 8); sipka.scale.setScalar(vel * (1 + sipkaTrhnuti * 0.6));
  } else sipka.visible = false;
  // zvýraznění pod paprskem / myší
  let novyHover = null;
  if (vybiratelne().length) {
    if (veVR()) { for (const o of ovladace) { const c = najdiCil(paprsekZ(o.c)); if (c) { novyHover = c; break; } } }
    else if (mysAktivni) { const rc = new THREE.Raycaster(); rc.setFromCamera(mys, camera); novyHover = najdiCil(rc); }
  }
  if (novyHover !== hover) {
    if (hover?.userData.nastav) hover.scale.multiplyScalar(1 / 1.08);
    if (novyHover?.userData.nastav) novyHover.scale.multiplyScalar(1.08);
    hover = novyHover; el.style.cursor = hover ? 'pointer' : '';
  }
  for (const o of ovladace) o.paprsek.visible = veVR() && !!cekani;
  // jemné vznášení tabulí s odpověďmi
  S.aktualizuj(dt, cas, hrac.position);
  if (!hraBezi) menuKamera(dtReal);
  renderer.render(scene, camera);
});

// ---------- menu ----------
let hraBezi = false, menuUhel = 0.6;
function menuKamera(dt) {
  menuUhel += dt * 0.05;
  const p = new THREE.Vector3(Math.sin(menuUhel) * 34, 4, Math.cos(menuUhel) * 34);
  hrac.position.copy(p); hrac.rotation.set(0, kamDivat(p, new THREE.Vector3(0, 0, 0)), 0);
  if (!veVR()) { pcYaw = 0; pcPitch = -0.12; }
}
function nakresliMenu() {
  const hotovo = ulozeno.hotovo || 0;
  const posledni = ulozeno.kapitola || 0;
  $('#pokracuj').hidden = !(posledni > 0 && posledni < KAPITOLY.length);
  $('#pokracuj').textContent = `▶ Pokračovat: ${posledni + 1}. ${KAPITOLY[Math.min(posledni, KAPITOLY.length - 1)]?.nazev || ''}`;
  $('#kapitoly').innerHTML = KAPITOLY.map((k, i) => `<button data-k="${i}" ${i > Math.max(hotovo, posledni) && !q.has('vse') ? 'disabled' : ''}>${i + 1}. ${k.nazev}${ulozeno.podkovy[i] ? ' 🐴' : ''}</button>`).join('');
  $('#vrOdZacatku').hidden = !(maVR && posledni > 0 && posledni < KAPITOLY.length);
  $('#vr').textContent = maVR && posledni > 0 && posledni < KAPITOLY.length ? `🥽 Pokračovat ve VR: ${posledni + 1}. kapitola` : '🥽 Hrát ve VR';
  const smaz = $('#smazat'); smaz.hidden = !(hotovo || posledni || ulozeno.zlata); smaz.classList.remove('potvrd'); smaz.textContent = '🗑 Smazat postup';
  $('#podkovy').textContent = ulozeno.zlata ? '🏅 Zlatá podkova získána!' : '';
  $('#hlasInfo').textContent = Z.maHlas() ? '' : 'Tohle zařízení nemá český hlas – texty si přečti v titulcích.';
}
function doMenu() {
  token++; cekani = null; hraBezi = false;
  Z.ztisVse(); Z.umlkni();
  for (const h of herci) h.userData.predMluvou = null;
  ukazTitulek(null); elNadpis.classList.add('skryte');
  zatmeni.material.opacity = 0; jizda = null;
  vychoziScena();
  $('#menu').classList.remove('skryte'); $('#lista').classList.add('skryte');
  nakresliMenu();
}
function vychoziScena() {
  S.cas('den'); S.zhasniVse(); S.spalStodolu(false); S.spalHavirum(false); S.zavriVrata(false); S.zavriBranu(false);
  S.obj.hrob.visible = false; S.obj.diry.forEach((d) => (d.visible = false));
  for (const h of herci) h.visible = false;
  H.semik.visible = true; H.semik.position.set(4, 0, 2); H.semik.rotation.y = 0.8; H.semik.userData.rezim = 'zere';
  H.horymir.visible = true; H.horymir.position.set(5.5, 0, 0.5); H.horymir.rotation.y = 2.2; H.horymir.userData.rezim = 'stoj';
}
async function hraj(od) {
  Z.odemkni();
  await Promise.race([Promise.all([kunHotov, modelyHotovy]), new Promise((ok) => setTimeout(ok, 30000))]); // počkat na modely (nejdéle 30 s)
  token++; const muj = token;
  hraBezi = true; zatmeni.material.opacity = 1;
  $('#menu').classList.add('skryte'); $('#lista').classList.remove('skryte');
  try {
    for (let i = od; i < KAPITOLY.length; i++) {
      ulozeno.kapitola = i; uloz();
      const pred = otazkyStat.spravne, predC = otazkyStat.celkem;
      await KAPITOLY[i].hraj(R, i + 1);
      if (otazkyStat.celkem > predC && otazkyStat.spravne - pred === otazkyStat.celkem - predC) ulozeno.podkovy[i] = 1;
      ulozeno.hotovo = Math.max(ulozeno.hotovo || 0, i + 1); uloz();
    }
    ulozeno.kapitola = 0; ulozeno.zlata = true; uloz();
    if (muj === token) doMenu();
  } catch (e) {
    if (e !== ZRUSENO) { console.error(e); if (muj === token) doMenu(); }
  }
}
window.__semik = { R, S, H, hraj, doMenu, stav: () => ({ cekani: cekani?.typ, titulek: titulekStav, ulozeno, hraBezi, stat: otazkyStat }), scene, camera, hrac };

$('#zacni').addEventListener('click', () => { ulozeno.kapitola = 0; hraj(0); });
$('#pokracuj').addEventListener('click', () => hraj(ulozeno.kapitola || 0));
// na Questu (umí VR) spustí kapitola rovnou VR, jinak hraje na obrazovce
$('#kapitoly').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const k = Number(b.dataset.k); if (maVR) doVR(k).catch((er) => { console.error(er); hraj(k); }); else hraj(k); });
$('#vrOdZacatku').addEventListener('click', () => { ulozeno.kapitola = 0; uloz(); doVR(0).catch((e) => console.error(e)); });
// smazání postupu na dvě klepnutí (bez systémového dialogu, ten ve VR prohlížeči ruší)
let smazTimer = null;
$('#smazat').addEventListener('click', () => {
  const b = $('#smazat');
  if (!b.classList.contains('potvrd')) {
    b.classList.add('potvrd'); b.textContent = 'Opravdu smazat podkovy i kapitoly? Klepni znovu';
    clearTimeout(smazTimer); smazTimer = setTimeout(() => nakresliMenu(), 4000);
    return;
  }
  clearTimeout(smazTimer);
  for (const k of Object.keys(ulozeno)) delete ulozeno[k];
  ulozeno.podkovy = {}; ulozeno.hotovo = 0; uloz(); nakresliMenu();
});
$('#domenu').addEventListener('click', doMenu);
$('#zvuk').addEventListener('click', () => { Z.nastavZtlumeni(!Z.ztlumeno); $('#zvuk').textContent = Z.ztlumeno ? '🔇' : '🔊'; });
$('#pohodli').checked = ulozeno.pohodli !== false;
$('#pohodli').addEventListener('change', (e) => { ulozeno.pohodli = e.target.checked; uloz(); });

// VR tlačítko
async function doVR(od) {
  Z.odemkni();
  const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
  renderer.xr.setReferenceSpaceType('local-floor');
  await renderer.xr.setSession(session);
  document.body.classList.add('vr');
  session.addEventListener('end', () => { document.body.classList.remove('vr'); hud.visible = false; vrZakladVysky = null; if (titulekStav) ukazTitulek(titulekStav); });
  if (!hraBezi) hraj(od);
}
if (navigator.xr?.isSessionSupported) {
  navigator.xr.isSessionSupported('immersive-vr').then((ok) => {
    if (!ok) return;
    maVR = true; nakresliMenu();
    $('#vr').hidden = false;
    $('#vr').addEventListener('click', () => doVR(ulozeno.kapitola && ulozeno.kapitola < KAPITOLY.length ? ulozeno.kapitola : 0).catch((e) => console.error(e)));
  }).catch(() => {});
}

vychoziScena();
nakresliMenu();
zatmeni.material.opacity = 0;
Z.pripravHlasy(nakresliMenu);
if (q.has('kapitola')) hraj(Math.max(0, Number(q.get('kapitola')) - 1));
