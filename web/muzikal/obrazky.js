// Kreslené „fotky“ pro Zákulisí: SVG scény (jeviště, nástroje, noty, epochy, festival…) s rozostřenými světly,
// vinětou a zrnem, aby působily jako fotka z Instagramu. Vše vymyšlené, žádné skutečné osoby ani budovy.
// foto(motiv, seed) → '<svg …>' (čtverec 400×400). Náhoda je určená seedem, takže stejný příspěvek = stejný obrázek.

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
let uid = 0;

const bokeh = (r, n, barvy, y0 = 0, y1 = 400) => Array.from({ length: n }, () => {
  const x = r() * 400, y = y0 + r() * (y1 - y0), s = 6 + r() * 26;
  return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s.toFixed(0)}" fill="${barvy[Math.floor(r() * barvy.length)]}" opacity="${(0.25 + r() * 0.5).toFixed(2)}"/>`;
}).join('');

const MOTIVY = {
  jeviste(r, id) {
    const zaves = (s) => Array.from({ length: 7 }, (_, i) => { const x = s < 0 ? i * 14 : 400 - i * 14 - 14; return `<rect x="${x}" y="0" width="16" height="400" fill="url(#zv${id})" opacity="${0.75 + (i % 2) * 0.25}"/>`; }).join('');
    return `<defs><linearGradient id="zv${id}" x1="0" x2="1"><stop offset="0" stop-color="#5a0614"/><stop offset=".5" stop-color="#c8193a"/><stop offset="1" stop-color="#5a0614"/></linearGradient>
      <radialGradient id="ku${id}" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff6d8" stop-opacity=".85"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="400" fill="#12060c"/>
      <polygon points="170,0 230,0 330,330 70,330" fill="url(#ku${id})" opacity=".55"/>
      <rect y="300" width="400" height="100" fill="#3a1c0c"/><ellipse cx="200" cy="330" rx="110" ry="18" fill="#fff3c8" opacity=".35"/>
      <path d="M190 330 q-6-40 2-60 q-14-6-8-22 q12-14 24 0 q6 16-8 22 q8 20 2 60z" fill="#0a0306"/>
      <path d="M186 268 l-34 -30 M214 268 l30 -36" stroke="#0a0306" stroke-width="7" stroke-linecap="round"/>
      ${zaves(-1)}${zaves(1)}<rect width="400" height="34" fill="#8c1424"/><path d="M0 34 q50 26 100 0 q50 26 100 0 q50 26 100 0 q50 26 100 0" fill="#8c1424"/>
      <g filter="url(#blur${id})">${bokeh(r, 14, ['#ffd27a', '#ff9a5a', '#fff'], 340, 400)}</g>`;
  },
  klavir(r, id) {
    let k = '';
    for (let i = 0; i < 16; i++) {
      const x0 = -60 + i * 34, x1 = -20 + i * 30;
      k += `<polygon points="${x0},400 ${x0 + 32},400 ${x1 + 28},230 ${x1},230" fill="#f7f1e4" stroke="#b8ad96" stroke-width="1.5"/>`;
    }
    for (let i = 0; i < 15; i++) {
      if (![0, 1, 3, 4, 5].includes(i % 7)) continue;
      const x0 = -60 + i * 34 + 22, x1 = -20 + i * 30 + 19;
      k += `<polygon points="${x0},330 ${x0 + 22},330 ${x1 + 18},230 ${x1},230" fill="#141014"/>`;
    }
    return `<rect width="400" height="400" fill="#160c10"/><g filter="url(#blur${id})">${bokeh(r, 22, ['#ffcf4d', '#ff7fae', '#fff2c8'], 0, 220)}</g>
      <rect y="200" width="400" height="34" fill="#0a0608"/><rect y="226" width="400" height="6" fill="#c9962e" opacity=".7"/>${k}
      <rect y="380" width="400" height="20" fill="#000" opacity=".4"/>`;
  },
  housle(r, id) {
    return `<defs><radialGradient id="dr${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#e08a3a"/><stop offset=".6" stop-color="#9a4012"/><stop offset="1" stop-color="#4a1806"/></radialGradient></defs>
      <rect width="400" height="400" fill="#2a0c1c"/><g filter="url(#blur${id})">${bokeh(r, 12, ['#ffcf4d', '#c9a0ff'], 0, 400)}</g>
      <g transform="rotate(-28 200 210)">
        <path d="M200 70 c-40 0 -62 30 -56 62 c4 22 -14 26 -14 46 c0 22 18 26 14 50 c-6 36 18 74 56 74 c38 0 62 -38 56 -74 c-4 -24 14 -28 14 -50 c0 -20 -18 -24 -14 -46 c6 -32 -16 -62 -56 -62z" fill="url(#dr${id})" stroke="#2a0c04" stroke-width="3"/>
        <rect x="193" y="-30" width="14" height="150" rx="5" fill="#1a0a06"/><circle cx="200" cy="-34" r="12" fill="#3a1606"/>
        <path d="M178 160 q-8 14 0 28 M222 160 q8 14 0 28" stroke="#1a0604" stroke-width="4" fill="none"/>
        <rect x="186" y="232" width="28" height="8" fill="#1a0a06"/>
        ${[-6, -2, 2, 6].map((d) => `<line x1="${200 + d}" y1="-20" x2="${200 + d * 1.6}" y2="300" stroke="#f2e6c8" stroke-width="1"/>`).join('')}
        <path d="M200 300 l-10 22 h20z" fill="#1a0a06"/></g>
      <line x1="40" y1="330" x2="380" y2="120" stroke="#e9d9b0" stroke-width="3"/><line x1="40" y1="336" x2="380" y2="126" stroke="#5a3010" stroke-width="5"/>`;
  },
  noty(r, id) {
    const radky = [110, 190, 270].map((y) => [0, 1, 2, 3, 4].map((i) => `<line x1="40" x2="380" y1="${y + i * 10}" y2="${y + i * 10}" stroke="#4a3420" stroke-width="1.2" opacity=".75"/>`).join('')).join('');
    let n = '';
    for (const y of [110, 190, 270]) for (let i = 0; i < 9; i++) { const x = 80 + i * 34, dy = Math.floor(r() * 9) * 5; n += `<ellipse cx="${x}" cy="${y + 40 - dy}" rx="6" ry="4.5" transform="rotate(-20 ${x} ${y + 40 - dy})" fill="#2a1a10"/><line x1="${x + 5.5}" x2="${x + 5.5}" y1="${y + 40 - dy}" y2="${y + 8 - dy}" stroke="#2a1a10" stroke-width="1.6"/>`; }
    return `<defs><radialGradient id="pa${id}" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#f7e9c4"/><stop offset=".8" stop-color="#d8b984"/><stop offset="1" stop-color="#8a6236"/></radialGradient></defs>
      <rect width="400" height="400" fill="url(#pa${id})"/>
      <text x="44" y="150" font-family="Noty" font-size="40" fill="#2a1a10">&#xE050;</text><text x="44" y="230" font-family="Noty" font-size="40" fill="#2a1a10">&#xE050;</text><text x="44" y="310" font-family="Noty" font-size="40" fill="#2a1a10">&#xE050;</text>
      ${radky}${n}
      <g transform="translate(330 300)"><rect x="-12" y="-10" width="24" height="90" fill="#f4ecd8"/><path d="M0 -14 q-10 -18 0 -36 q10 18 0 36z" fill="#ffc94a"/><circle r="40" cy="-26" fill="#ffd27a" opacity=".2"/></g>
      <path d="M0 0 h400 v400 h-400z" fill="none" stroke="#5a3a1a" stroke-width="20" opacity=".25"/>`;
  },
  varhany(r, id) {
    let p = '';
    const n = 15;
    for (let i = 0; i < n; i++) { const d = Math.abs(i - (n - 1) / 2), h = 260 - d * 26, x = 40 + i * 22; p += `<rect x="${x}" y="${320 - h}" width="18" height="${h}" rx="3" fill="url(#ko${id})"/><ellipse cx="${x + 9}" cy="${320 - h + 24}" rx="6" ry="3" fill="#2a1a08"/>`; }
    return `<defs><linearGradient id="ko${id}" x1="0" x2="1"><stop offset="0" stop-color="#7a5a1a"/><stop offset=".45" stop-color="#ffe08a"/><stop offset="1" stop-color="#8a6220"/></linearGradient></defs>
      <rect width="400" height="400" fill="#1c1008"/><g filter="url(#blur${id})">${bokeh(r, 10, ['#ffd27a', '#fff'], 0, 120)}</g>${p}
      <rect y="318" width="400" height="82" fill="#3a2410"/><rect y="318" width="400" height="8" fill="#c9962e"/>
      <path d="M40 60 q160 -70 320 0" stroke="#c9962e" stroke-width="6" fill="none"/>`;
  },
  sloupy(r, id) {
    let s = '';
    for (let i = 0; i < 5; i++) { const x = 40 + i * 80; s += `<rect x="${x}" y="130" width="34" height="200" fill="url(#sl${id})"/><rect x="${x - 6}" y="120" width="46" height="12" fill="#efe6d4"/><rect x="${x - 6}" y="328" width="46" height="12" fill="#efe6d4"/>`; }
    return `<defs><linearGradient id="ob${id}" y2="1"><stop offset="0" stop-color="#7cc4ff"/><stop offset="1" stop-color="#ffd9b0"/></linearGradient>
      <linearGradient id="sl${id}" x1="0" x2="1"><stop offset="0" stop-color="#bfb3a0"/><stop offset=".4" stop-color="#fffaf0"/><stop offset="1" stop-color="#a89c88"/></linearGradient></defs>
      <rect width="400" height="400" fill="url(#ob${id})"/><polygon points="20,120 200,40 380,120" fill="#efe6d4"/><polygon points="50,112 200,52 350,112" fill="#d8ccb8"/>
      ${s}<rect y="340" width="400" height="60" fill="#cfc3ae"/>`;
  },
  mesic(r, id) {
    return `<defs><linearGradient id="no${id}" y2="1"><stop offset="0" stop-color="#1a1440"/><stop offset=".7" stop-color="#6a2a5a"/><stop offset="1" stop-color="#e07a4a"/></linearGradient></defs>
      <rect width="400" height="400" fill="url(#no${id})"/>${Array.from({ length: 40 }, () => `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 200).toFixed(0)}" r="${(r() * 1.6 + 0.4).toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`).join('')}
      <circle cx="290" cy="100" r="40" fill="#fff4d8"/><circle cx="290" cy="100" r="70" fill="#fff4d8" opacity=".15"/>
      <path d="M0 260 q80 -60 160 -20 q60 -40 120 0 q60 -30 120 10 v150 h-400z" fill="#2a1438"/>
      <path d="M60 236 v-30 h10 v-12 l8 -10 l8 10 v12 h10 v30z M100 236 v-50 l10 -14 l10 14 v50z" fill="#140a1e"/>
      <path d="M0 330 q100 -30 200 -6 q100 24 200 -10 v86 h-400z" fill="#3a6aa0" opacity=".8"/><path d="M60 340 q60 -8 120 0 M220 350 q50 -6 100 0" stroke="#fff4d8" stroke-width="2" opacity=".6"/>`;
  },
  mesto(r, id) {
    let b = '';
    for (let x = 0; x < 400; ) { const w = 30 + r() * 40, h = 90 + r() * 180; b += `<rect x="${x.toFixed(0)}" y="${(330 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#120a24"/>`;
      for (let wy = 330 - h + 10; wy < 320; wy += 16) for (let wx = x + 6; wx < x + w - 8; wx += 12) if (r() < 0.45) b += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="5" height="7" fill="#ffd27a" opacity=".8"/>`;
      x += w + 4; }
    return `<defs><linearGradient id="ne${id}" y2="1"><stop offset="0" stop-color="#2a0a4a"/><stop offset="1" stop-color="#d4306a"/></linearGradient></defs>
      <rect width="400" height="400" fill="url(#ne${id})"/>${b}<rect y="330" width="400" height="70" fill="#0a0614"/>
      <text x="200" y="370" text-anchor="middle" font-family="Brush Script MT,Segoe Script,cursive" font-size="40" fill="#ff7fae" style="filter:drop-shadow(0 0 6px #ff7fae)">Musical</text>
      <g filter="url(#blur${id})">${bokeh(r, 10, ['#ff7fae', '#7cc4ff', '#ffd27a'], 330, 400)}</g>`;
  },
  festival(r, id) {
    const pas = Array.from({ length: 6 }, (_, i) => `<polygon points="${60 + i * 56},300 ${40 + i * 56 + (r() - 0.5) * 160},0 ${80 + i * 56 + (r() - 0.5) * 160},0" fill="${['#7cc4ff', '#ff7fae', '#ffcf4d'][i % 3]}" opacity=".18"/>`).join('');
    let dav = '';
    for (let i = 0; i < 26; i++) { const x = i * 16 - 6 + r() * 6, y = 330 + r() * 30; dav += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="11" fill="#06030a"/><rect x="${(x - 12).toFixed(0)}" y="${(y + 8).toFixed(0)}" width="24" height="70" rx="10" fill="#06030a"/>`; if (r() < 0.3) dav += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x + 10).toFixed(0)}" y2="${(y - 50).toFixed(0)}" stroke="#06030a" stroke-width="7" stroke-linecap="round"/>`; }
    return `<rect width="400" height="400" fill="#140824"/>${pas}<rect x="70" y="200" width="260" height="110" fill="#2a1440"/><rect x="70" y="200" width="260" height="10" fill="#ffcf4d"/>
      <g filter="url(#blur${id})">${bokeh(r, 18, ['#ffcf4d', '#ff7fae', '#7cc4ff', '#fff'], 120, 300)}</g>${dav}`;
  },
  mikrofon(r, id) {
    return `<defs><linearGradient id="mk${id}" x1="0" x2="1"><stop offset="0" stop-color="#6a6a72"/><stop offset=".5" stop-color="#f4f4f8"/><stop offset="1" stop-color="#5a5a62"/></linearGradient></defs>
      <rect width="400" height="400" fill="#1e0a1a"/><g filter="url(#blur${id})">${bokeh(r, 24, ['#ff7fae', '#ffcf4d', '#c9a0ff', '#fff'], 0, 400)}</g>
      <rect x="182" y="70" width="36" height="22" rx="6" fill="url(#mk${id})"/>
      <rect x="160" y="88" width="80" height="120" rx="40" fill="url(#mk${id})"/>
      ${[110, 125, 140, 155, 170, 185].map((y) => `<line x1="168" x2="232" y1="${y}" y2="${y}" stroke="#3a3a44" stroke-width="2" opacity=".6"/>`).join('')}
      <path d="M150 170 q0 70 50 70 q50 0 50 -70" stroke="#c8c8d0" stroke-width="6" fill="none"/><rect x="196" y="240" width="8" height="120" fill="#c8c8d0"/><ellipse cx="200" cy="364" rx="50" ry="10" fill="#c8c8d0"/>`;
  },
  divadlo(r, id) {
    let okna = '';
    for (let i = 0; i < 7; i++) okna += `<rect x="${70 + i * 38}" y="210" width="20" height="44" rx="10" fill="#ffd27a" opacity=".85"/><rect x="${70 + i * 38}" y="280" width="20" height="40" fill="#ffd27a" opacity=".7"/>`;
    return `<defs><linearGradient id="dn${id}" y2="1"><stop offset="0" stop-color="#1a2a5a"/><stop offset="1" stop-color="#e09a5a"/></linearGradient></defs>
      <rect width="400" height="400" fill="url(#dn${id})"/>
      <path d="M140 150 q60 -90 120 0z" fill="#3a8a6a"/><rect x="190" y="70" width="20" height="20" fill="#d9a838"/>
      <rect x="50" y="150" width="300" height="190" fill="#c8b490"/><polygon points="40,150 200,108 360,150" fill="#a8946e"/>
      ${okna}<rect y="340" width="400" height="60" fill="#2a2a34"/><g filter="url(#blur${id})">${bokeh(r, 10, ['#ffd27a', '#fff'], 330, 400)}</g>`;
  },
  trubka(r, id) {
    return `<defs><linearGradient id="mo${id}" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#d9a020"/><stop offset="1" stop-color="#7a5008"/></linearGradient></defs>
      <rect width="400" height="400" fill="#0c1a2a"/><g filter="url(#blur${id})">${bokeh(r, 16, ['#7cc4ff', '#ffcf4d', '#fff'], 0, 400)}</g>
      <g transform="rotate(-18 200 200)"><rect x="60" y="190" width="220" height="14" rx="7" fill="url(#mo${id})"/>
      <path d="M280 182 l70 -40 v130 l-70 -40z" fill="url(#mo${id})"/><ellipse cx="350" cy="207" rx="14" ry="65" fill="#b07a10"/>
      ${[140, 170, 200].map((x) => `<rect x="${x}" y="150" width="14" height="44" rx="4" fill="url(#mo${id})"/><circle cx="${x + 7}" cy="146" r="9" fill="#f4e4b0"/>`).join('')}
      <path d="M90 204 q-10 40 40 40 h120 q30 0 30 -40" stroke="url(#mo${id})" stroke-width="12" fill="none"/><rect x="40" y="188" width="24" height="18" rx="4" fill="url(#mo${id})"/></g>`;
  },
};
export const SEZNAM_MOTIVU = Object.keys(MOTIVY);

