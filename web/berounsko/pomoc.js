// Společné pomůcky pro 3D: procedurální textury z canvasu, nápisy, uvolňování zdrojů, malé tvary.
import * as THREE from '/three.module.min.js';

/** Deterministický náhodný generátor (stejná scéna při každém načtení). */
export function nahoda(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}

/** Textura nakreslená do canvasu. Sdílené textury se neuvolňují při odchodu z lokace. */
export function canvasTex(w, h, kresli, { opak = [1, 1], srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  kresli(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(opak[0], opak[1]);
  t.anisotropy = 4;
  return t;
}

const sdilene = new Map();
/** Sdílený materiál (cache podle klíče), přežije výměnu lokací. */
export function sdilenyMat(klic, vyrob) {
  if (!sdilene.has(klic)) {
    const m = vyrob();
    m.userData.sdileny = true;
    if (m.map) m.map.userData.sdileny = true;
    sdilene.set(klic, m);
  }
  return sdilene.get(klic);
}

/** Uvolní geometrie, materiály a textury skupiny (kromě sdílených). */
export function uvolni(obj) {
  obj.traverse((o) => {
    if (o.geometry && !o.geometry.userData.sdileny) o.geometry.dispose();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of mats) {
      if (m.userData.sdileny) continue;
      for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'alphaMap']) if (m[k] && !m[k].userData.sdileny) m[k].dispose();
      m.dispose();
    }
  });
}

/** Nápis jako plocha s canvas texturou. */
export function napis(text, { sirka = 2, vyska = 0.5, barva = '#fff', pozadi = '#1d3557', font = 'bold 64px system-ui, sans-serif', okraj = 0, zarovnani = 'center', px = 512 } = {}) {
  const pw = px, ph = Math.round(px * vyska / sirka);
  const tex = canvasTex(pw, ph, (ctx, w, h) => {
    if (pozadi) { ctx.fillStyle = pozadi; ctx.fillRect(0, 0, w, h); }
    if (okraj) { ctx.strokeStyle = barva; ctx.lineWidth = okraj; ctx.strokeRect(okraj / 2, okraj / 2, w - okraj, h - okraj); }
    ctx.fillStyle = barva; ctx.font = font; ctx.textAlign = zarovnani; ctx.textBaseline = 'middle';
    const radky = String(text).split('\n');
    const lh = h / (radky.length + 0.2);
    radky.forEach((r, i) => ctx.fillText(r, zarovnani === 'center' ? w / 2 : 16, lh * (i + 0.6)));
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(sirka, vyska), new THREE.MeshBasicMaterial({ map: tex, transparent: !pozadi, toneMapped: false }));
  return m;
}

export function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

/** Interaktivní objekt: id, popis (nápověda), dosah v metrech a obsluha. */
export function interaktivni(obj, { id, popis, dosah = 3.2, klik, drz }) {
  obj.userData.interakce = { id, popis, dosah, klik, drz };
  return obj;
}

/** Jednoduchá postava (vymyšlená, nikoho skutečného nepředstavuje). */
export function postava({ kosile = '#6b8fb5', kalhoty = '#3a3f4a', vlasy = '#5a3a22', kuze = '#e8b996', zastera = null, vyska = 1.68 } = {}) {
  const g = new THREE.Group();
  const s = vyska / 1.68;
  const mk = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const telo = new THREE.Mesh(new THREE.CapsuleGeometry(0.2 * s, 0.5 * s, 4, 10), mk(kosile));
  telo.position.y = 1.12 * s; g.add(telo);
  for (const x of [-0.09, 0.09]) {
    const noha = new THREE.Mesh(new THREE.CapsuleGeometry(0.075 * s, 0.62 * s, 4, 8), mk(kalhoty));
    noha.position.set(x * s, 0.42 * s, 0); g.add(noha);
    const bota = box(0.11 * s, 0.07 * s, 0.24 * s, mk('#2a211b'), x * s, 0.04 * s, 0.04 * s); g.add(bota);
  }
  for (const x of [-0.25, 0.25]) {
    const ruka = new THREE.Mesh(new THREE.CapsuleGeometry(0.06 * s, 0.5 * s, 4, 8), mk(kosile));
    ruka.position.set(x * s, 1.1 * s, 0.02); ruka.rotation.z = x > 0 ? 0.12 : -0.12; g.add(ruka);
    const dlan = new THREE.Mesh(new THREE.SphereGeometry(0.055 * s, 10, 8), mk(kuze, 0.6));
    dlan.position.set(x * 1.12 * s, 0.8 * s, 0.03); g.add(dlan);
  }
  const krk = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.06 * s, 0.1 * s, 10), mk(kuze, 0.6));
  krk.position.y = 1.5 * s; g.add(krk);
  const hlava = new THREE.Mesh(new THREE.SphereGeometry(0.115 * s, 20, 16), mk(kuze, 0.55));
  hlava.position.y = 1.62 * s; hlava.scale.set(1, 1.12, 1.05); g.add(hlava);
  const vl = new THREE.Mesh(new THREE.SphereGeometry(0.122 * s, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mk(vlasy, 0.9));
  vl.position.y = 1.64 * s; vl.rotation.x = -0.25; g.add(vl);
  const culik = new THREE.Mesh(new THREE.SphereGeometry(0.06 * s, 10, 8), mk(vlasy, 0.9));
  culik.position.set(0, 1.6 * s, -0.13 * s); g.add(culik);
  for (const x of [-0.04, 0.04]) {
    const oko = new THREE.Mesh(new THREE.SphereGeometry(0.014 * s, 8, 6), mk('#1b1b1b', 0.3));
    oko.position.set(x * s, 1.64 * s, 0.105 * s); g.add(oko);
  }
  if (zastera) {
    const z = box(0.34 * s, 0.6 * s, 0.02, mk(zastera, 0.95), 0, 1.0 * s, 0.2 * s);
    g.add(z);
  }
  g.userData.hlava = hlava;
  return g;
}

/** Měkký kulatý „stín“ pod objektem (místo drahých stínových map). */
export function stinek(r = 0.5) {
  const tex = sdilenyMat('stinek', () => {
    const t = canvasTex(64, 64, (ctx) => {
      const gr = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
      gr.addColorStop(0, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, 64, 64);
    });
    return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false });
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), tex);
  m.rotation.x = -Math.PI / 2; m.position.y = 0.01;
  m.userData.nepevne = true;
  return m;
}

/** Nastaví polohu/rotaci/měřítko (position atd. jsou v three.js jen pro čtení, nejde je přiřadit). */
export function umisti(o, { position, rotation, scale } = {}) {
  if (position) o.position.copy(position);
  if (rotation) o.rotation.copy(rotation);
  if (scale) o.scale.copy(scale);
  return o;
}
