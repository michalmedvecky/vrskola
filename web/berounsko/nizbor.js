// Lokace Nižbor: malá stanice, stezka podél silnice do Lánské ulice a budova sklárny (fiktivní dílna).
// Schematicky: zkrácená cesta, hrad Nižbor jen jako silueta na kopci pro orientaci.
import * as THREE from '/three.module.min.js';
import { napis, box, interaktivni, nahoda, canvasTex } from './pomoc.js';
import { trava, kamen, kov, barvaMat, svitici, kolej, beton, cihly, strecha, omitka } from './materialy.js';
import { obloha, stromy, lampa, dum, sipkaTvar } from './beroun.js';
import { vlakVenku } from './vlak3d.js';

export const SKLARNA = { x: 38, z: 40 };

export function vytvorNizbor(h) {
  const g = new THREE.Group();
  const r = nahoda(55);
  g.add(obloha('#a3b8cf', '#e6d6c3', new THREE.Vector3(50, 30, 60)));
  g.add(new THREE.HemisphereLight('#d9e6f5', '#5e5040', 1.1));
  const sun = new THREE.DirectionalLight('#ffdcb0', 1.6); sun.position.set(50, 30, 60); g.add(sun);

  const zem = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), trava()); zem.rotation.x = -Math.PI / 2; zem.position.y = -0.02; g.add(zem);
  const podlahy = [zem];
  // nástupiště a kolej
  const nast = box(60, 0.55, 4, beton(), 10, 0.27, 3.2); g.add(nast); podlahy.push(nast);
  g.add(box(60, 0.06, 0.22, svitici('#f2d03b', 0.8), 10, 0.56, 1.35));
  const k = kolej(120, -50); k.position.z = -1.3; g.add(k);
  // řeka za tratí
  const voda = new THREE.Mesh(new THREE.PlaneGeometry(400, 14), new THREE.MeshStandardMaterial({ color: '#56737d', roughness: 0.12, metalness: 0.3 }));
  voda.rotation.x = -Math.PI / 2; voda.position.set(0, -0.8, -14); voda.userData.nepevne = true; g.add(voda);
  // staniční budova
  const budova = new THREE.Group();
  budova.add(box(12, 4.5, 7, omitka('#e7cf8e'), 0, 2.25, 0));
  const str = new THREE.Mesh(new THREE.ConeGeometry(8.2, 3, 4, 1, true), strecha('#7a3b28'));
  str.rotation.y = Math.PI / 4; str.scale.set(1, 1, 0.62); str.position.y = 6; budova.add(str);
  for (const x of [-4, -1.3, 1.3, 4]) budova.add(box(0.9, 1.4, 0.06, barvaMat('#2c3a4a', 0.3), x, 2.4, -3.52));
  budova.position.set(4, 0.55, 10); g.add(budova);
  const jmeno = napis('NIŽBOR', { sirka: 3.6, vyska: 0.7, pozadi: '#16212b', barva: '#ffffff', font: 'bold 88px system-ui' });
  jmeno.position.set(14, 3.2, 5.0); jmeno.rotation.y = Math.PI; g.add(jmeno);
  for (const x of [12.3, 15.7]) g.add(box(0.1, 3, 0.1, kov('#22272b', 'lampa'), x, 1.6, 5.0));
  // vlak (při návratu na něj hráč nastupuje)
  const vlak = vlakVenku({ cislo: 'Os', dvereKlik: (o) => h.klik('dvere', o) });
  vlak.skupina.position.set(8, 0.45, -1.3); g.add(vlak.skupina);
  // odjezdová tabule (směr Beroun)
  const tabule = new THREE.Group();
  const tabTex = canvasTex(512, 256, (ctx, w, hh) => {
    ctx.fillStyle = '#0d1520'; ctx.fillRect(0, 0, w, hh);
    ctx.fillStyle = '#ffb648'; ctx.font = 'bold 30px monospace'; ctx.fillText('ODJEZDY → Beroun', 16, 40);
    ctx.fillStyle = '#e8eef5'; ctx.font = '28px monospace';
    ctx.fillText('10:43  S75  Os 7708', 16, 100); ctx.fillText('12:29  S75  Os 7710', 16, 150);
    ctx.fillStyle = '#7fd8ff'; ctx.font = '22px monospace'; ctx.fillText('Klikni a vyber spoj', 16, 220);
  });
  const deska = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: tabTex, toneMapped: false }));
  deska.position.y = 2.3; tabule.add(deska);
  tabule.add(box(2.6, 1.4, 0.12, kov('#22272b', 'tab'), 0, 2.3, -0.08));
  tabule.add(box(0.12, 1.6, 0.12, kov('#22272b', 'tab'), 0, 0.8, -0.1));
  tabule.position.set(18, 0.55, 4.6); tabule.rotation.y = Math.PI;
  interaktivni(tabule, { id: 'tabule', popis: 'Odjezdová tabule', dosah: 5, klik: (o) => h.klik('tabule', o) });
  g.add(tabule);
  // stezka do Lánské ulice
  const cesta = (x0, x1, z0, z1, y = 0) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), kamen('#9c9486', 'stezka'));
    p.rotation.x = -Math.PI / 2; p.position.set((x0 + x1) / 2, y + 0.01, (z0 + z1) / 2); g.add(p); podlahy.push(p);
  };
  cesta(26, 31, 5, 22);
  cesta(26, 46, 22, 28);
  cesta(33, 43, 28, 36);
  // plot podél stezky
  const plot = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 1, 0.1), barvaMat('#6a5038', 0.9), 30);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 30; i++) { m.makeTranslation(25.6, 0.5, 5 + i * 0.6); plot.setMatrixAt(i, m); }
  g.add(plot, box(0.06, 0.06, 18, barvaMat('#6a5038', 0.9), 25.6, 0.85, 14));
  // cedule Lánská
  const lanska = napis('Lánská', { sirka: 1.2, vyska: 0.3, pozadi: '#1f4fa0', barva: '#ffffff', font: 'bold 70px system-ui' });
  lanska.position.set(31.5, 2.4, 21.6); lanska.rotation.y = Math.PI; g.add(lanska);
  g.add(box(0.08, 2.6, 0.08, kov("#22272b", "lampa"), 31.5, 1.3, 21.7));
  // domy v Lánské
  [[20, 30, Math.PI / 2], [50, 20, -Math.PI / 2], [52, 34, -Math.PI / 2]].forEach(([x, z, rot], i) => {
    const d = dum({ w: 8, d: 8, h: 6, barva: ['#ead9b8', '#d7c6b1', '#e1d0c8'][i], seed: 20 + i });
    d.position.set(x, 0, z); d.rotation.y = rot; g.add(d);
  });
  // sklárna: cihlová hala s komínem a prosvětlenými okny
  const S = SKLARNA;
  const hala = new THREE.Group();
  hala.add(box(18, 7, 12, cihly(), 0, 3.5, 0));
  const strH = new THREE.Shape(); strH.moveTo(-9.4, 0); strH.lineTo(0, 3.2); strH.lineTo(9.4, 0); strH.closePath();
  const strM = new THREE.Mesh(new THREE.ExtrudeGeometry(strH, { depth: 12.8, bevelEnabled: false }), strecha('#59534d'));
  strM.position.set(0, 7, -6.4); hala.add(strM);
  const komin = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.0, 16, 12), cihly()); komin.position.set(6, 8, 3); hala.add(komin);
  for (const x of [-6, -2, 2, 6]) {
    const o = box(2.2, 2.6, 0.06, svitici('#ffae55', 1.1), x, 3.6, -6.04); hala.add(o);
    hala.add(box(2.4, 0.12, 0.2, kamen('#8d8576', 'parapet'), x, 2.25, -6.1));
  }
  // vrata do huti (klik = vstoupit)
  const vrata = new THREE.Group();
  vrata.add(box(3, 3.6, 0.15, barvaMat('#5a3c22', 0.8), 0, 1.8, 0));
  const zare = box(2.4, 3.2, 0.05, svitici('#ff8a3a', 0.9), 0, 1.7, -0.1); vrata.add(zare);
  vrata.position.set(0, 0, -6.08);
  interaktivni(vrata, { id: 'vrata-sklarna', popis: 'Vstup do sklárny', dosah: 6, klik: (o) => h.klik('vrata-sklarna', o) });
  hala.add(vrata);
  const nazev = napis('SKLÁRNA · dílna Ema', { sirka: 5, vyska: 0.6, pozadi: '#2a1a10', barva: '#ffcf8a', font: 'bold 64px serif' });
  nazev.position.set(0, 5.9, -6.1); nazev.rotation.y = Math.PI; hala.add(nazev);
  hala.position.set(S.x, 0, S.z + 6); g.add(hala);
  const svetloVrata = new THREE.PointLight('#ff9a4a', 8, 10, 2); svetloVrata.position.set(S.x, 2.5, S.z - 1.5); g.add(svetloVrata);
  // kouř z komína (pár průsvitných koulí, šetrně)
  const kour = [];
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#d8d4cc', transparent: true, opacity: 0.25, depthWrite: false }));
    s.userData.nepevne = true; s.userData.faze = i / 6; g.add(s); kour.push(s);
  }
  // hrad Nižbor na kopci (silueta pro orientaci)
  const kopec = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), barvaMat('#58704a', 1));
  kopec.scale.y = 0.6; kopec.position.set(-50, -2, 70); kopec.userData.nepevne = true; g.add(kopec);
  const hrad = new THREE.Group();
  hrad.add(box(26, 9, 12, omitka('#ece3d3'), 0, 4.5, 0));
  const hs = new THREE.Mesh(new THREE.ConeGeometry(10, 5, 4), strecha('#7a3b28')); hs.rotation.y = Math.PI / 4; hs.scale.set(1.4, 1, 0.65); hs.position.y = 11.5; hrad.add(hs);
  hrad.position.set(-50, 22, 70); g.add(hrad);
  // stromy a lampy
  const body = [];
  for (let i = 0; i < 90; i++) {
    const x = -100 + r() * 200, z = -40 + r() * 140;
    if (z > -22 && z < 14 && x > -60 && x < 70) continue;
    if (x > 15 && x < 60 && z > 0 && z < 56) continue;
    body.push([x, z]);
  }
  g.add(stromy(body, r));
  for (const [x, z] of [[0, 4.8], [24, 4.8], [31.4, 14], [36, 21.5], [43.5, 30]]) g.add(lampa(x, z));
  // stopa ke sklárně
  const stopa = new THREE.Group();
  for (const [x, z, rot] of [[28.5, 8, Math.PI], [28.5, 14, Math.PI], [28.5, 20, Math.PI], [33, 25, -Math.PI / 2], [38, 27, Math.PI], [38, 32, Math.PI]]) {
    const s2 = new THREE.Mesh(new THREE.ShapeGeometry(sipkaTvar()), new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }));
    s2.rotation.x = -Math.PI / 2; s2.rotation.z = rot; s2.position.set(x, 0.04, z); s2.userData.nepevne = true; stopa.add(s2);
  }
  g.add(stopa);

  const oblasti = [[-18, 38, 1.4, 5.0], [26.3, 30.8, 1.4, 22], [26.3, 45.8, 22, 27.8], [33.2, 42.8, 27.8, 34.5]];
  return {
    id: 'nizbor', skupina: g, podlahy, oblasti,
    objekty: { vlak, tabule, stopa, vrata },
    spawn: {
      nizbor: { x: 9, z: 2.6, yaw: -1.75 },
      nadrazi_zpet: { x: 30, z: 18, yaw: 0.2 },
    },
    vyskaPodlahy(x, z) { return z > 1.2 && z < 5.2 && x > -20 && x < 40 && !(x > 26 && z > 5) ? 0.55 : 0; },
    update(dt, t) {
      kour.forEach((s) => {
        const f = (t * 0.08 + s.userData.faze) % 1;
        s.position.set(S.x + 6 + f * 4, 16.5 + f * 14, S.z + 9 + f * 2);
        s.scale.setScalar(1 + f * 4); s.material.opacity = 0.3 * (1 - f);
      });
      stopa.children.forEach((s3, i) => { s3.material.opacity = 0.45 + 0.35 * Math.sin(t * 3 - i * 0.6); });
    },
    mapa: mapaNizbor,
  };
}

