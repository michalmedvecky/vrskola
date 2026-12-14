// Vlastné kockové textúry, kreslené programom (16×16 pixelov, náhodný šum so stálym semienkom).
// Rovnaké obrázky používa 3D ostrov (three.js) aj obrazovky stanic (dataURL na pozadí tlačidiel).

export const MATERIALY = {
  trava:       { nazov: 'tráva',   vzor: 'sum',    farby: ['#5dbb3f', '#4ea834', '#6fcf4c', '#47992f'] },
  travaBok:    { nazov: 'tráva',   vzor: 'travaBok', farby: ['#8a5a32', '#7a4e2a', '#9b6a3e', '#5dbb3f', '#4ea834'] },
  hlina:       { nazov: 'hlina',   vzor: 'sum',    farby: ['#8a5a32', '#7a4e2a', '#9b6a3e', '#6d4424'] },
  kamen:       { nazov: 'kameň',   vzor: 'sum',    farby: ['#8f9399', '#7f838a', '#a2a6ad', '#6f7379'] },
  piesok:      { nazov: 'piesok',  vzor: 'sum',    farby: ['#ead48f', '#dfc67c', '#f3e0a4', '#d6bb6d'] },
  drevo:       { nazov: 'kmeň',    vzor: 'kmen',   farby: ['#6e4a2a', '#5c3d22', '#7d5633', '#4d321c'] },
  drevoVrch:   { nazov: 'kmeň',    vzor: 'letokruhy', farby: ['#b98c58', '#a87b49', '#6e4a2a'] },
  dosky:       { nazov: 'dosky',   vzor: 'dosky',  farby: ['#c79a5e', '#b98c51', '#d4a96c', '#8f6a3c'] },
  tehla:       { nazov: 'tehla',   vzor: 'tehla',  farby: ['#b5523b', '#a3472f', '#c4604a', '#d9cfc3'] },
  sklo:        { nazov: 'sklo',    vzor: 'sklo',   farby: ['#cfefff', '#ffffff', '#9fd6f0'], priehladne: true },
  listie:      { nazov: 'lístie',  vzor: 'listie', farby: ['#3f9a35', '#2f8228', '#52b046', '#25701f'] },
  vlnaBiela:   { nazov: 'biela',   vzor: 'vlna',   farby: ['#f4f4f4', '#e6e6e6', '#ffffff'] },
  vlnaCervena: { nazov: 'červená', vzor: 'vlna',   farby: ['#e53935', '#d32f2f', '#ef5350'] },
  vlnaModra:   { nazov: 'modrá',   vzor: 'vlna',   farby: ['#1e6fe0', '#1a5fc4', '#3d86ee'] },
  vlnaZlta:    { nazov: 'žltá',    vzor: 'vlna',   farby: ['#fdd835', '#f9c825', '#ffe45c'] },
  vlnaZelena:  { nazov: 'zelená',  vzor: 'vlna',   farby: ['#43b02a', '#379a22', '#5cc341'] },
  zlato:       { nazov: 'zlato',   vzor: 'ruda',   farby: ['#8f9399', '#7f838a', '#a2a6ad', '#ffd23f', '#f5a623'] },
  diamant:     { nazov: 'diamant', vzor: 'ruda',   farby: ['#8f9399', '#7f838a', '#a2a6ad', '#5ff3f0', '#1fc1d6'] },
  lava:        { nazov: 'láva',    vzor: 'lava',   farby: ['#ff7a00', '#ff9d1a', '#ffcf3a', '#e05200'] },
  voda:        { nazov: 'voda',    vzor: 'sum',    farby: ['#3f8fe8', '#3a84d9', '#4f9cf0'] },
  tma:         { nazov: 'tma',     vzor: 'sum',    farby: ['#1d1a24', '#16131c', '#25212e'] },
};

// Kocky, ktoré sa dajú zbierať a stavať z nich dom (poradie v lište).
export const STAVEBNE = ['trava', 'hlina', 'kamen', 'piesok', 'drevo', 'dosky', 'tehla', 'sklo', 'listie',
  'vlnaBiela', 'vlnaCervena', 'vlnaModra', 'vlnaZlta', 'vlnaZelena', 'zlato', 'diamant'];

