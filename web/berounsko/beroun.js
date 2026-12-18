// Lokace Beroun: Plzeňská brána (zděná věž s hodinami a průchozí klenbou), dlážděná ulice, řeka a nádraží.
// Schematická krajina: vzdálenosti jsou zkrácené a rozmístění zjednodušené, nejde o přesné zaměření.
import * as THREE from '/three.module.min.js';
import { canvasTex, napis, box, interaktivni, nahoda, stinek, umisti } from './pomoc.js';
import { dlazba, kamen, fasada, strecha, trava, beton, kov, barvaMat, svitici, kolej, omitka } from './materialy.js';
import { vlakVenku } from './vlak3d.js';
import { Sklo3D } from './sklo3d.js';

export const BRANA = { x: 0, z: 0, hloubka: 7, sirka: 8, pruchodSirka: 3.6, pruchodVyska: 5.0 };
export const NADRAZI = { x: 14, z: 48 };

/** Obloha: přechod barev na velké kouli + mlha. */
export function obloha(nahore, dole, slunce = null) {
  const t = canvasTex(16, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, nahore); g.addColorStop(0.55, dole); g.addColorStop(1, dole);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.userData.nepevne = true;
  m.renderOrder = -10;
  if (slunce) {
    const s = new THREE.Mesh(new THREE.CircleGeometry(14, 24), new THREE.MeshBasicMaterial({ color: '#fff2d0', fog: false, transparent: true, opacity: 0.9 }));
    s.position.copy(slunce).setLength(380); s.lookAt(0, 0, 0); s.userData.nepevne = true;
    m.add(s);
  }
  return m;
}

/** Měšťanský dům se sedlovou střechou. Štít do ulice = osa z. */
export function dum({ w = 8, d = 10, h = 9, barva = '#e8d9b5', strechaBarva = '#8a3b26', seed = 1 }) {
  const g = new THREE.Group();
  const f = fasada(barva, seed).clone();
  f.map = f.map.clone(); f.map.repeat.set(Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(h / 3.2))); f.map.needsUpdate = true;
  f.userData = {};
  const telo = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), f);
  telo.position.y = h / 2; g.add(telo);
  const tvar = new THREE.Shape();
  tvar.moveTo(-w / 2 - 0.3, 0); tvar.lineTo(0, w * 0.45); tvar.lineTo(w / 2 + 0.3, 0); tvar.closePath();
  const str = new THREE.Mesh(new THREE.ExtrudeGeometry(tvar, { depth: d + 0.6, bevelEnabled: false }), strecha(strechaBarva));
  str.position.set(0, h, -d / 2 - 0.3); g.add(str);
  const kom = box(0.6, 1.6, 0.6, omitka('#9b8f80'), w * 0.2, h + w * 0.3, d * 0.15); g.add(kom);
  const sokl = box(w + 0.05, 0.6, d + 0.05, kamen('#8c8478', 'sokl'), 0, 0.3, 0); g.add(sokl);
  return g;
}

/** Instancované stromy (kmen + dvě koruny), jeden draw call na část. */
export function stromy(body, r = nahoda(9), { vyska = [5, 9], barvy = ['#3f5f2e', '#557a3a'] } = {}) {
  const g = new THREE.Group();
  const n = body.length;
  const kmen = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.2, 1, 6), barvaMat('#5a4330', 0.95), n);
  const koruna = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), barvaMat(barvy[0], 0.95), n);
  const koruna2 = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), barvaMat(barvy[1], 0.95), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  body.forEach(([x, z, y0 = 0], i) => {
    const v = vyska[0] + r() * (vyska[1] - vyska[0]);
    m.compose(p.set(x, y0 + v * 0.3, z), q.identity(), s.set(1, v * 0.6, 1)); kmen.setMatrixAt(i, m);
    const rr = v * 0.28;
    q.setFromEuler(new THREE.Euler(0, r() * 6, 0));
    m.compose(p.set(x, y0 + v * 0.68, z), q, s.set(rr, rr * 1.15, rr)); koruna.setMatrixAt(i, m);
    m.compose(p.set(x + rr * 0.3, y0 + v * 0.86, z - rr * 0.2), q, s.set(rr * 0.7, rr * 0.8, rr * 0.7)); koruna2.setMatrixAt(i, m);
  });
  g.add(kmen, koruna, koruna2);
  return g;
}

