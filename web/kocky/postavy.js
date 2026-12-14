// Postavičky a zvieratká – vlastné kockové návrhy (3D pre ostrov a dom, 2D SVG pre stanice).
import * as THREE from '/three.module.min.js';

// ---------- postavičky (hráč si vyberie, za koho hrá) ----------
// Každá: farba hlavy (kocka), tvár (16×16 pixelov), farba nôh, doplnok navrchu.
export const POSTAVY = {
  kubko:  { meno: 'Kubko',  hlava: ['#ffb43a', '#f7a62a', '#ffc04f'], bok: '#f29a1f', nohy: '#3b6fd1' },
  robot:  { meno: 'Robot',  hlava: ['#aeb8c4', '#9eaab8', '#bcc5cf'], bok: '#8793a1', nohy: '#59636e' },
  rytier: { meno: 'Rytier', hlava: ['#d9dee4', '#c9cfd6', '#e6eaee'], bok: '#aab2bb', nohy: '#7a4e2a' },
  drak:   { meno: 'Dráčik', hlava: ['#9b59d6', '#8d4cc8', '#a868e0'], bok: '#7a3fb0', nohy: '#6a34a0' },
  piratka:{ meno: 'Pirátka', hlava: ['#f2c7a5', '#eab994', '#f7d3b6'], bok: '#d9a882', nohy: '#26324a' },
};
export const POSTAVY_ID = Object.keys(POSTAVY);

// tvár: zoznam obdĺžnikov [x, y, w, h, farba] na mriežke 16×16
function tvar(id) {
  const oci = (f = '#26324a', b = '#fff') => [[3, 5, 4, 4, b], [9, 5, 4, 4, b], [5, 6, 2, 3, f], [11, 6, 2, 3, f]];
  const usmev = (f = '#7a3b10') => [[6, 11, 4, 1, f], [5, 10, 1, 1, f], [10, 10, 1, 1, f]];
  switch (id) {
    case 'robot': return [[2, 4, 12, 6, '#2b3440'], [4, 6, 3, 2, '#5ff3f0'], [9, 6, 3, 2, '#5ff3f0'], [5, 12, 6, 2, '#2b3440'], [6, 12, 1, 2, '#ffd23f'], [9, 12, 1, 2, '#ffd23f']];
    case 'rytier': return [[0, 0, 16, 3, '#aab2bb'], [2, 6, 12, 2, '#1b1f24'], [7, 8, 2, 7, '#1b1f24'], [4, 10, 2, 1, '#1b1f24'], [10, 10, 2, 1, '#1b1f24']];
    case 'drak': return [...oci('#1b1f24', '#ffe45c'), [5, 11, 6, 2, '#5a2a8a'], [6, 13, 1, 1, '#fff'], [9, 13, 1, 1, '#fff'], [2, 10, 2, 1, '#ff8fb0'], [12, 10, 2, 1, '#ff8fb0']];
    case 'piratka': return [[0, 0, 16, 4, '#e53935'], [0, 4, 16, 1, '#b71c1c'], [3, 6, 4, 4, '#1b1f24'], [2, 7, 12, 1, '#1b1f24'], [9, 6, 4, 4, '#fff'], [11, 7, 2, 3, '#26324a'], ...usmev('#a0402a'), [2, 10, 2, 1, '#ff9e8a'], [12, 10, 2, 1, '#ff9e8a']];
    default: return [...oci(), [2, 10, 2, 1, '#ff7f6e'], [12, 10, 2, 1, '#ff7f6e'], ...usmev()];
  }
}

function texturaTvare(id) {
  const p = POSTAVY[id], c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = p.hlava[(x * 7 + y * 13) % 3]; g.fillRect(x, y, 1, 1); }
  for (const [x, y, w, h, f] of tvar(id)) { g.fillStyle = f; g.fillRect(x, y, w, h); }
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const box = (w, h, d, farba, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), farba instanceof THREE.Material ? farba : new THREE.MeshLambertMaterial({ color: farba })); m.position.set(x, y, z); return m; };