function mapaNizbor(ctx, w, h) {
  const sx = (x) => ((x + 20) / 80) * w, sz = (z) => ((z + 20) / 70) * h;
  ctx.fillStyle = '#e4ebd8'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#7fa6c2'; ctx.fillRect(0, sz(-21), w, sz(-7) - sz(-21));
  ctx.fillStyle = '#555'; ctx.fillRect(0, sz(-1.5), w, 3);
  ctx.fillStyle = '#9a9a9a'; ctx.fillRect(sx(-18), sz(1.4), sx(38) - sx(-18), sz(5) - sz(1.4));
  ctx.fillStyle = '#b9ad98';
  ctx.fillRect(sx(26), sz(5), sx(31) - sx(26), sz(22) - sz(5));
  ctx.fillRect(sx(26), sz(22), sx(46) - sx(26), sz(28) - sz(22));
  ctx.fillRect(sx(33), sz(28), sx(43) - sx(33), sz(36) - sz(28));
  ctx.fillStyle = '#a0522d'; ctx.fillRect(sx(29), sz(40), sx(47) - sx(29), sz(50) - sz(40));
  ctx.fillStyle = '#222'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('stanice', sx(8), sz(10)); ctx.fillText('Lánská', sx(36), sz(21)); ctx.fillText('sklárna', sx(38), sz(48)); ctx.fillText('Berounka', sx(0), sz(-12));
  return { sx, sz };
}
