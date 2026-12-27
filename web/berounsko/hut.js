// Lokace Huť: prosvětlená sklářská dílna (fiktivní dílna sklářky Emy). Pec se žhavým sklem, píšťala,
// dřevěné formy, brusný kotouč, pracovní stůl. Kontrast chladného ranního světla z oken a oranžové pece.
import * as THREE from '/three.module.min.js';
import { napis, box, interaktivni, postava, canvasTex, stinek, umisti } from './pomoc.js';
import { cihly, kov, barvaMat, svitici, drevo, beton, kamen } from './materialy.js';
import { Sklo3D, silueta, profil, SKLO_VYSKA } from './sklo3d.js';

export const STOJAN = new THREE.Vector3(0, 0.86, -1.3);   // kde visí sklo ve formě
export const BRUS = new THREE.Vector3(3.0, 1.05, -2.2);    // kde je výrobek u kotouče

function forma3D(forma) {
  const g = new THREE.Group();
  const body = [];
  for (let j = 0; j <= 20; j++) { const v = j / 20; body.push(new THREE.Vector2(profil(forma, v) * 1.05 + 0.035, v * SKLO_VYSKA * 0.92)); }
  const mat = drevo('#6e4a2c');
  for (const s of [0, 1]) {
    const pul = new THREE.Mesh(new THREE.LatheGeometry(body, 20, s * Math.PI, Math.PI), new THREE.MeshStandardMaterial({ map: mat.map, roughness: 0.8, side: THREE.DoubleSide, color: '#b08060' }));
    pul.userData.pul = s;
    g.add(pul);
  }
  const rukojet = box(0.03, 0.03, 0.5, drevo('#5a3c22'), 0, 0.12, 0.3); g.add(rukojet);
  return g;
}