export function lampa(x, z, sviti = true) {
  const g = new THREE.Group();
  g.add(umisti(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4, 8), kov('#22272b', 'lampa')), { position: new THREE.Vector3(0, 2, 0) }));
  const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 0.4, 6), kov('#22272b', 'lampa'));
  hl.position.y = 4.15; g.add(hl);
  const sv = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), svitici(sviti ? '#ffd98a' : '#666', sviti ? 1.4 : 1));
  sv.position.y = 3.98; g.add(sv);
  g.position.set(x, 0, z);
  return g;
}

/** Hodinový ciferník (12 h) s ručičkami; vrací {skupina, nastav(minuty)}. */
function hodiny(prumer) {
  const g = new THREE.Group();
  const t = canvasTex(256, 256, (ctx, w) => {
    ctx.fillStyle = '#1e2a3a'; ctx.beginPath(); ctx.arc(w / 2, w / 2, w / 2, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d8b35a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(w / 2, w / 2, w / 2 - 6, 0, 7); ctx.stroke();
    ctx.fillStyle = '#e8c76a'; ctx.font = 'bold 26px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const rim = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    rim.forEach((s, i) => { const a = (i / 12) * Math.PI * 2; ctx.fillText(s, w / 2 + Math.sin(a) * 96, w / 2 - Math.cos(a) * 96); });
  });
  g.add(new THREE.Mesh(new THREE.CircleGeometry(prumer / 2, 32), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, metalness: 0.2 })));
  const mk = (l, s) => { const r = new THREE.Mesh(new THREE.BoxGeometry(s, l, 0.03), kov('#e8c76a', 'rucicka')); r.geometry.translate(0, l / 2, 0); r.position.z = 0.03; g.add(r); return r; };
  const hod = mk(prumer * 0.26, 0.09), min = mk(prumer * 0.4, 0.06);
  return { skupina: g, nastav(m) { min.rotation.z = -((m % 60) / 60) * Math.PI * 2; hod.rotation.z = -(((m / 60) % 12) / 12) * Math.PI * 2; } };
}