// Vráti skupinu: userData.hlava (na poskakovanie), userData.nohy (na chôdzu). Predok pozerá na +z.
export function postava3D(id = 'kubko') {
  const p = POSTAVY[id] || POSTAVY.kubko;
  const g = new THREE.Group();
  const telo = new THREE.MeshLambertMaterial({ color: p.hlava[0] });
  const tvarM = new THREE.MeshLambertMaterial({ map: texturaTvare(id) });
  const hlava = new THREE.Group(); hlava.position.y = 0.75; g.add(hlava);
  hlava.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), [telo, telo, telo, telo, tvarM, telo]));
  const nohy = [];
  for (const x of [-0.2, 0.2]) { const n = box(0.22, 0.35, 0.22, p.nohy, x, 0.18, 0); g.add(n); nohy.push(n); }
  if (id === 'kubko') {
    const list = new THREE.MeshLambertMaterial({ color: '#4fb83a' });
    hlava.add(box(0.08, 0.22, 0.08, list, 0, 0.5, 0));
    const l1 = box(0.26, 0.08, 0.16, list, -0.13, 0.61, 0); l1.rotation.z = 0.4; hlava.add(l1);
    const l2 = box(0.26, 0.08, 0.16, list, 0.13, 0.65, 0); l2.rotation.z = -0.4; hlava.add(l2);
  } else if (id === 'robot') {
    hlava.add(box(0.06, 0.3, 0.06, '#59636e', 0, 0.55, 0), box(0.16, 0.16, 0.16, '#e53935', 0, 0.75, 0));
    hlava.add(box(0.1, 0.24, 0.24, '#59636e', -0.45, 0, 0), box(0.1, 0.24, 0.24, '#59636e', 0.45, 0, 0));
  } else if (id === 'rytier') {
    hlava.add(box(0.12, 0.3, 0.5, '#e53935', 0, 0.55, -0.05));
  } else if (id === 'drak') {
    hlava.add(box(0.12, 0.22, 0.12, '#ffd23f', -0.25, 0.5, 0), box(0.12, 0.22, 0.12, '#ffd23f', 0.25, 0.5, 0));
    const k1 = box(0.4, 0.3, 0.06, '#c58cf0', -0.45, 0.05, -0.35); k1.rotation.y = 0.5; hlava.add(k1);
    const k2 = box(0.4, 0.3, 0.06, '#c58cf0', 0.45, 0.05, -0.35); k2.rotation.y = -0.5; hlava.add(k2);
    g.add(box(0.14, 0.14, 0.4, p.hlava[0], 0, 0.3, -0.45));
  } else if (id === 'piratka') {
    hlava.add(box(0.2, 0.12, 0.3, '#e53935', -0.12, 0.3, -0.5));
    hlava.add(box(0.3, 0.5, 0.1, '#5b3a1e', 0, -0.05, -0.42));
  }
  g.userData = { hlava, nohy };
  return g;
}

// 2D verzia (SVG) pre stanice a obrazovky
export function postavaSVG(id = 'kubko', cls = 'kubko2d') {
  const p = POSTAVY[id] || POSTAVY.kubko;
  const r = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  let navrch = '';
  if (id === 'kubko') navrch = r(7.5, 0, 1, 3, '#3f9a35') + r(4, 0.5, 3.5, 1.5, '#4fb83a') + r(8.5, 0, 3.5, 1.5, '#4fb83a');
  if (id === 'robot') navrch = r(7.5, 0, 1, 3, '#59636e') + r(6.5, -0.5, 3, 2, '#e53935');
  if (id === 'rytier') navrch = r(6.5, -0.5, 3, 3.5, '#e53935');
  if (id === 'drak') navrch = r(3, 0.5, 2, 2.5, '#ffd23f') + r(11, 0.5, 2, 2.5, '#ffd23f');
  const tvarSvg = tvar(id).map(([x, y, w, h, f]) => r(1 + x * 14 / 16, 3 + y * 14 / 16, w * 14 / 16, h * 14 / 16, f)).join('');
  const s = `<svg class="${cls}" viewBox="0 -1 16 23" shape-rendering="crispEdges" aria-hidden="true">${navrch}
    ${r(1, 3, 14, 14, p.hlava[0])}${r(1, 3, 14, 2, p.hlava[2])}${r(13, 5, 2, 12, p.bok)}${tvarSvg}
    ${r(4, 17, 3, 5, p.nohy)}${r(9, 17, 3, 5, p.nohy)}</svg>`;
  const t = document.createElement('template'); t.innerHTML = s; return t.content.firstChild;
}

// ---------- zvieratká (Cestička a figúrky do dediny) ----------
export const ZVIERATA = {
  ovca:    { emoji: '🐑', meno: 'ovečka' },
  krava:   { emoji: '🐄', meno: 'kravička' },
  prasa:   { emoji: '🐖', meno: 'prasiatko' },
  sliepka: { emoji: '🐔', meno: 'sliepočka' },
  zajac:   { emoji: '🐇', meno: 'zajačik' },
  kon:     { emoji: '🐎', meno: 'koník' },
};
export const ZVIERATA_ID = Object.keys(ZVIERATA);