export function vytvorHut(h) {
  const g = new THREE.Group();
  const W = 12, D = 11, H = 5.5;
  // místnost
  const podl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), beton()); podl.rotation.x = -Math.PI / 2; g.add(podl);
  const c = cihly();
  const stena = (w, x, z, ry) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, H), c); s.position.set(x, H / 2, z); s.rotation.y = ry; g.add(s); return s; };
  stena(W, 0, -D / 2, 0); stena(W, 0, D / 2, Math.PI); stena(D, -W / 2, 0, Math.PI / 2); stena(D, W / 2, 0, -Math.PI / 2);
  const strop = new THREE.Mesh(new THREE.PlaneGeometry(W, D), barvaMat('#2a2420', 0.95)); strop.rotation.x = Math.PI / 2; strop.position.y = H; g.add(strop);
  for (let x = -W / 2 + 1; x < W / 2; x += 2.5) g.add(box(0.25, 0.35, D, drevo('#4a3322'), x, H - 0.2, 0));
  // okna vlevo – chladné ranní světlo
  for (const z of [-3, 0.5, 3.5]) {
    g.add(box(0.05, 1.8, 1.4, svitici('#b9d4ec', 1.1), -W / 2 + 0.03, 3.0, z));
    const paprsek = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.4), new THREE.MeshBasicMaterial({ color: '#cfe3ff', transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    paprsek.position.set(-W / 2 + 2, 2.1, z); paprsek.rotation.set(0, 0, -0.55); paprsek.userData.nepevne = true; g.add(paprsek);
  }
  g.add(new THREE.HemisphereLight('#7f9cc0', '#2a1c12', 0.55));
  const okna = new THREE.DirectionalLight('#b8d0f0', 0.7); okna.position.set(-8, 6, 1); g.add(okna);

  // pec (vlevo vzadu): kamenná kopule s otvorem, žhavé sklo uvnitř
  const pec = new THREE.Group();
  pec.add(box(2.2, 1.1, 2.0, kamen('#8f6e58', 'pec'), 0, 0.55, 0));
  const kopule = new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), kamen('#8f6e58', 'pec'));
  kopule.position.y = 1.1; kopule.scale.set(1, 0.9, 0.9); pec.add(kopule);
  const otvor = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), svitici('#ffb347', 2.2));
  otvor.position.set(0, 1.45, 0.98); pec.add(otvor);
  const zarice = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), svitici('#fff1a8', 2.6));
  zarice.position.set(0, 1.42, 0.985); pec.add(zarice);
  pec.add(box(0.5, 2.5, 0.5, cihly(), 0, 3.6, -0.5));
  pec.position.set(-3.6, 0, -3.4); pec.rotation.y = 0.35;
  interaktivni(pec, { id: 'pec', popis: 'Pec – nabrat žhavé sklo', dosah: 4.5, klik: (o) => h.klik('pec', o) });
  g.add(pec);
  const svetloPec = new THREE.PointLight('#ff8a3a', 14, 12, 1.6); svetloPec.position.set(-3.2, 1.6, -2.3); g.add(svetloPec);

  // stojan s formou a píšťalou (uprostřed)
  const stojan = new THREE.Group();
  stojan.add(box(0.7, 0.04, 0.7, kov('#3b3f44', 'stojan'), 0, STOJAN.y - 0.04, 0));
  for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) stojan.add(box(0.05, STOJAN.y - 0.04, 0.05, kov('#3b3f44', 'stojan'), x, (STOJAN.y - 0.04) / 2, z));
  stojan.position.set(STOJAN.x, 0, STOJAN.z); g.add(stojan); g.add(umisti(stinek(0.6), { position: new THREE.Vector3(STOJAN.x, 0.01, STOJAN.z) }));
  const formaMisto = new THREE.Group(); formaMisto.position.copy(STOJAN); g.add(formaMisto);
  // píšťala: svislá trubka nad sklem, otáčí se po 120°
  const pistala = new THREE.Group();
  const trubka = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.3, 10), kov('#9aa0a6', 'pistala'));
  trubka.position.y = SKLO_VYSKA + 0.65; pistala.add(trubka);
  const naustek = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.12, 12), drevo('#5a3c22'));
  naustek.position.y = SKLO_VYSKA + 1.32; pistala.add(naustek);
  // ryska na píšťale ukazuje aktivní stranu (k hráči)
  const ryska = box(0.012, 0.3, 0.012, svitici('#ffd257', 1.5), 0, SKLO_VYSKA + 0.35, 0.02); pistala.add(ryska);
  const sklo = new Sklo3D(); pistala.add(sklo.mesh);
  sklo.mesh.visible = false;
  // šipka u hráče: aktivní strana
  const aktivni = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 10), svitici('#ffd257', 1.6));
  aktivni.rotation.x = -Math.PI / 2; aktivni.position.set(STOJAN.x, STOJAN.y + 0.12, STOJAN.z + 0.22); aktivni.userData.nepevne = true; aktivni.visible = false;
  g.add(aktivni);
  pistala.position.copy(STOJAN);
  // velký neviditelný úchop píšťaly (držením se fouká)
  const uchop = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.5, 8), new THREE.MeshBasicMaterial({ visible: false }));
  uchop.position.y = SKLO_VYSKA + 0.7; pistala.add(uchop);
  interaktivni(pistala, { id: 'pistala', popis: 'Píšťala – drž a foukej', dosah: 3.2, klik: (o) => h.klik('pistala', o), drz: (on) => h.drz('pistala', on) });
  g.add(pistala);

  // stůl s formami (vpravo)
  const stul = new THREE.Group();
  stul.add(box(1.6, 0.08, 0.9, drevo('#7a5a3a'), 0, 0.88, 0));
  for (const [x, z] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) stul.add(box(0.07, 0.88, 0.07, drevo('#5a3c22'), x, 0.44, z));
  stul.position.set(1.9, 0, -0.2); stul.rotation.y = -0.3; g.add(stul);
  const formy = {};
  for (const [i, f] of [[0, 'kulata'], [1, 'kapka']].map((x) => x)) {
    const fg = new THREE.Group();
    const model = forma3D(f); fg.add(model);
    const sil = silueta(f, f === 'kulata' ? '#9fe0ff' : '#ffd08a'); sil.position.y = 0.33; fg.add(sil);
    const cedulka = napis(f === 'kulata' ? 'kulatá' : 'kapka', { sirka: 0.34, vyska: 0.09, pozadi: '#2a1a10', barva: '#ffe2b0', font: 'bold 60px system-ui', px: 256 });
    cedulka.position.set(0, 0.02, 0.2); cedulka.rotation.x = -0.9; fg.add(cedulka);
    const zasah = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.7, 0.45), new THREE.MeshBasicMaterial({ visible: false })); zasah.position.y = 0.3; fg.add(zasah);
    fg.position.set(-0.4 + i * 0.8, 0.92, 0);
    interaktivni(fg, { id: 'forma-' + f, popis: f === 'kulata' ? 'Kulatá forma' : 'Kapkovitá forma', dosah: 3.6, klik: (o) => h.klik('forma-' + f, o) });
    stul.add(fg); formy[f] = fg;
  }

  // brusný kotouč (vpravo vzadu)
  const brus = new THREE.Group();
  brus.add(box(1.2, 0.9, 0.8, kov('#4a5058', 'bruska'), 0.4, 0.45, 0));
  const kotoucTex = canvasTex(128, 128, (ctx) => {
    ctx.fillStyle = '#7d7f84'; ctx.beginPath(); ctx.arc(64, 64, 64, 0, 7); ctx.fill();
    for (let i = 0; i < 400; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.25})`; ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2); }
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(64, 64, 10, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(64, 10); ctx.lineTo(64, 40); ctx.stroke();
  });
  const kotouc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 32), [new THREE.MeshStandardMaterial({ color: '#7d7f84', roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: kotoucTex, roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: kotoucTex, roughness: 0.9 })]);
  kotouc.rotation.x = Math.PI / 2; // osa kotouče podél z
  const kotoucOsa = new THREE.Group(); kotoucOsa.add(kotouc);
  brus.add(kotoucOsa);
  brus.position.set(3.0, 0, BRUS.z);
  kotoucOsa.position.set(0.44, BRUS.y, 0);
  interaktivni(kotoucOsa, { id: 'kotouc', popis: 'Brusný kotouč – brousit', dosah: 3, klik: (o) => h.klik('kotouc', o) });
  g.add(brus);
  // držák výrobku před kotoučem
  const drzak = new THREE.Group();
  drzak.add(box(0.06, BRUS.y - 0.02, 0.06, kov('#3b3f44', 'stojan'), 0, (BRUS.y - 0.02) / 2, 0));
  const vyrobek = new Sklo3D(); vyrobek.mesh.position.y = BRUS.y; drzak.add(vyrobek.mesh);
  // značky 0°, 120°, 240° jako zlaté rysky na výrobku
  const znacky = [];
  for (let i = 0; i < 3; i++) {
    const z = box(0.006, 0.05, 0.006, svitici('#ffd257', 1.4), 0, 0, 0); z.userData.nepevne = true;
    vyrobek.mesh.add(z); znacky.push(z);
  }
  drzak.position.set(BRUS.x, 0, BRUS.z); drzak.visible = false;
  interaktivni(drzak, { id: 'vyrobek', popis: 'Výrobek – otáčej', dosah: 3, klik: (o) => h.klik('vyrobek', o) });
  g.add(drzak);
  const jiskry = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(60 * 3), 3)), new THREE.PointsMaterial({ color: '#ffd9a0', size: 0.02, transparent: true, opacity: 0 }));
  jiskry.userData.nepevne = true; g.add(jiskry);

  // chladicí pec (jen vzhled) a police s výrobky
  g.add(box(1.6, 1.3, 1.0, kov('#555b61', 'chladici'), -4.6, 0.65, 2.6));
  g.add(box(1.3, 0.5, 0.05, svitici('#ff7a2a', 0.5), -4.6, 0.8, 3.12));
  const police = new THREE.Group();
  for (const y of [1.0, 1.6, 2.2]) police.add(box(3, 0.05, 0.4, drevo('#6e4a2c'), 0, y, 0));
  const kousky = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshStandardMaterial({ color: '#a7e3f0', roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.7 }), 18);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
  const barvy = ['#a7e3f0', '#f0d49a', '#c7a7f0', '#a7f0c0', '#f0a7b5'];
  for (let i = 0; i < 18; i++) {
    m.compose(p.set(-1.3 + (i % 6) * 0.5, 1.1 + Math.floor(i / 6) * 0.6, 0), q, sc.set(1, 1.2 + (i % 3) * 0.3, 1));
    kousky.setMatrixAt(i, m); kousky.setColorAt(i, new THREE.Color(barvy[i % 5]));
  }
  police.add(kousky);
  police.position.set(0.5, 0, -D / 2 + 0.25); g.add(police);
  // ocelový mramor (stůl na válení skla) a nářadí
  g.add(box(1.0, 0.05, 0.6, kov('#9aa0a6', 'mramor'), -1.6, 0.85, -1.4));
  g.add(box(0.9, 0.82, 0.5, kov('#3b3f44', 'stojan'), -1.6, 0.41, -1.4));
  g.add(umisti(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.5, 16), drevo('#5a3c22')), { position: new THREE.Vector3(-0.9, 0.25, -2.4) }));
  // vysvětlující tabule
  const info = napis('FORMA × BROUŠENÍ\n1) Žhavé sklo se fouká do formy:\n    forma určí tvar.\n2) Po vychladnutí se na kotouči\n    brousí plošky: ty lámou světlo.', { sirka: 2.4, vyska: 1.5, pozadi: '#1e2a22', barva: '#f0ead8', font: '40px system-ui', zarovnani: 'left', px: 1024 });
  info.position.set(2.2, 2.6, -D / 2 + 0.06); g.add(info);
  interaktivni(info, { id: 'info', popis: 'Tabule: forma × broušení', dosah: 7, klik: (o) => h.klik('info', o) });
  // Ema (vymyšlená sklářka)
  const ema = postava({ kosile: '#8a5a44', kalhoty: '#2f3340', vlasy: '#7a3f22', zastera: '#5b4a3a', vyska: 1.66 });
  ema.position.set(-1.9, 0, -0.2); ema.rotation.y = 0.9; g.add(ema); g.add(umisti(stinek(0.4), { position: new THREE.Vector3(-1.9, 0.01, -0.2) }));
  interaktivni(ema, { id: 'ema', popis: 'Ema', dosah: 4, klik: (o) => h.klik('ema', o) });
  // dveře ven
  const dvere = new THREE.Group();
  dvere.add(box(1.6, 2.6, 0.1, drevo('#5a3c22'), 0, 1.3, 0));
  dvere.add(box(1.3, 2.2, 0.02, svitici('#cfe0f2', 0.7), 0, 1.25, -0.06));
  dvere.position.set(0, 0, D / 2 - 0.06);
  interaktivni(dvere, { id: 'dvere-ven', popis: 'Ven – odnést výrobek na nádraží', dosah: 4.5, klik: (o) => h.klik('dvere-ven', o) });
  g.add(dvere);

  const jiskryData = Array.from({ length: 60 }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), zivot: 0 }));
  return {
    id: 'hut', skupina: g, podlahy: [podl], oblasti: [[-W / 2 + 0.6, W / 2 - 0.6, -D / 2 + 0.8, D / 2 - 0.6]],
    objekty: { pec, pistala, sklo, formy, formaMisto, stul, kotouc, kotoucOsa, drzak, vyrobek, znacky, ema, dvere, aktivni, otvor, svetloPec, info },
    spawn: { sklarna: { x: 0.2, z: 1.6, yaw: -0.55 } },
    pozice: { foukani: { x: 0, z: 0.1, yaw: 0 }, brus: { x: 2.3, z: -0.9, yaw: -0.55 } },
    vyskaPodlahy: () => 0,
    forma3D,
    jiskry(n = 20) {
      for (let i = 0; i < n; i++) {
        const j = jiskryData.find((x) => x.zivot <= 0); if (!j) break;
        j.p.set(BRUS.x + 0.12, BRUS.y, BRUS.z); j.v.set(0.5 + Math.random(), Math.random() * 1.2, (Math.random() - 0.5) * 1.4); j.zivot = 0.4 + Math.random() * 0.4;
      }
    },
    update(dt, t) {
      const pl = 0.85 + Math.sin(t * 7.3) * 0.08 + Math.sin(t * 13.1) * 0.05;
      svetloPec.intensity = 14 * pl;
      otvor.material.color.setRGB(2.2 * pl, 1.4 * pl, 0.5 * pl);
      kotouc.rotation.y += dt * 12;
      const pos = jiskry.geometry.attributes.position;
      let zive = 0;
      jiskryData.forEach((j, i) => {
        if (j.zivot > 0) { j.zivot -= dt; j.v.y -= 4 * dt; j.p.addScaledVector(j.v, dt); zive++; }
        pos.setXYZ(i, j.p.x, j.zivot > 0 ? j.p.y : -10, j.p.z);
      });
      pos.needsUpdate = true;
      jiskry.material.opacity = zive ? 1 : 0;
    },
  };
}