/** Historický 24hodinový ciferník (pohled do minulosti) s cíli a místem pro odlesky. */
export function cifernik24(polomer = 1.15) {
  const g = new THREE.Group();
  const deska = new THREE.Group(); // otáčí se
  const t = canvasTex(512, 512, (ctx, w) => {
    const c = w / 2;
    const gr = ctx.createRadialGradient(c, c, 40, c, c, c);
    gr.addColorStop(0, '#2d3e66'); gr.addColorStop(1, '#16213b');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(c, c, c, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(c, c, c - 8, 0, 7); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(c, c, c - 70, 0, 7); ctx.stroke();
    ctx.fillStyle = '#e7c873'; ctx.font = 'bold 30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.save(); ctx.translate(c + Math.sin(a) * (c - 40), c - Math.cos(a) * (c - 40)); ctx.rotate(a);
      ctx.fillText(String(i === 0 ? 24 : i), 0, 0); ctx.restore();
    }
    // hvězdičky uprostřed
    ctx.fillStyle = 'rgba(231,200,115,0.5)';
    for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 30 + (i * 37) % 120; ctx.beginPath(); ctx.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 2, 0, 7); ctx.fill(); }
  });
  const kruh = new THREE.Mesh(new THREE.CircleGeometry(polomer, 64), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.25 }));
  deska.add(kruh);
  // cíle (tři prstýnky) – leží na ciferníku, otáčejí se s ním
  const cile = [];
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(new THREE.RingGeometry(0.075, 0.11, 24), new THREE.MeshBasicMaterial({ color: '#7fd8ff', transparent: true, opacity: 0.9, toneMapped: false }));
    c.position.z = 0.012; deska.add(c); cile.push(c);
  }
  // pozice 05 – lampička, rozsvítí se po vyřešení
  const lamp05 = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), new THREE.MeshBasicMaterial({ color: '#3a3020', toneMapped: false }));
  deska.add(lamp05);
  g.add(deska);
  // odlesky (nezávisí na otočení desky)
  const odlesky = [];
  for (let i = 0; i < 3; i++) {
    const o = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 0.95, toneMapped: false }));
    o.position.z = 0.02; g.add(o); odlesky.push(o);
  }
  const R = polomer * 0.68;
  // Úhel 0° = nahoře, po směru hodinových ručiček (jako na ciferníku).
  const naKruh = (obj, stupne, r = R) => { const a = (stupne * Math.PI) / 180; obj.position.x = Math.sin(a) * r; obj.position.y = Math.cos(a) * r; };
  const api = {
    skupina: g, deska, cile, odlesky, lamp05,
    /** cílové úhly na desce (bez otočení), úhly odlesků, otočení desky ve stupních */
    nastav(cileUhly, odleskyUhly, otoceni, vyreseno) {
      deska.rotation.z = -(otoceni * Math.PI) / 180;
      cile.forEach((c, i) => naKruh(c, cileUhly[i]));
      odlesky.forEach((o, i) => naKruh(o, odleskyUhly[i]));
      naKruh(lamp05, 5 * 15, polomer - 0.3);
      lamp05.material.color.set(vyreseno ? '#ffd257' : '#3a3020');
      cile.forEach((c) => c.material.color.set(vyreseno ? '#ffe28a' : '#7fd8ff'));
    },
  };
  return api;
}

/**
 * Postaví lokaci Beroun. `h` = obsluha klikání (hra.js): h.klik(id, objekt), h.drz(id, stav).
 */