function nahoda(semienko) {
  let s = semienko >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const hashStr = (t) => { let h = 2166136261; for (const c of t) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

const cache = new Map();

export function texturaCanvas(id, pismeno = null) {
  const kluc = id + (pismeno || '');
  if (cache.has(kluc)) return cache.get(kluc);
  const m = MATERIALY[id] || MATERIALY.kamen;
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const g = c.getContext('2d');
  const r = nahoda(hashStr(id));
  const f = m.farby;
  const px = (x, y, farba) => { g.fillStyle = farba; g.fillRect(x, y, 1, 1); };
  const sum = (paleta = f.slice(0, 4)) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, paleta[Math.floor(r() * paleta.length)]); };
  switch (m.vzor) {
    case 'sum': sum(); break;
    case 'travaBok': {
      sum(f.slice(0, 3));
      for (let x = 0; x < 16; x++) { const h = 3 + Math.floor(r() * 3); for (let y = 0; y < h; y++) px(x, y, f[3 + Math.floor(r() * 2)]); }
      break;
    }
    case 'kmen': {
      for (let x = 0; x < 16; x++) { const base = f[Math.floor(r() * 3)]; for (let y = 0; y < 16; y++) px(x, y, r() < 0.15 ? f[3] : base); }
      break;
    }
    case 'letokruhy': {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
        px(x, y, d > 6.5 ? f[2] : (Math.floor(d) % 2 ? f[0] : f[1]));
      }
      break;
    }
    case 'dosky': {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const rad = Math.floor(y / 4), posun = rad % 2 ? 8 : 0;
        const hrana = y % 4 === 3 || (x + posun) % 16 === 0;
        px(x, y, hrana ? f[3] : f[Math.floor(r() * 3)]);
      }
      break;
    }
    case 'tehla': {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const rad = Math.floor(y / 4), posun = rad % 2 ? 4 : 0;
        const malta = y % 4 === 3 || (x + posun) % 8 === 7;
        px(x, y, malta ? f[3] : f[Math.floor(r() * 3)]);
      }
      break;
    }
    case 'sklo': {
      g.fillStyle = 'rgba(207,239,255,0.35)'; g.fillRect(0, 0, 16, 16);
      g.fillStyle = f[2]; g.fillRect(0, 0, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(0, 0, 1, 16); g.fillRect(15, 0, 1, 16);
      g.fillStyle = f[1]; for (let i = 0; i < 4; i++) { g.fillRect(3 + i, 6 - i, 1, 1); g.fillRect(8 + i, 11 - i, 1, 1); }
      break;
    }
    case 'listie': {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, r() < 0.12 ? f[3] : f[Math.floor(r() * 3)]);
      break;
    }
    case 'vlna': {
      sum(f);
      g.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 1; y < 16; y += 3) g.fillRect(0, y, 16, 1);
      break;
    }
    case 'ruda': {
      sum(f.slice(0, 3));
      const zhluky = [[3, 3], [10, 3], [6, 8], [2, 12], [11, 11]];
      for (const [cx, cy] of zhluky) {
        for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) px(cx + x, cy + y, f[3 + ((x + y) % 2)]);
        px(cx + 1, cy - 1, f[3]); px(cx + 1, cy + 2, f[4]); px(cx, cy, '#ffffff');
      }
      break;
    }
    case 'lava': sum(); break;
  }
  if (pismeno) {
    g.fillStyle = 'rgba(255,255,255,0.88)'; g.fillRect(2, 2, 12, 12);
    g.fillStyle = '#3a2a1a'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(pismeno, 8, 8.5);
  }
  cache.set(kluc, c);
  return c;
}

const urlCache = new Map();
export function texturaURL(id) {
  if (!urlCache.has(id)) urlCache.set(id, texturaCanvas(id).toDataURL());
  return urlCache.get(id);
}

// Obrázok kocky v izometrii (na tlačidlá a ikonky): tri steny s rôznym tieňom.
const kockaCache = new Map();
export function kockaURL(id) {
  if (kockaCache.has(id)) return kockaCache.get(id);
  const vrch = id === 'trava' ? 'trava' : id === 'drevo' ? 'drevoVrch' : id;
  const bok = id === 'trava' ? 'travaBok' : id;
  const S = 64, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const w = S / 2, h = S / 4;
  const stena = (tex, a, b, cc, d, e, ff, tien) => {
    g.save(); g.setTransform(a, b, cc, d, e, ff); g.drawImage(texturaCanvas(tex), 0, 0);
    if (tien) { g.fillStyle = `rgba(0,0,0,${tien})`; g.fillRect(0, 0, 16, 16); }
    g.restore();
  };
  // vrch: kosoštvorec
  stena(vrch, w / 16, h / 16, -w / 16, h / 16, w, 0, 0);
  // ľavá stena
  stena(bok, w / 16, h / 16, 0, (S / 2) / 16, 0, h, 0.18);
  // pravá stena
  stena(bok, w / 16, -h / 16, 0, (S / 2) / 16, w, 2 * h, 0.34);
  const url = c.toDataURL();
  kockaCache.set(id, url);
  return url;
}