// filtr jako na Instagramu (CSS třída na obalu)
const FILTRY = ['', 'f-teply', 'f-chladny', 'f-vybledly', 'f-kontrast'];
export function foto(motiv, seed) {
  const r = rng(seed + motiv), id = 'o' + (++uid);
  const kresba = (MOTIVY[motiv] || MOTIVY.jeviste)(r, id);
  const filtr = FILTRY[Math.floor(r() * FILTRY.length)];
  return `<svg class="zk-foto ${filtr}" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><filter id="blur${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
      <radialGradient id="vin${id}" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
      <filter id="zrno${id}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${Math.floor(r() * 99)}"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .09 0"/></filter></defs>
    ${kresba}
    <rect width="400" height="400" fill="url(#vin${id})"/><rect width="400" height="400" filter="url(#zrno${id})"/>
  </svg>`;
}

// výběr motivu podle obsahu příspěvku
export function motivPro({ tid, stitek, epocha, text = '' }) {
  const t = text.toLowerCase();
  if (/opera|divadl|scén|jevišt|balet|opereta/.test(t)) return /budov|národní|stavovsk|státní/.test(t) ? 'divadlo' : 'jeviste';
  if (/muzikál|broadway|west end|jazz/.test(t)) return /broadway|west end/.test(t) ? 'mesto' : 'mikrofon';
  if (/festival|jaro|koncert/.test(t)) return 'festival';
  if (/varhan|fuga|baroko/.test(t)) return 'varhany';
  if (/housl|smyčc|violoncell|kontrabas|viol/.test(t)) return 'housle';
  if (/klavír|piano|klavírn/.test(t)) return 'klavir';
  if (/trubk|lesní roh|pozoun|žesť|dechov/.test(t)) return 'trubka';
  if (/vltava|vlast|krajin|romant/.test(t)) return 'mesic';
  if (epocha) { const m = { baroko: ['varhany', 'noty', 'housle'], klasicismus: ['sloupy', 'klavir', 'noty'], romantismus: ['mesic', 'jeviste', 'klavir', 'housle'], '20. století': ['mesto', 'mikrofon', 'trubka', 'festival'] }[epocha] || ['noty']; return m[text.length % m.length]; }
  if (stitek === 'nastroje') return ['housle', 'klavir', 'trubka'][text.length % 3];
  if (stitek === 'divadlo') return ['jeviste', 'divadlo', 'mikrofon'][text.length % 3];
  if (tid === 'skladatele') return ['noty', 'klavir', 'varhany', 'mesic'][text.length % 4];
  return ['festival', 'noty', 'jeviste', 'mikrofon'][text.length % 4];
}