export function vytvorBeroun(h) {
  const g = new THREE.Group();
  const r = nahoda(42);
  const slunce = new THREE.Vector3(60, 22, 40);
  g.add(obloha('#9fb6d1', '#e6d3c0', slunce));
  const hemi = new THREE.HemisphereLight('#d6e4f5', '#6b5a48', 1.1);
  const sun = new THREE.DirectionalLight('#ffd9a8', 1.7); sun.position.copy(slunce);
  g.add(hemi, sun);

  // terén: tráva + dlážděné ulice
  const zem = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), trava()); zem.rotation.x = -Math.PI / 2; zem.position.y = -0.02; g.add(zem);
  const podlahy = [zem];
  const ulice = (x0, x1, z0, z1) => {
    const m = dlazba().clone(); m.map = m.map.clone(); m.map.repeat.set((x1 - x0) / 2.2, (z1 - z0) / 2.2); m.map.needsUpdate = true; m.userData = {};
    const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), m);
    p.rotation.x = -Math.PI / 2; p.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); g.add(p); podlahy.push(p);
    return p;
  };
  ulice(-50, -3.5, -6, 6);   // Plzeňská před branou
  ulice(-3.5, 3.5, -1.8, 1.8); // průchod
  ulice(3.5, 32, -8, 8);     // ulice ve městě
  ulice(20, 30, 8, 24);      // ulice k řece
  ulice(20, 30, 38, 45);     // za mostem

  // --- Plzeňská brána ---
  const B = BRANA;
  const tvar = new THREE.Shape();
  tvar.moveTo(-B.sirka / 2, 0); tvar.lineTo(B.sirka / 2, 0); tvar.lineTo(B.sirka / 2, 22); tvar.lineTo(-B.sirka / 2, 22); tvar.closePath();
  const oblouk = new THREE.Path();
  const s = B.pruchodSirka / 2, pata = 3.3;
  oblouk.moveTo(-s, 0); oblouk.lineTo(-s, pata);
  oblouk.quadraticCurveTo(-s, B.pruchodVyska - 0.4, 0, B.pruchodVyska);
  oblouk.quadraticCurveTo(s, B.pruchodVyska - 0.4, s, pata);
  oblouk.lineTo(s, 0); oblouk.closePath();
  tvar.holes.push(oblouk);
  const geoVez = new THREE.ExtrudeGeometry(tvar, { depth: B.hloubka, bevelEnabled: false, curveSegments: 10 });
  geoVez.translate(0, 0, -B.hloubka / 2);
  const kamenVez = kamen('#c2b59c', 'vez').clone(); kamenVez.map = kamenVez.map.clone(); kamenVez.map.repeat.set(0.22, 0.22); kamenVez.map.needsUpdate = true; kamenVez.userData = {};
  const vez = new THREE.Mesh(geoVez, kamenVez);
  vez.rotation.y = Math.PI / 2; // průchod podél osy x
  g.add(vez);
  // římsy a cimbuří
  g.add(box(B.hloubka + 0.5, 0.5, B.sirka + 0.5, kamen('#a89a80', 'rimsa'), 0, 16.2, 0));
  g.add(box(B.hloubka + 0.7, 0.6, B.sirka + 0.7, kamen('#a89a80', 'rimsa'), 0, 22, 0));
  // okénka věže
  for (const y of [9, 13, 19]) for (const sx of [-1, 1]) {
    const o = box(0.1, 1.4, 0.7, barvaMat('#1b1d22', 0.9), sx * (B.hloubka / 2 + 0.02), y, y === 13 ? 2.2 : 0);
    g.add(o);
  }
  // hodiny na obou stranách věže (ukazují herní čas)
  const hodinyVez = [];
  for (const sx of [-1, 1]) {
    const hh = hodiny(2.6);
    hh.skupina.position.set(sx * (B.hloubka / 2 + 0.06), 18.2, 0);
    hh.skupina.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    g.add(hh.skupina); hodinyVez.push(hh);
  }
  // střecha: jehlan + lucerna + makovice
  const str = new THREE.Mesh(new THREE.ConeGeometry(6.4, 8.5, 4, 1, true), strecha('#4f5d63'));
  str.rotation.y = Math.PI / 4; str.position.y = 22.3 + 4.25; g.add(str);
  const lucerna = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 1.6, 8), kov('#5a6a5f', 'lucerna'));
  lucerna.position.y = 31.4; g.add(lucerna);
  const spic = new THREE.Mesh(new THREE.ConeGeometry(0.75, 3, 8), kov('#4b5a52', 'lucerna2'));
  spic.position.y = 33.7; g.add(spic);
  const makovice = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), kov('#e0b84a', 'zlato'));
  makovice.position.y = 35.4; g.add(makovice);
  // hradby k bráně
  for (const sz of [-1, 1]) {
    const zed = box(1.6, 6, 30, kamen('#b3a68e', 'hradba'), 0, 3, sz * (B.sirka / 2 + 15));
    g.add(zed);
    const zuby = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 0.9, 1), kamen('#b3a68e', 'hradba'), 15);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 15; i++) { m.makeTranslation(0, 6.45, sz * (B.sirka / 2 + 1 + i * 2)); zuby.setMatrixAt(i, m); }
    g.add(zuby);
  }
  // vnitřek průchodu: tmavší klenba (strop) a lucerna
  const pruchodSvetlo = new THREE.PointLight('#ffcf8a', 6, 9, 2); pruchodSvetlo.position.set(0, 3.8, 0); g.add(pruchodSvetlo);

  // --- domy: před branou (Plzeňská) a ve městě ---
  const barvy = ['#e9d8b0', '#d9b99b', '#c9d6c3', '#e6c8c0', '#d8d0bd', '#f0e2c8', '#c8c2d8'];
  const domy = [];
  for (let i = 0; i < 5; i++) domy.push({ x: -14 - i * 9, z: -12, rot: 0 }, { x: -14 - i * 9, z: 12, rot: Math.PI });
  for (let i = 0; i < 3; i++) domy.push({ x: 9 + i * 9, z: -13, rot: 0 });
  domy.push({ x: 8.5, z: 13, rot: Math.PI }, { x: 15.5, z: 13, rot: Math.PI });
  domy.push({ x: 36, z: 0, rot: -Math.PI / 2 }, { x: 36, z: 12, rot: -Math.PI / 2 }, { x: 15, z: 19, rot: Math.PI / 2 }, { x: 35, z: 20, rot: -Math.PI / 2 });
  domy.forEach((d, i) => {
    const x = dum({ w: 8, d: 9, h: 8 + (i % 3) * 1.6, barva: barvy[i % barvy.length], seed: i + 1 });
    x.position.set(d.x, 0, d.z); x.rotation.y = d.rot; g.add(x);
  });

  // --- řeka Berounka a most ---
  const voda = new THREE.Mesh(new THREE.PlaneGeometry(400, 12), new THREE.MeshStandardMaterial({ color: '#4d6b78', roughness: 0.15, metalness: 0.3 }));
  voda.rotation.x = -Math.PI / 2; voda.position.set(0, -0.6, 31); voda.userData.nepevne = true; g.add(voda);
  for (const sz of [-1, 1]) {
    const breh = box(400, 1.2, 1.5, kamen('#8d8576', 'breh'), 0, -0.4, 31 + sz * 6.6); g.add(breh); podlahy.push(breh);
  }
  const most = box(8, 0.6, 15, beton(), 25, -0.1, 31); g.add(most); podlahy.push(most);
  // zábradlí: sloupky (instancované) a madlo
  const sloupky = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), kov('#3c4a52', 'zabradli'), 32);
  const ms = new THREE.Matrix4();
  for (let i = 0; i < 32; i++) { ms.makeTranslation(25 + (i % 2 ? 3.9 : -3.9), 0.65, 24 + Math.floor(i / 2) * 0.95); sloupky.setMatrixAt(i, ms); }
  g.add(sloupky);
  for (const sx of [-1, 1]) g.add(box(0.1, 0.08, 15, kov('#3c4a52', 'zabradli'), 25 + sx * 3.9, 1.1, 31));

  // --- nádraží Beroun (schematicky) ---
  const N = NADRAZI;
  const nast = box(70, 0.55, 4.5, beton(), 20, 0.27, N.z); g.add(nast); podlahy.push(nast);
  g.add(box(70, 0.06, 0.25, svitici('#f2d03b', 0.8), 20, 0.56, N.z + 2.05));
  const kol = kolej(90, -25); kol.position.z = N.z + 4.6; g.add(kol);
  const budova = dum({ w: 14, d: 8, h: 7, barva: '#e8d39a', strechaBarva: '#6d3b2a', seed: 9 });
  budova.position.set(40, 0, N.z - 6.5); g.add(budova);
  const jmeno = napis('BEROUN', { sirka: 4, vyska: 0.7, pozadi: '#16212b', barva: '#ffffff', font: 'bold 88px system-ui' });
  jmeno.position.set(20, 3.2, N.z + 1.9); jmeno.rotation.y = Math.PI; g.add(jmeno);
  g.add(box(0.12, 3, 0.12, kov('#22272b', 'lampa'), 18.2, 1.6, N.z + 1.95));
  g.add(box(0.12, 3, 0.12, kov('#22272b', 'lampa'), 21.8, 1.6, N.z + 1.95));
  // přístřešek nástupiště
  g.add(box(16, 0.2, 4, kov('#4b555d', 'prist'), 14, 3.6, N.z + 0.5));
  for (const x of [7, 14, 21]) g.add(box(0.15, 3.1, 0.15, kov('#4b555d', 'prist'), x, 2.05, N.z + 2));

  // vlak na nástupišti (dveře na straně nástupiště)
  const vlak = vlakVenku({ cislo: 'Os', dvereKlik: (o) => h.klik('dvere', o) });
  vlak.skupina.position.set(16, 0.45, N.z + 4.6); vlak.skupina.rotation.y = Math.PI; // dveře k nástupišti (sever)
  g.add(vlak.skupina);

  // odjezdová tabule (klik = zvětšit a vybrat linku)
  const tabule = new THREE.Group();
  const tabTex = canvasTex(512, 256, (ctx, w, hh) => {
    ctx.fillStyle = '#0d1520'; ctx.fillRect(0, 0, w, hh);
    ctx.fillStyle = '#ffb648'; ctx.font = 'bold 30px monospace';
    ctx.fillText('ODJEZDY  Výukový JŘ', 16, 40);
    ctx.fillStyle = '#e8eef5'; ctx.font = '28px monospace';
    ctx.fillText('09:01  S75  Rakovník', 16, 100);
    ctx.fillText('09:03  S7   Praha hl. n.', 16, 150);
    ctx.fillStyle = '#7fd8ff'; ctx.font = '22px monospace';
    ctx.fillText('Klikni a porovnej zastávky', 16, 220);
  });
  const tabDeska = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: tabTex, toneMapped: false }));
  tabDeska.position.y = 2.3; tabule.add(tabDeska);
  tabule.add(box(2.6, 1.4, 0.12, kov('#22272b', 'tab'), 0, 2.3, -0.08));
  tabule.add(box(0.12, 1.6, 0.12, kov('#22272b', 'tab'), 0, 0.8, -0.1));
  tabule.position.set(10, 0.55, N.z + 1.3); tabule.rotation.y = Math.PI;
  interaktivni(tabule, { id: 'tabule', popis: 'Odjezdová tabule', dosah: 5, klik: (o) => h.klik('tabule', o) });
  g.add(tabule);

  // lampy, stromy, lavičky
  for (const [x, z] of [[-8, 5], [-20, -5], [-32, 5], [8, 6], [18, -6], [28, 6], [21, 16], [21.2, 40], [6, N.z - 1.8], [32, N.z - 1.8]]) g.add(lampa(x, z));
  const body = [];
  for (let i = 0; i < 70; i++) {
    const x = -120 + r() * 240, z = -60 + r() * 140;
    if (Math.abs(z) < 16 && x < 40) continue;
    if (Math.abs(z - 31) < 8) continue;
    if (z > 38 && z < 62 && x > -30 && x < 60) continue;
    if (x > 4 && x < 40 && z > -18 && z < 26) continue;
    body.push([x, z]);
  }
  g.add(stromy(body, r));
  // kopce v pozadí (Brdy, Děd) – schematicky
  for (const [x, z, s] of [[-150, -120, 60], [60, -160, 80], [180, 40, 70], [-160, 140, 70], [100, 180, 60]]) {
    const k = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), barvaMat('#5d7350', 1));
    k.scale.y = 0.35; k.position.set(x, -2, z); k.userData.nepevne = true; g.add(k);
  }

  // --- střep na dlažbě před branou ---
  const strep = new THREE.Group();
  const sTvar = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.14, 0.03), new THREE.Vector2(0.1, 0.12), new THREE.Vector2(0.02, 0.15), new THREE.Vector2(-0.05, 0.06)]);
  const strepMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(sTvar, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }),
    new THREE.MeshStandardMaterial({ color: '#bfefff', roughness: 0.05, metalness: 0.9, emissive: '#5fb8d8', emissiveIntensity: 0.6, transparent: true, opacity: 0.9 }));
  strepMesh.rotation.x = -Math.PI / 2; strepMesh.position.y = 0.02;
  strep.add(strepMesh);
  const zablesk = new THREE.Sprite(new THREE.SpriteMaterial({ map: zableskTex(), color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  zablesk.scale.set(0.9, 0.9, 1); zablesk.position.set(0.05, 0.12, -0.05); zablesk.userData.nepevne = true;
  strep.add(zablesk);
  // větší neviditelný zásahový objem, ať jde střep trefit i prstem
  const zasah = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  zasah.position.y = 0.1; strep.add(zasah);
  strep.position.set(-12.2, 0, 0.7);
  interaktivni(strep, { id: 'strep', popis: 'Lesklý střep', dosah: 4.2, klik: (o) => h.klik('strep', o) });
  g.add(strep);

  // šipka světla na dlažbě (ukáže se po natočení střepu)
  const sipka = new THREE.Mesh(new THREE.ShapeGeometry(sipkaTvar()), new THREE.MeshBasicMaterial({ color: '#fff1b8', transparent: true, opacity: 0.0, depthWrite: false, toneMapped: false }));
  sipka.rotation.x = -Math.PI / 2; sipka.rotation.z = -Math.PI / 2; sipka.position.set(-9, 0.03, 0); sipka.userData.nepevne = true;
  sipka.scale.setScalar(1.6);
  g.add(sipka);
  // stopa k nádraží (svítící šipky na dlažbě, objeví se po průchodu branou)
  const stopa = new THREE.Group();
  const trasa = [[6, 0, 0], [12, 0, 0], [18, 0, 0], [24, 3, 1], [25, 10, 1], [25, 16, 1], [25, 24, 1], [25, 31, 1], [25, 38, 1], [24, 43, 2], [18, 46.6, 2]];
  for (const [x, z, smer] of trasa) {
    const s2 = new THREE.Mesh(new THREE.ShapeGeometry(sipkaTvar()), new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false }));
    s2.rotation.x = -Math.PI / 2; s2.rotation.z = smer === 0 ? -Math.PI / 2 : smer === 1 ? Math.PI : Math.PI / 2;
    s2.position.set(x, 0.04 + (z > 24 && z < 38 ? 0.21 : 0), z); s2.userData.nepevne = true;
    stopa.add(s2);
  }
  stopa.visible = false; g.add(stopa);

  // --- finále v průchodu brány: 24h ciferník na severní stěně, sklo na podstavci v paprsku ---
  const finale = new THREE.Group();
  const cif = cifernik24(1.15);
  cif.skupina.position.set(0, 2.55, -B.pruchodSirka / 2 + 0.03);
  finale.add(cif.skupina);
  interaktivni(cif.skupina, { id: 'cifernik', popis: 'Historický ciferník', dosah: 4.5, klik: (o) => h.klik('cifernik', o) });
  const stitek = napis('Pohled do minulosti: 24hodinový ciferník (orloj z r. 1508)', { sirka: 2.6, vyska: 0.22, pozadi: '#2a2014', barva: '#e7c873', font: 'italic 40px serif', px: 1024 });
  stitek.position.set(0, 1.12, -B.pruchodSirka / 2 + 0.03); finale.add(stitek);
  const podstavec = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.0, 12), kamen('#9a8f7c', 'podst'));
  podstavec.position.set(0, 0.5, 0.75); finale.add(podstavec);
  const sklo = new Sklo3D();
  sklo.mesh.position.set(0, 1.0, 0.75); finale.add(sklo.mesh);
  const paprsek = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 4.4, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  paprsek.position.set(0, 3.2, 0.75); paprsek.userData.nepevne = true; finale.add(paprsek);
  const odleskPaprsky = [];
  for (let i = 0; i < 3; i++) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, 1, 6, 1, true), new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
    l.userData.nepevne = true; finale.add(l); odleskPaprsky.push(l);
  }
  finale.visible = false; g.add(finale);

  // oblasti, kudy jde chodit (zkrácené pěší úseky)
  const oblasti = [
    [-48, -3.6, -5.5, 5.5], [-3.6, 3.6, -1.6, 1.6], [3.6, 31, -7.5, 7.5], [20.5, 29.5, -7.5, 24], [21.5, 28.5, 24, 38], [20.5, 29.5, 38, 45.5], [-8, 48, 46, 50.2],
  ];
  const casV = { t: 0 };
  return {
    id: 'beroun', skupina: g, podlahy, oblasti,
    objekty: { strep, sipka, stopa, tabule, vlak, finale, cif, sklo, paprsek, odleskPaprsky, zablesk, hodinyVez },
    spawn: {
      brana: { x: -15.2, z: 0.2, yaw: -Math.PI / 2 },
      k_nadrazi: { x: 5, z: 0, yaw: -Math.PI / 2 },
      nadrazi_tam: { x: 13, z: N.z - 1.6, yaw: Math.PI },
      beroun_zpet: { x: 16, z: N.z - 0.5, yaw: 0 },
      finale: { x: 0.2, z: 1.6, yaw: 0 },
      hotovo: { x: 0.2, z: 1.6, yaw: 0 },
    },
    vyskaPodlahy(x, z) { return z > 45.8 && z < 50.3 && x > -15 && x < 55 ? 0.55 : z > 24 && z < 38 && x > 21 && x < 29 ? 0.2 : 0; },
    update(dt, t, cas) {
      casV.t += dt;
      zablesk.material.opacity = 0.55 + 0.45 * Math.sin(t * 3.1) * Math.sin(t * 1.7);
      zablesk.material.rotation = t * 0.4;
      for (const hh of hodinyVez) hh.nastav(cas);
      if (sipka.userData.cil != null) sipka.material.opacity += (sipka.userData.cil - sipka.material.opacity) * Math.min(1, dt * 2);
      stopa.children.forEach((s3, i) => { s3.material.opacity = 0.45 + 0.35 * Math.sin(t * 3 - i * 0.6); });
      voda.position.x = Math.sin(t * 0.05) * 2;
    },
    mapa: mapaBeroun,
  };
}

