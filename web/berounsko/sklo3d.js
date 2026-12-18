// Skleněný výrobek jako skutečně deformovaná geometrie: tvar formy × dávky na třech stranách × zbroušené plošky.
// Stejná funkce kreslí sklo v huti i přesně uložený výrobek GlassMade u brány.
import * as THREE from '/three.module.min.js';

const SEG = 72, VRS = 34;
const VYSKA = 0.24, R = 0.085;

/** Profil formy v závislosti na výšce v (0 dno, 1 hrdlo) – poloměr bez dávek. */
export function profil(forma, v) {
  if (forma === 'kapka') {
    const t = Math.sin(Math.PI * Math.pow(v, 0.62));
    return R * (0.12 + 1.02 * t * (1 - 0.42 * v));
  }
  const t = Math.sin(Math.PI * v);
  return R * (0.14 + 0.98 * Math.pow(t, 0.75));
}

/** Vážená dávka v úhlu θ (stupně, lokální úhel výrobku); strany leží na 0°, 120°, 240°. */
export function davkaVUhlu(davky, theta) {
  let s = 0, w = 0;
  for (let i = 0; i < 3; i++) {
    const c = Math.cos(((theta - i * 120) * Math.PI) / 180);
    const k = c > 0 ? c * c : 0;
    s += k * davky[i]; w += k;
  }
  return w > 0 ? s / w : 0;
}

const nafouknuti = (d) => 0.32 + 0.68 * (d / 30);

export class Sklo3D {
  constructor() {
    const geo = new THREE.BufferGeometry();
    const n = (SEG + 1) * (VRS + 1);
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const idx = [];
    for (let j = 0; j < VRS; j++) for (let i = 0; i < SEG; i++) {
      const a = j * (SEG + 1) + i, b = a + SEG + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    geo.setIndex(idx);
    this.geo = geo;
    this.mat = new THREE.MeshStandardMaterial({
      vertexColors: true, transparent: true, opacity: 0.62, roughness: 0.06, metalness: 0.25,
      emissive: new THREE.Color('#ff6a1a'), emissiveIntensity: 0, side: THREE.DoubleSide, depthWrite: false,
    });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.renderOrder = 2;
    // jádro: lehce tmavší vnitřek, ať sklo působí hmotně i bez drahé transmise
    this.jadro = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#cfe8ef', transparent: true, opacity: 0.18, side: THREE.BackSide, depthWrite: false }));
    this.mesh.add(this.jadro);
    this.parametry = null;
    this.nastav({ forma: 'kulata', davky: [30, 30, 30], facety: [null, null, null] });
  }

  /** @param {{forma:string, davky:number[], facety?:(number|null)[], zvyrazni?:number[], zar?:number, barva?:string}} p */
  nastav(p) {
    const { forma, davky, facety = [null, null, null], zvyrazni = [], zar = 0, barva = forma === 'kapka' ? '#ffd9a0' : '#bff0ea' } = p;
    const pos = this.geo.attributes.position, col = this.geo.attributes.color;
    const zakl = new THREE.Color(barva), cervena = new THREE.Color('#ff3b3b'), c = new THREE.Color();
    const rov = profil(forma, 0.5) * nafouknuti(30);
    const rovina = rov * 0.86;
    for (let j = 0; j <= VRS; j++) {
      const v = j / VRS;
      const y = v * VYSKA;
      const p0 = profil(forma, v);
      for (let i = 0; i <= SEG; i++) {
        const th = (i / SEG) * 360;
        const d = davkaVUhlu(davky, th);
        let r = p0 * (v > 0.9 ? 1 : nafouknuti(d));
        // hrdlo zůstává úzké (u píšťaly)
        if (v > 0.9) r = Math.min(r, R * 0.3);
        // zbroušené plošky: rovina kolmá na směr plošky
        for (const f of facety) {
          if (f == null) continue;
          const cs = Math.cos(((th - f) * Math.PI) / 180);
          if (cs > 0.05 && r * cs > rovina) r = rovina / cs;
        }
        const a = (th * Math.PI) / 180;
        const k = j * (SEG + 1) + i;
        pos.setXYZ(k, Math.sin(a) * r, y, Math.cos(a) * r);
        c.copy(zakl);
        for (const z of zvyrazni) {
          const cz = Math.cos(((th - z * 120) * Math.PI) / 180);
          if (cz > 0.5) c.lerp(cervena, (cz - 0.5) * 1.6);
        }
        col.setXYZ(k, c.r, c.g, c.b);
      }
    }
    pos.needsUpdate = true; col.needsUpdate = true;
    this.geo.computeVertexNormals();
    this.geo.computeBoundingSphere();
    this.mat.emissiveIntensity = zar * 2.2;
    this.mat.opacity = 0.62 + zar * 0.3;
    this.parametry = p;
  }

  dispose() { this.geo.dispose(); this.mat.dispose(); this.jadro.material.dispose(); }
}

export const SKLO_VYSKA = VYSKA;

/** Průsvitná silueta formy (kolik místa má sklo vyplnit). */
export function silueta(forma, barva = '#9fd8ff') {
  const body = [];
  for (let j = 0; j <= 24; j++) { const v = j / 24; body.push(new THREE.Vector2(profil(forma, v) * 1.02, v * VYSKA)); }
  const m = new THREE.Mesh(new THREE.LatheGeometry(body, 40), new THREE.MeshBasicMaterial({ color: barva, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
  const hrany = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.LatheGeometry(body, 12), 30), new THREE.LineBasicMaterial({ color: barva, transparent: true, opacity: 0.5 }));
  m.add(hrany);
  m.userData.nepevne = true;
  return m;
}