// Predok zvieraťa pozerá na +x.
export function zviera3D(id) {
  const g = new THREE.Group();
  const nohy = (farba, vyska, sir, dlz) => { for (const [x, z] of [[-dlz, -sir], [-dlz, sir], [dlz, -sir], [dlz, sir]]) g.add(box(0.14, vyska, 0.14, farba, x, vyska / 2, z)); };
  const oci = (x, y, z) => { for (const dz of [-0.1, 0.1]) g.add(box(0.05, 0.08, 0.08, '#1b1f24', x, y, z + dz)); };
  switch (id) {
    case 'krava':
      nohy('#f4f4f4', 0.36, 0.2, 0.32);
      g.add(box(1.0, 0.6, 0.62, '#f4f4f4', 0, 0.66, 0), box(0.4, 0.3, 0.64, '#26241f', -0.15, 0.8, 0), box(0.3, 0.25, 0.64, '#26241f', 0.3, 0.55, 0));
      g.add(box(0.38, 0.4, 0.42, '#f4f4f4', 0.62, 0.86, 0), box(0.12, 0.2, 0.4, '#f2a0a8', 0.84, 0.76, 0));
      g.add(box(0.08, 0.14, 0.08, '#e6d6b0', 0.6, 1.12, -0.16), box(0.08, 0.14, 0.08, '#e6d6b0', 0.6, 1.12, 0.16));
      oci(0.82, 0.94, 0); break;
    case 'prasa':
      nohy('#f29bb0', 0.24, 0.18, 0.28);
      g.add(box(0.9, 0.5, 0.56, '#f7b0c0', 0, 0.48, 0), box(0.36, 0.38, 0.4, '#f7b0c0', 0.58, 0.58, 0), box(0.08, 0.16, 0.22, '#e57a96', 0.8, 0.52, 0));
      oci(0.77, 0.66, 0); break;
    case 'sliepka':
      g.add(box(0.06, 0.22, 0.06, '#f5a623', 0, 0.11, -0.08), box(0.06, 0.22, 0.06, '#f5a623', 0, 0.11, 0.08));
      g.add(box(0.44, 0.4, 0.36, '#fafafa', 0, 0.4, 0), box(0.24, 0.3, 0.26, '#fafafa', 0.22, 0.68, 0));
      g.add(box(0.12, 0.08, 0.1, '#ffb300', 0.38, 0.68, 0), box(0.06, 0.1, 0.08, '#e53935', 0.37, 0.6, 0), box(0.12, 0.1, 0.06, '#e53935', 0.2, 0.86, 0));
      g.add(box(0.1, 0.24, 0.3, '#eeeeee', -0.24, 0.48, 0));
      oci(0.34, 0.74, 0); break;
    case 'zajac':
      g.add(box(0.5, 0.36, 0.36, '#a58d74', 0, 0.26, 0), box(0.3, 0.3, 0.3, '#a58d74', 0.3, 0.46, 0));
      g.add(box(0.08, 0.32, 0.12, '#a58d74', 0.26, 0.76, -0.08), box(0.08, 0.32, 0.12, '#a58d74', 0.26, 0.76, 0.08));
      g.add(box(0.14, 0.14, 0.14, '#ffffff', -0.28, 0.32, 0), box(0.06, 0.06, 0.08, '#f2a0a8', 0.46, 0.46, 0));
      oci(0.45, 0.52, 0); break;
    case 'kon':
      nohy('#6e4a2a', 0.56, 0.18, 0.34);
      g.add(box(1.0, 0.5, 0.5, '#8a5a32', 0, 0.8, 0), box(0.3, 0.6, 0.34, '#8a5a32', 0.48, 1.1, 0), box(0.5, 0.28, 0.3, '#8a5a32', 0.66, 1.34, 0));
      g.add(box(0.36, 0.1, 0.12, '#3b2614', 0.42, 1.44, 0), box(0.12, 0.5, 0.12, '#3b2614', 0.36, 1.18, 0), box(0.1, 0.4, 0.12, '#3b2614', -0.54, 0.74, 0));
      oci(0.78, 1.4, 0); break;
    default: // ovca
      nohy('#5b4636', 0.32, 0.18, 0.3);
      g.add(box(0.9, 0.6, 0.6, '#f4f4f4', 0, 0.6, 0), box(0.36, 0.36, 0.36, '#5b4636', 0.55, 0.78, 0));
      for (const dz of [-0.1, 0.1]) g.add(box(0.05, 0.08, 0.08, '#ffffff', 0.74, 0.84, dz));
  }
  return g;
}

// Figúrky do dediny: kľúč v stave je 'f:<id>' (zvieratko alebo postavička).
export const FIGURKY = [...ZVIERATA_ID, ...POSTAVY_ID];
export function figurka3D(id) {
  if (ZVIERATA[id]) { const z = zviera3D(id); const g = new THREE.Group(); z.rotation.y = -Math.PI / 2; z.scale.setScalar(0.9); g.add(z); return g; }
  return postava3D(id);
}
export function figurkaIkona(id, cls = 'figurka-ikona') {
  if (ZVIERATA[id]) { const s = document.createElement('span'); s.className = cls + ' emoji'; s.textContent = ZVIERATA[id].emoji; return s; }
  return postavaSVG(id, cls);
}