function zableskTex() {
  return canvasTex(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(200,240,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(32, 2); ctx.lineTo(32, 62); ctx.moveTo(2, 32); ctx.lineTo(62, 32); ctx.stroke();
  });
}

export function sipkaTvar() {
  const s = new THREE.Shape();
  s.moveTo(-0.15, -0.5); s.lineTo(0.15, -0.5); s.lineTo(0.15, 0.05); s.lineTo(0.35, 0.05); s.lineTo(0, 0.5); s.lineTo(-0.35, 0.05); s.lineTo(-0.15, 0.05); s.closePath();
  return s;
}

/** Malá schematická mapa (ne v měřítku): brána, ulice, řeka, most, nádraží. */
function mapaBeroun(ctx, w, h, hrac, cil) {
  const sx = (x) => ((x + 30) / 90) * w, sz = (z) => ((z + 14) / 72) * h;
  ctx.fillStyle = '#e9e3d4'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#7fa6c2'; ctx.fillRect(0, sz(25), w, sz(37) - sz(25));
  ctx.fillStyle = '#b9ad98';
  ctx.fillRect(sx(-30), sz(-4), sx(-3) - sx(-30), sz(4) - sz(-4));
  ctx.fillRect(sx(3), sz(-6), sx(31) - sx(3), sz(6) - sz(-6));
  ctx.fillRect(sx(21), sz(-6), sx(29) - sx(21), sz(45) - sz(-6));
  ctx.fillStyle = '#9a9a9a'; ctx.fillRect(sx(-8), sz(45.5), sx(52) - sx(-8), sz(50) - sz(45.5));
  ctx.fillStyle = '#555'; ctx.fillRect(sx(-8), sz(52.6), sx(52) - sx(-8), 3);
  ctx.fillStyle = '#8a6d4a'; ctx.fillRect(sx(-3.5), sz(-4), sx(3.5) - sx(-3.5), sz(4) - sz(-4));
  ctx.fillStyle = '#222'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('brána', sx(0), sz(-5)); ctx.fillText('Berounka', sx(-14), sz(32)); ctx.fillText('nádraží', sx(14), sz(55));
  return { sx, sz };
}
