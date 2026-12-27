// Lokace Vlak: interiér motorového vozu a údolí Berounky, které se za okny skutečně pohybuje.
// Krajina je schematická (zkrácené vzdálenosti, vymyšlené tvary svahů), ne přesné zaměření tratě 174.
import * as THREE from '/three.module.min.js';
import { canvasTex, napis, box, interaktivni, nahoda, umisti } from './pomoc.js';
import { trava, kamen, kov, barvaMat, svitici, kolej, beton, drevo } from './materialy.js';
import { obloha, stromy } from './beroun.js';
import { hhmm } from './jizdne.js';

// polohy stanic podél údolí (m, zkrácené)
export const KM = { beroun: 0, zavodi: 220, hyskov: 640, nizbor: 1120 };
const SEKUND_NA_MINUTU = 3; // 12 min jízdy ≈ 36 s animace

/** Plán jízdy: časy (min) → poloha (m). Vrací funkci poloha(minuta) a délku animace. */
export function planJizdy(usek) {
  const body = [];
  for (const z of usek.zastavky) {
    body.push({ t: z.prijezd, s: KM[z.stanice], stanice: z.stanice });
    if (z.odjezd !== z.prijezd) body.push({ t: z.odjezd, s: KM[z.stanice], stanice: z.stanice });
  }
  const t0 = usek.odjezd, t1 = usek.prijezd;
  const poloha = (t) => {
    if (t <= body[0].t) return body[0].s;
    for (let i = 1; i < body.length; i++) {
      const a = body[i - 1], b = body[i];
      if (t <= b.t) {
        if (b.t === a.t) return b.s;
        const u = (t - a.t) / (b.t - a.t);
        const e = u * u * (3 - 2 * u);
        return a.s + (b.s - a.s) * e;
      }
    }
    return body[body.length - 1].s;
  };
  return { poloha, t0, t1, delka: (t1 - t0) * SEKUND_NA_MINUTU, body };
}

