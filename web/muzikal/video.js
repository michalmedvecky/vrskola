// Video k podcastu Za oponou: obrazová stopa synchronizovaná se zvukem (podcast.js volá cas(t) při každém posunu).
// Data: podcast/videa.json (sestaví nastroje/muzikal-podcast/video.mjs) – repliky s časy a scény.
// Scéna = schéma (noty, klaviatura, schody stupnice, kvintový kruh, časová osa, hlasy, soubory…), které se během
// scény postupně odkrývá. Dole titulky a dva kreslení moderátoři, kteří „mluví“, když jsou na řadě.
import { osnova, zZapisu } from './osnova.js';
import { ton, midi } from './hudba.js';

let VIDEA = null;
export async function nactiVidea() {
  if (!VIDEA) VIDEA = await fetch('podcast/videa.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return VIDEA;
}
export const maVideo = (id) => !!VIDEA?.[id];

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const POSTAVY = { Ondra: { b: '#38bdf8', z: 'O' }, Bea: { b: '#f472b6', z: 'B' } };

function moderator(kdo) {
  const p = POSTAVY[kdo] || { b: '#a78bfa', z: kdo[0] };
  // jednoduchá kreslená hlava: obličej, vlasy, pusa (při mluvení se hýbe)
  const vlasy = kdo === 'Bea'
    ? '<path d="M8 30 Q6 6 30 6 Q54 6 52 30 L52 44 Q46 30 44 22 Q32 26 18 20 Q14 30 8 44 Z" fill="#7c2d12"/>'
    : '<path d="M10 26 Q12 6 30 7 Q50 6 50 26 Q42 16 30 18 Q18 16 10 26 Z" fill="#1e293b"/>';
  return `<div class="vd-mod" data-kdo="${esc(kdo)}" style="--b:${p.b}"><svg viewBox="0 0 60 64">
    <circle cx="30" cy="34" r="22" fill="#fcd9b8"/>${vlasy}
    <circle cx="22" cy="33" r="2.6" fill="#1f1020"/><circle cx="38" cy="33" r="2.6" fill="#1f1020"/>
    <ellipse class="vd-pusa" cx="30" cy="45" rx="6" ry="2.2" fill="#9f1239"/>
    ${kdo === 'Ondra' ? '<path d="M14 58 Q30 50 46 58 L46 64 L14 64Z" fill="var(--b)"/>' : '<path d="M14 58 Q30 50 46 58 L46 64 L14 64Z" fill="var(--b)"/>'}
  </svg><b>${esc(kdo)}</b></div>`;
}

// ---------------------------------------------------------------------------------------------
// Scény. Každá vrací HTML; prvky s data-k se odkrývají postupně (k = pořadí).
const SCENY = {
  titulek: (s) => `<div class="vd-titulek"><i class="vd-emoji vd-skok">${esc(s.emoji || '🎭')}</i><h2>${esc(s.nadpis)}</h2>${s.pod ? `<p data-k="1">${esc(s.pod)}</p>` : ''}</div>`,
  fakt: (s) => `<div class="vd-fakt"><i class="vd-emoji vd-skok">${esc(s.emoji || '💡')}</i><p class="vd-velky">${esc(s.text)}</p>${s.pod ? `<p class="vd-pod" data-k="1">${esc(s.pod)}</p>` : ''}</div>`,
  seznam: (s) => `<div class="vd-seznam ${s.styl === 'zebrik' ? 'zebrik' : ''}">${s.nadpis ? `<h3>${esc(s.nadpis)}</h3>` : ''}<ol style="--n:${s.polozky.length}">${s.polozky.map(([e, t, p], i) =>
    `<li data-k="${i}" style="--i:${i}"><i>${esc(e)}</i><b>${esc(t)}</b>${p ? `<small>${esc(p)}</small>` : ''}</li>`).join('')}</ol></div>`,
  osa: (s) => `<div class="vd-osa">${s.nadpis ? `<h3>${esc(s.nadpis)}</h3>` : ''}<div class="vd-osa-cara"></div><ol>${s.body.map(([rok, t, e], i) =>
    `<li data-k="${i}"><span>${esc(e || '•')}</span><b>${esc(rok)}</b><small>${esc(t)}</small></li>`).join('')}</ol></div>`,
  noty: (s) => `<div class="vd-noty">${s.nadpis ? `<h3>${esc(s.nadpis)}</h3>` : ''}<div class="vd-papir vd-skok">${osnova({ klic: s.klic || 'g', takt: s.takt || null, popisky: !!s.popisky, prvky: zZapisu(s.zapis), minSirka: 260 }).svg}</div>${s.pod ? `<p data-k="1">${esc(s.pod)}</p>` : ''}</div>`,
  klavir: (s) => `<div class="vd-klavir">${s.nadpis ? `<h3>${esc(s.nadpis)}</h3>` : ''}${klaviatura(s)}${s.pod ? `<p data-k="1">${esc(s.pod)}</p>` : ''}</div>`,
  schody: (s) => schody(s),
  kruh: (s) => kruh(s),
  hlasy: (s) => hlasy(s),
  lidi: (s) => `<div class="vd-lidi">${s.nadpis ? `<h3>${esc(s.nadpis)}</h3>` : ''}${s.polozky.map(([n, nazev], i) =>
    `<div class="vd-lidi-radek" data-k="${i}"><span>${Array.from({ length: n }, () => '<i>🧑‍🎤</i>').join('')}</span><b>${n}</b><em>${esc(nazev)}</em></div>`).join('')}</div>`,
  porovnani: (s) => `<div class="vd-porovnani">${s.nadpis ? `<h3>${esc(s.nadpis)}</h3>` : ''}<div>${[s.a, s.b].map((x, i) =>
    `<section data-k="${i}"><i class="vd-emoji">${esc(x[0])}</i><b>${esc(x[1])}</b><small>${esc(x[2] || '')}</small></section>`).join('<em data-k="1">vs</em>')}</div></div>`,
  kviz: (s) => `<div class="vd-kviz"><span class="vd-kviz-stitek">⚡ Mini kvíz</span><p class="vd-velky">${esc(s.otazka)}</p><p class="vd-odpoved" data-k="1" data-od="${s.od ?? 0.55}">${esc(s.odpoved)}</p></div>`,
};

// klaviatura c1–h2 (2 oktávy), zvýrazněné klávesy, popisky
function klaviatura(s) {
  const zv = new Map((s.klavesy || []).map((x, i) => [midi(ton(x)), i]));
  const bile = [], cerne = [], W = 26, H = 110, od = s.od ? midi(ton(s.od)) : 60, oktav = s.oktav || 2;
  let x = 0;
  for (let m = od; m < od + 12 * oktav + 1; m++) {
    const c = [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
    const k = zv.get(m), styl = k !== undefined ? ` data-k="${k}" class="zv"` : '';
    if (!c) { bile.push(`<rect x="${x}" y="0" width="${W - 1}" height="${H}" rx="3"${styl}/>`); x += W; }
    else cerne.push(`<rect x="${x - 8}" y="0" width="16" height="${H * 0.62}" rx="2" class="c${k !== undefined ? ' zv' : ''}"${k !== undefined ? ` data-k="${k}"` : ''}/>`);
  }
  const jm = s.popisky ? (s.klavesy || []).map((n, i) => {
    let xx = 0; for (let m = od; m < midi(ton(n)); m++) if (![1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12)) xx += W;
    const c = [1, 3, 6, 8, 10].includes(((midi(ton(n)) % 12) + 12) % 12);
    return `<text x="${c ? xx : xx + W / 2 - 0.5}" y="${H + 18}" data-k="${i}">${esc(n.replace(/\d|-/g, ''))}</text>`;
  }).join('') : '';
  return `<svg class="vd-klavesy" viewBox="-2 -2 ${x + 4} ${H + 26}">${bile.join('')}${cerne.join('')}${jm}</svg>`;
}

// stupnice jako schody (8 stupňů), půltóny zvýrazněné
function schody(s) {
  const t = s.tony, pul = s.pul || [3, 7];
  const st = t.map((n, i) => `<div class="vd-schod${pul.includes(i) ? ' pul' : ''}" data-k="${i}" style="--i:${i}"><b>${esc(n)}</b><small>${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][i]}</small>${i < t.length - 1 ? `<em>${pul.includes(i + 1) ? '½' : '1'}</em>` : ''}</div>`).join('');
  return `<div class="vd-schody">${s.nadpis ? `<h3>${esc(s.nadpis)}</h3>` : ''}<div class="vd-schody-rada">${st}</div>${s.pod ? `<p data-k="8">${esc(s.pod)}</p>` : ''}</div>`;
}

// kvintový kruh: dur venku, počet křížků/béček uvnitř
function kruh(s) {
  const DUR = ['C', 'G', 'D', 'A', 'E', 'H', 'Fis/Ges', 'Des', 'As', 'Es', 'B', 'F'];
  const PR = ['0', '1♯', '2♯', '3♯', '4♯', '5♯', '6♯/6♭', '5♭', '4♭', '3♭', '2♭', '1♭'];
  const zv = new Set(s.zvyrazni || []);
  const kus = DUR.map((d, i) => {
    const a = (i * 30 - 90) * Math.PI / 180, x = 100 + 78 * Math.cos(a), y = 100 + 78 * Math.sin(a), x2 = 100 + 52 * Math.cos(a), y2 = 100 + 52 * Math.sin(a);
    const k = i <= 6 ? i : 12 - i + 6;
    return `<g data-k="${s.postupne ? k : 0}" class="${zv.has(d) ? 'zv' : ''}"><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y + 5}">${d}</text><text class="m" x="${x2}" y="${y2 + 4}">${PR[i]}</text></g>`;
  }).join('');
  return `<div class="vd-kruh">${s.nadpis ? `<h3>${esc(s.nadpis)}</h3>` : ''}<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="64" class="kr"/>${kus}<text class="st" x="100" y="96">♯ doprava</text><text class="st" x="100" y="112">♭ doleva</text></svg></div>`;
}

// rozsahy hlasů jako sloupce
function hlasy(s) {
  const m = s.hlasy.map(([, od, d]) => [midi(ton(od)), midi(ton(d))]);
  const lo = Math.min(...m.map((x) => x[0])) - 2, hi = Math.max(...m.map((x) => x[1])) + 2, H = 150;
  const y = (v) => H - (v - lo) / (hi - lo) * H;
  const sl = s.hlasy.map(([n, od, d, barva], i) => `<g data-k="${i}"><rect x="${i * 46 + 8}" y="${y(m[i][1])}" width="30" height="${y(m[i][0]) - y(m[i][1])}" rx="8" fill="${barva || (i < 3 ? '#f472b6' : '#38bdf8')}"/>
    <text x="${i * 46 + 23}" y="${H + 16}">${esc(n)}</text><text class="m" x="${i * 46 + 23}" y="${y(m[i][1]) - 4}">${esc(d)}</text><text class="m" x="${i * 46 + 23}" y="${y(m[i][0]) + 12}">${esc(od)}</text></g>`).join('');
  return `<div class="vd-hlasy">${s.nadpis ? `<h3>${esc(s.nadpis)}</h3>` : ''}<svg viewBox="0 -14 ${s.hlasy.length * 46 + 10} ${H + 36}">${sl}</svg></div>`;
}

// ---------------------------------------------------------------------------------------------
// Přehrávač: vytvoří plátno v elementu el, vrací { cas(t), znic() }
export function vytvorVideo(el, id, { naTap } = {}) {
  const v = VIDEA?.[id]; if (!v) return null;
  const R = v.repliky, S = v.sceny.map((s, i) => ({ ...s, t0: R[s.r][2], t1: v.sceny[i + 1] ? R[v.sceny[i + 1].r][2] : v.delka }));
  el.innerHTML = `<div class="vd-platno"><div class="vd-reflektor"></div><div class="vd-scena" id="vd-scena"></div>
    <div class="vd-dole">${moderator('Bea')}<p class="vd-titulky" id="vd-titulky"></p>${moderator('Ondra')}</div>
    <button class="vd-kino" title="Na celou obrazovku">⛶</button></div>`;
  const platno = el.querySelector('.vd-platno'), scena = el.querySelector('#vd-scena'), tit = el.querySelector('#vd-titulky');
  let aktS = -1, aktR = -1, prvky = [];
  el.querySelector('.vd-kino').addEventListener('click', () => {
    platno.classList.toggle('kino');
    if (platno.classList.contains('kino')) screen.orientation?.lock?.('landscape').catch(() => {});
    else screen.orientation?.unlock?.();
  });
  // ťuknutí do obrazu = přehrát / pozastavit (hlavně na celé obrazovce, kde nejsou vidět ovládací tlačítka)
  platno.addEventListener('click', (ev) => { if (!ev.target.closest('.vd-kino')) naTap?.(); });
  const najdi = (pole, t, klic) => { let i = 0; while (i + 1 < pole.length && klic(pole[i + 1]) <= t) i++; return i; };
  function cas(t, hraje = false) {
    platno.classList.toggle('hraje', hraje);
    const si = najdi(S, t, (x) => x.t0);
    if (si !== aktS) {
      aktS = si; const s = S[si];
      scena.innerHTML = `<div class="vd-obsah vd-${s.typ}">${(SCENY[s.typ] || SCENY.fakt)(s)}</div>`;
      prvky = [...scena.querySelectorAll('[data-k]')];
    }
    const s = S[aktS], p = Math.max(0, Math.min(1, (t - s.t0) / Math.max(1, s.t1 - s.t0)));
    const n = Math.max(1, ...prvky.map((x) => Number(x.dataset.k) + 1));
    for (const x of prvky) { const prah = x.dataset.od !== undefined ? Number(x.dataset.od) : (Number(x.dataset.k) / n) * 0.75; x.classList.toggle('vidi', p >= prah); }
    const ri = najdi(R, t, (x) => x[2]);
    if (ri !== aktR) {
      aktR = ri; tit.innerHTML = `<b style="color:${POSTAVY[R[ri][0]]?.b || '#fff'}">${esc(R[ri][0])}:</b> ${esc(R[ri][1])}`;
      el.querySelectorAll('.vd-mod').forEach((m) => m.classList.toggle('mluvi', m.dataset.kdo === R[ri][0]));
    }
  }
  cas(0);
  return { cas, znic: () => { el.innerHTML = ''; } };
}