export function vytvorVlak(h, { zpet = false } = {}) {
  const g = new THREE.Group();
  const r = nahoda(77);
  g.add(obloha('#a9bdd3', '#e2d6c6', new THREE.Vector3(-40, 25, -60)));
  g.add(new THREE.HemisphereLight('#dce8f5', '#5d5040', 1.15));
  const sun = new THREE.DirectionalLight('#ffe0b8', 1.4); sun.position.set(-40, 30, -60); g.add(sun);

  // ---------- interiér vozu (stojí na místě, okna na straně −z i +z) ----------
  const vuz = new THREE.Group();
  const L = 14, W = 2.8, H = 2.35, OKNO_Y0 = 0.85, OKNO_Y1 = 1.95;
  const stena = barvaMat('#e9ece6', 0.6), seda = barvaMat('#c7ccd0', 0.6);
  vuz.add(box(L, 0.1, W, barvaMat('#555c63', 0.9), 0, -0.05, 0));
  vuz.add(box(L, 0.1, W, barvaMat('#f4f5f2', 0.5), 0, H + 0.05, 0));
  for (const sz of [-1, 1]) {
    vuz.add(box(L, OKNO_Y0, 0.08, stena, 0, OKNO_Y0 / 2, sz * W / 2));
    vuz.add(box(L, H - OKNO_Y1, 0.08, stena, 0, (H + OKNO_Y1) / 2, sz * W / 2));
    for (let x = -L / 2; x <= L / 2; x += 1.9) vuz.add(box(0.36, OKNO_Y1 - OKNO_Y0, 0.12, seda, x, (OKNO_Y0 + OKNO_Y1) / 2, sz * W / 2));
    vuz.add(box(L, 0.05, 0.25, seda, 0, OKNO_Y0, sz * (W / 2 - 0.1))); // parapet
  }
  // čelní stěny s dveřmi
  for (const sx of [-1, 1]) {
    vuz.add(box(0.08, H, 0.8, stena, sx * L / 2, H / 2, -1.0));
    vuz.add(box(0.08, H, 0.8, stena, sx * L / 2, H / 2, 1.0));
    vuz.add(box(0.08, 0.35, 1.2, stena, sx * L / 2, H - 0.17, 0));
  }
  // dveře ven (klik = vystoupit, jen když vlak stojí v cílové stanici)
  const dvere = new THREE.Group();
  const kridla = [];
  for (const dz of [-0.3, 0.3]) {
    const k = box(0.06, 2.0, 0.6, barvaMat('#1f7a45', 0.5), 0, 1.0, dz);
    dvere.add(k); kridla.push(k);
  }
  const tlacitko = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshBasicMaterial({ color: '#58e07a', toneMapped: false }));
  tlacitko.position.set(-0.05, 1.1, -0.75); tlacitko.rotation.y = -Math.PI / 2; dvere.add(tlacitko);
  const pruchod = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.0, 1.3), new THREE.MeshBasicMaterial({ visible: false }));
  pruchod.position.set(-0.1, 1.0, 0); dvere.add(pruchod); // otevřené dveře jdou trefit i v průchodu
  dvere.position.set(L / 2 - 0.02, 0, 0);
  interaktivni(dvere, { id: 'dvere-ven', popis: 'Dveře – vystoupit', dosah: 9, klik: (o) => h.klik('dvere-ven', o) });
  vuz.add(dvere);
  // sedadla (instancovaná) – dvojice proti sobě u oken
  const sedadlo = new THREE.Group();
  const sedak = new THREE.BoxGeometry(0.5, 0.12, 0.95), operadlo = new THREE.BoxGeometry(0.1, 0.55, 0.95);
  const latka = barvaMat('#2f5d8a', 0.95);
  const pozice = [];
  for (let x = -L / 2 + 1.0; x < L / 2 - 1; x += 1.9) for (const sz of [-1, 1]) pozice.push([x, sz], [x + 0.95, sz]);
  const iSedak = new THREE.InstancedMesh(sedak, latka, pozice.length), iOper = new THREE.InstancedMesh(operadlo, latka, pozice.length);
  const m = new THREE.Matrix4();
  pozice.forEach(([x, sz], i) => {
    const otoceni = i % 2 === 0 ? 1 : -1;
    m.makeTranslation(x, 0.45, sz * (W / 2 - 0.62)); iSedak.setMatrixAt(i, m);
    m.makeTranslation(x - otoceni * 0.25, 0.76, sz * (W / 2 - 0.62)); iOper.setMatrixAt(i, m);
  });
  sedadlo.add(iSedak, iOper); vuz.add(sedadlo);
  // stolek u okna se střepem (bonus v Hýskově)
  vuz.add(box(0.5, 0.04, 0.4, drevo('#7a5a3a'), 0.5, 0.75, -(W / 2 - 0.3)));
  const strep = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshStandardMaterial({ color: '#bfefff', emissive: '#5fb8d8', emissiveIntensity: 0.4, metalness: 0.9, roughness: 0.05 }));
  strep.scale.set(1, 0.35, 1.4); strep.position.set(0.5, 0.79, -(W / 2 - 0.3));
  const strepZasah = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  strep.add(strepZasah);
  interaktivni(strep, { id: 'strep-vlak', popis: 'Střep – zachytit odraz', dosah: 3.5, klik: (o) => h.klik('strep-vlak', o) });
  vuz.add(strep);
  // tyče a světla
  for (let x = -L / 2 + 2; x < L / 2; x += 3) {
    vuz.add(umisti(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, H, 8), kov('#c9ced3', 'tyc')), { position: new THREE.Vector3(x, H / 2, 0.35) }));
    vuz.add(box(1.6, 0.03, 0.25, svitici('#f6f3e8', 1.2), x, H - 0.02, 0));
  }
  // ukazatel zastávek nad dveřmi
  const ukazatelTex = canvasTex(1024, 160, () => {});
  const ukazatel = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.31), new THREE.MeshBasicMaterial({ map: ukazatelTex, toneMapped: false }));
  ukazatel.position.set(L / 2 - 0.06, 2.12, 0); ukazatel.rotation.y = -Math.PI / 2;
  vuz.add(ukazatel);
  const kreslitUkazatel = (text1, text2, cas) => {
    const ctx = ukazatelTex.image.getContext('2d');
    ctx.fillStyle = '#0b0f14'; ctx.fillRect(0, 0, 1024, 160);
    ctx.fillStyle = '#ffb648'; ctx.font = 'bold 56px monospace'; ctx.textBaseline = 'middle';
    ctx.fillText(text1, 24, 52);
    ctx.fillStyle = '#e8eef5'; ctx.font = '44px monospace'; ctx.fillText(text2, 24, 120);
    ctx.fillStyle = '#7fd8ff'; ctx.font = 'bold 56px monospace'; ctx.textAlign = 'right'; ctx.fillText(cas, 1000, 52); ctx.textAlign = 'left';
    ukazatelTex.needsUpdate = true;
  };
  g.add(vuz);

  // pevný horizont (volitelná pomůcka proti nevolnosti): svítící linka v okně ve výšce horizontu
  const horizont = new THREE.Group();
  for (const sz of [-1, 1]) {
    const l = box(L, 0.012, 0.01, svitici('#9fe3ff', 1), 0, 1.15, sz * (W / 2 + 0.07));
    horizont.add(l);
  }
  horizont.visible = false; g.add(horizont);

  // ---------- údolí (pohybuje se kolem vozu) ----------
  const venku = new THREE.Group();
  const DELKA = 1500, X0 = -200;
  // terén: řeka na straně −z, svahy z obou stran
  const teren = new THREE.PlaneGeometry(DELKA, 260, 300, 52);
  teren.rotateX(-Math.PI / 2);
  const p = teren.attributes.position;
  const barvy = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + X0 + DELKA / 2, z = p.getZ(i);
    let y = 0;
    const vlna = Math.sin(x * 0.012) * 6 + Math.sin(x * 0.031 + 1) * 3;
    if (z < -24) y = Math.pow((-z - 24) / 10, 1.5) * 6 + vlna * Math.min(1, (-z - 24) / 30);           // protější svah
    else if (z < -6) y = -1.4;                                                                          // řeka
    else if (z < 4) y = 0;                                                                              // náspy, trať
    else y = Math.pow((z - 4) / 10, 1.4) * 5 + vlna * Math.min(1, (z - 4) / 30);                       // svah za tratí
    if (z < -24 && Math.sin(x * 0.02) > 0.7) y += (-z - 24) * 0.35;                                      // skály
    p.setY(i, y);
    const skala = z < -24 && Math.sin(x * 0.02) > 0.7 && y > 8;
    c.set(skala ? '#8a8173' : y < -1 ? '#3f5a52' : y > 22 ? '#4b6340' : '#5f7a45');
    c.offsetHSL(0, 0, (Math.sin(x * 0.7 + z) * 0.5) * 0.04);
    barvy.set([c.r, c.g, c.b], i * 3);
  }
  teren.setAttribute('color', new THREE.BufferAttribute(barvy, 3));
  teren.computeVertexNormals();
  const terMesh = new THREE.Mesh(teren, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  terMesh.position.x = X0 + DELKA / 2;
  venku.add(terMesh);
  const voda = new THREE.Mesh(new THREE.PlaneGeometry(DELKA, 17), new THREE.MeshStandardMaterial({ color: '#56737d', roughness: 0.12, metalness: 0.35 }));
  voda.rotation.x = -Math.PI / 2; voda.position.set(X0 + DELKA / 2, -0.75, -15); venku.add(voda);
  // trať (druhá kolej vedle) a sloupy
  const k2 = kolej(DELKA, X0); k2.position.z = -3.6; venku.add(k2);
  const sloupy = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.1, 6, 6), kov('#6e7378', 'sloup'), Math.floor(DELKA / 50));
  for (let i = 0; i < sloupy.count; i++) { m.makeTranslation(X0 + i * 50, 3, 3.2); sloupy.setMatrixAt(i, m); }
  venku.add(sloupy);
  // stromy na svazích
  const body = [];
  for (let i = 0; i < 520; i++) {
    const x = X0 + r() * DELKA;
    const strana = r() < 0.55 ? -1 : 1;
    const z = strana < 0 ? -27 - r() * 70 : 7 + r() * 60;
    const vlna = Math.sin(x * 0.012) * 6 + Math.sin(x * 0.031 + 1) * 3;
    let y = strana < 0 ? Math.pow((-z - 24) / 10, 1.5) * 6 + vlna * Math.min(1, (-z - 24) / 30) : Math.pow((z - 4) / 10, 1.4) * 5 + vlna * Math.min(1, (z - 4) / 30);
    if (strana < 0 && Math.sin(x * 0.02) > 0.7) continue;
    body.push([x, z, y - 0.3]);
  }
  venku.add(stromy(body, r, { vyska: [7, 13], barvy: ['#3b5a30', '#4f7038'] }));
  // stanice podél tratě
  const jmena = { beroun: 'Beroun', zavodi: 'Beroun-Závodí', hyskov: 'Hýskov', nizbor: 'Nižbor' };
  const zastavky = {};
  for (const [id, s] of Object.entries(KM)) {
    const st = new THREE.Group();
    st.add(box(90, 0.55, 3.5, beton(), 0, 0.27, 3.4));
    st.add(box(90, 0.05, 0.2, svitici('#f2d03b', 0.8), 0, 0.56, 1.75));
    const cedule = napis(jmena[id], { sirka: 3.6, vyska: 0.6, pozadi: '#16212b', barva: '#ffffff', font: 'bold 80px system-ui' });
    cedule.position.set(0, 2.6, 4.4); cedule.rotation.y = Math.PI; st.add(cedule);
    const cedule2 = cedule.clone(); cedule2.position.set(30, 2.6, 4.4); st.add(cedule2);
    for (const x of [-1.6, 1.6, 28.4, 31.6]) st.add(box(0.1, 2.6, 0.1, kov('#22272b', 'lampa'), x, 1.4, 4.4));
    if (id === 'hyskov') {
      // vápenka nad Hýskovem (schematicky) a volavka u řeky – to zachytí střep
      const vapenka = box(12, 14, 8, barvaMat('#b8b2a5', 0.9), -40, 7, -45); st.add(vapenka);
      st.add(box(2, 20, 2, barvaMat('#9d978a', 0.9), -32, 14, -42));
      const volavka = new THREE.Group();
      volavka.add(umisti(new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.4, 4, 8), barvaMat('#9aa3ad')), { position: new THREE.Vector3(0, 0.9, 0), rotation: new THREE.Euler(0, 0, 1.1) }));
      volavka.add(umisti(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8), barvaMat('#9aa3ad')), { position: new THREE.Vector3(0.2, 1.4, 0) }));
      volavka.add(umisti(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9), barvaMat('#c9a24a')), { position: new THREE.Vector3(0, 0.4, 0) }));
      volavka.position.set(6, -0.7, -10); st.add(volavka);
    }
    if (id === 'nizbor') {
      const hrad = new THREE.Group();
      hrad.add(box(30, 10, 14, barvaMat('#e6dccb', 0.9), 0, 5, 0));
      hrad.add(umisti(new THREE.Mesh(new THREE.ConeGeometry(12, 6, 4), barvaMat('#6b3a2a', 0.8)), { position: new THREE.Vector3(0, 13, 0), rotation: new THREE.Euler(0, Math.PI / 4, 0), scale: new THREE.Vector3(1.4, 1, 0.65) }));
      hrad.position.set(-20, 40, 90); st.add(hrad);
    }
    st.position.x = s; venku.add(st);
    zastavky[id] = st;
  }
  venku.position.y = -1.35; // podlaha vozu je ~1,3 m nad kolejemi
  g.add(venku);

  let posledniText = '';
  return {
    id: 'vlak', skupina: g, podlahy: [vuz.children[0]], oblasti: [[-L / 2 + 0.4, L / 2 - 0.4, -0.85, 0.85]],
    objekty: { dvere, kridla, strep, venku, horizont, voda },
    spawn: { jizda_tam: { x: -0.35, z: -0.5, yaw: -0.25 }, jizda_zpet: { x: -0.35, z: -0.5, yaw: -0.25 } },
    vyskaPodlahy: () => 0,
    sedi: true,
    /** s = poloha vlaku v metrech; venku se posune opačně. */
    nastavPolohu(s) { venku.position.x = -s; },
    ukazatel(text1, text2, cas) { const k = text1 + text2 + cas; if (k !== posledniText) { posledniText = k; kreslitUkazatel(text1, text2, hhmm(cas)); } },
    update(dt, t) { voda.material.color.setHSL(0.53, 0.18, 0.4 + Math.sin(t * 0.7) * 0.01); },
    jmena,
  };
}
