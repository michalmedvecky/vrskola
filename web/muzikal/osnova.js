// Notová osnova jako SVG (bez DOM, vrací text). Klíče, posuvky, noty a pomlky kreslí přibalené písmo Bravura
// (podmnožina noty.woff2, SIL OFL), linky, nožičky a taktové čáry jsou čáry SVG.
//
// Prvky osnovy:
//   { n: [tón…], h: 4, t: true }   nota nebo akord (h = hodnota 1/2/4/8/16, t = tečka), barva: 'ok' | 'chyba' | 'zvyr' | 'duch'
//   { p: 4, t: false }             pomlka
//   { carka: true, dvojita }       taktová čára
//   { mezera: i }                  místo, kam jde ťuknout a vložit taktovou čáru (úloha „doplň taktové čáry“)
import { krok, jmenoOkt, ton, midi } from './hudba.js';

export const S = 10;                 // mezera mezi linkami (jednotky viewBoxu)
const P = S * 4;                     // velikost písma: 1 em = 4 mezery
const G = {
  gKlic: '', fKlic: '', cela: '', pul: '', hlava: '', tecka: '',
  prapor8n: '', prapor8d: '', prapor16n: '', prapor16d: '',
  b: '', odr: '', k: '', kk: '', bb: '',
  p1: '', p2: '', p4: '', p8: '', p16: '',
};
const POSUVKY = { '-2': G.bb, '-1': G.b, 0: G.odr, 1: G.k, 2: G.kk };
export const KROK_DOLE = { g: 9, f: -3 };          // krok tónu na spodní lince: e¹ v houslovém, G v basovém klíči
const PREDZ = {
  g: { k: [17, 14, 18, 15, 12, 16, 13], b: [13, 16, 12, 15, 11, 14, 10] },
  f: { k: [3, 0, 4, 1, -2, 2, -1], b: [-1, 2, -2, 1, -3, 0, -4] },
};
const HLAVA_W = 11.8;

// Geometrie osnovy: y pro krok a zpět.
export function geometrie(klic = 'g', horni = 40) {
  const dole = horni + 4 * S, k0 = KROK_DOLE[klic];
  return { horni, dole, k0, y: (k) => dole - (k - k0) * S / 2, k: (y) => Math.round(k0 + (dole - y) / (S / 2)) };
}

const txt = (x, y, g, cls = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="ng ${cls}">${g}</text>`;
const car = (x1, y1, x2, y2, w = 1.2, cls = '') => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke-width="${w}" class="${cls}"/>`;

// Šířka prvku na ose x (bez posuvek).
function sirkaPrvku(p) {
  if (p.carka) return 14;
  if (p.mezera !== undefined) return 16;
  const zaklad = { 1: 40, 2: 34, 4: 30, 8: 30, 16: 28 }[p.h || p.p] || 30;
  return zaklad + (p.t ? 8 : 0) + (p.n && p.n.some((t) => t.a !== 0 || p.odraz) ? 14 : 0) + (p.n && p.n.length > 1 ? 8 : 0) + (p.siroka ? 20 : 0);
}

// Hlavní funkce. Vrací { svg, sloupce: [{ x, i }] (střed hlavičky každého prvku), mezery: [{ x, i }], g (geometrie), sirka }.
export function osnova({ klic = 'g', predz = 0, takt = null, prvky = [], minSirka = 0, jednaLinka = false, popisky = false, odsazeni = 0, trida = '', rozsah = null } = {}) {
  // rozsah [kMin, kMax] = pevná výška osnovy (editor: obrázek se nesmí při pohybu noty zvětšovat a uskakovat)
  const kroky = prvky.flatMap((p) => (p.n || []).map(krok)).concat(rozsah || []);
  const g0 = geometrie(klic, 0);
  const kMax = Math.max(g0.k0 + 8, ...kroky.map((k) => k + 7)), kMin = Math.min(g0.k0, ...kroky.map((k) => k - 7));
  const horni = jednaLinka ? 34 : Math.max(26, (kMax - (g0.k0 + 8)) * S / 2 + 22);
  const g = geometrie(klic, horni);
  const dolniOkraj = jednaLinka ? horni + 3 * S : Math.max(g.dole + 26, g.y(kMin) + 10 + (popisky ? 16 : 0));
  let x = 8, out = [];
  // klíč
  if (!jednaLinka) {
    out.push(klic === 'g' ? txt(x, g.dole - S, G.gKlic) : txt(x, g.horni + S, G.fKlic));
    x += 36;
  } else x += 8;
  // předznamenání (číslo: + křížky, − béčka)
  if (!jednaLinka && predz) {
    const ks = predz > 0 ? PREDZ[klic].k : PREDZ[klic].b;
    for (let i = 0; i < Math.abs(predz); i++) { out.push(txt(x, g.y(ks[i]), predz > 0 ? G.k : G.b)); x += predz > 0 ? 10 : 9; }
    x += 6;
  }
  // takt
  if (takt) {
    const [a, b] = takt.split('/');
    const cislo = (n, y) => { const s = String(n); let xx = x; for (const c of s) { out.push(txt(xx, y, String.fromCharCode(0xE080 + +c))); xx += 17; } return s.length; };
    const yA = jednaLinka ? horni - S : g.horni + S, yB = jednaLinka ? horni + S : g.horni + 3 * S;
    const n = Math.max(cislo(a, yA), cislo(b, yB)); x += 17 * n + 10;
  }
  x += 6 + odsazeni;
  const sloupce = [], mezery = [];
  for (let i = 0; i < prvky.length; i++) {
    const p = prvky[i], w = sirkaPrvku(p), barva = p.barva ? ` b-${p.barva}` : '';
    if (p.carka) {
      const yt = jednaLinka ? horni - S : g.horni, yb = jednaLinka ? horni + S : g.dole;
      out.push(car(x + 4, yt, x + 4, yb, 1.4, 'carka' + barva));
      if (p.dvojita) out.push(car(x + 8, yt, x + 8, yb, 3.2, 'carka' + barva));
      sloupce.push({ x: x + 4, i });
      x += w; continue;
    }
    if (p.mezera !== undefined) {
      mezery.push({ x: x + w / 2, i: p.mezera });
      if (!p.skryj) out.push(`<rect x="${(x + 1).toFixed(1)}" y="${(jednaLinka ? horni - 2 * S : g.horni - S).toFixed(1)}" width="${w - 2}" height="${jednaLinka ? 4 * S : 6 * S}" rx="4" class="mezera" data-mezera="${p.mezera}"/>`);
      if (p.vybrana) out.push(car(x + w / 2, jednaLinka ? horni - S : g.horni, x + w / 2, jednaLinka ? horni + S : g.dole, 1.6, 'carka' + barva));
      x += w; continue;
    }
    const posuvkyX = p.n && p.n.some((t) => t.a !== 0 || p.odraz) ? 14 : 0;
    const hx = x + posuvkyX + (p.n && p.n.length > 1 ? 4 : 0);
    sloupce.push({ x: hx + HLAVA_W / 2, i });
    if (p.p) { // pomlka
      const y = p.p === 1 ? (jednaLinka ? horni - S : g.horni + S) : (jednaLinka ? horni : g.horni + 2 * S);
      out.push(txt(hx, y, G['p' + p.p], barva));
      if (p.t) out.push(txt(hx + 16, (jednaLinka ? horni : g.horni + 2 * S) - S / 2, G.tecka, barva));
      x += w; continue;
    }
    // nota / akord
    const tony = [...p.n].sort((a, b) => krok(a) - krok(b));
    const ks = tony.map((t) => jednaLinka ? null : krok(t));
    const yy = tony.map((t, j) => jednaLinka ? horni : g.y(ks[j]));
    const stred = jednaLinka ? 0 : (ks[0] + ks[ks.length - 1]) / 2;
    const nahoru = jednaLinka ? true : p.nozicka ? p.nozicka === 'nahoru' : stred < g.k0 + 4;
    // posun hlaviček u sekund
    const posun = tony.map(() => 0);
    if (nahoru) { for (let j = 1; j < tony.length; j++) if (ks[j] - ks[j - 1] === 1 && posun[j - 1] === 0) posun[j] = HLAVA_W - 1; }
    else { for (let j = tony.length - 2; j >= 0; j--) if (ks[j + 1] - ks[j] === 1 && posun[j + 1] === 0) posun[j] = -(HLAVA_W - 1); }
    // pomocné linky
    if (!jednaLinka) {
      const kLo = ks[0], kHi = ks[ks.length - 1];
      const lx1 = hx - 4 + Math.min(0, ...posun), lx2 = hx + HLAVA_W + 4 + Math.max(0, ...posun);
      for (let k = g.k0 - 2; k >= kLo; k -= 2) out.push(car(lx1, g.y(k), lx2, g.y(k), 1.3, 'pomlinka'));
      for (let k = g.k0 + 10; k <= kHi; k += 2) out.push(car(lx1, g.y(k), lx2, g.y(k), 1.3, 'pomlinka'));
    }
    const hlava = p.h === 1 ? G.cela : p.h === 2 ? G.pul : G.hlava;
    // posuvky (u akordů do sloupců zprava doleva)
    let sloupecPos = [];
    for (let j = tony.length - 1; j >= 0; j--) {
      const t = tony[j];
      if (t.a === 0 && !p.odraz) continue;
      let c = 0;
      while (sloupecPos.some(([cc, kk]) => cc === c && Math.abs(kk - (ks[j] ?? 0)) < 6)) c++;
      sloupecPos.push([c, ks[j] ?? 0]);
      out.push(txt(hx - 12 - c * 10 + Math.min(0, posun[j]), yy[j], POSUVKY[t.a], t.barva ? ' b-' + t.barva : barva));
    }
    tony.forEach((t, j) => {
      const bt = t.barva ? ' b-' + t.barva : barva;
      out.push(txt(hx + posun[j], yy[j], hlava, bt));
      if (p.t) { const naLince = jednaLinka || (ks[j] - g.k0) % 2 === 0; out.push(txt(hx + HLAVA_W + 4 + Math.max(0, ...posun), yy[j] - (naLince ? S / 2 : 0), G.tecka, bt)); }
      if (popisky) out.push(`<text x="${(hx + HLAVA_W / 2).toFixed(1)}" y="${(dolniOkraj - 4).toFixed(1)}" class="popisek${bt}" text-anchor="middle">${jmenoOkt(t)}</text>`);
    });
    // nožička a praporek
    if (p.h > 1) {
      const delkaN = 35 + (p.h >= 16 ? 5 : 0);
      if (nahoru) {
        const sx = hx + HLAVA_W - 0.6, y1 = yy[0] - 1, y2 = Math.min(yy[yy.length - 1] - delkaN, jednaLinka ? horni - delkaN : g.y(g.k0 + 4));
        out.push(car(sx, y1, sx, y2, 1.3, 'nozicka' + barva));
        if (p.h >= 8 && !p.paprsek) out.push(txt(sx - 0.6, y2, p.h === 8 ? G.prapor8n : G.prapor16n, barva));
        p._noz = { x: sx, y: y2 };
      } else {
        const sx = hx + 0.6, y1 = yy[yy.length - 1] + 1, y2 = Math.max(yy[0] + delkaN, g.y(g.k0 + 4));
        out.push(car(sx, y1, sx, y2, 1.3, 'nozicka' + barva));
        if (p.h >= 8 && !p.paprsek) out.push(txt(sx - 0.6, y2, p.h === 8 ? G.prapor8d : G.prapor16d, barva));
        p._noz = { x: sx, y: y2 };
      }
    }
    x += w;
  }
  const sirka = Math.max(minSirka, x + 10);
  // linky osnovy
  const linky = jednaLinka ? [car(4, horni, sirka - 4, horni, 1.1, 'linka')] : [0, 1, 2, 3, 4].map((i) => car(4, g.horni + i * S, sirka - 4, g.horni + i * S, 1.1, 'linka'));
  const svg = `<svg class="osnova ${trida}" viewBox="0 0 ${sirka.toFixed(0)} ${dolniOkraj.toFixed(0)}" xmlns="http://www.w3.org/2000/svg" data-horni="${g.horni}" data-klic="${klic}">${linky.join('')}${out.join('')}</svg>`;
  return { svg, sloupce, mezery, g, sirka, vyska: dolniOkraj };
}

// Malý obrázek jedné hodnoty noty nebo pomlky (do tlačítek s možnostmi).
export function hodnotaSVG(h, pomlka = false, tecka = false) {
  return osnova({ jednaLinka: true, prvky: [pomlka ? { p: h, t: tecka } : { n: [{ l: 6, a: 0, o: 1 }], h, t: tecka }] }).svg;
}

// Textový zápis → prvky osnovy. „c1 fis1/2. [c1 e1 g1]/4 r/8 | g-1/1 ||“ (hodnota za lomítkem, výchozí 4, tečka = s tečkou)
export function zZapisu(zapis) {
  const prvky = [];
  const re = /\[([^\]]+)\](?:\/(\d+)(\.)?)?|\|\||\||r(?:\/(\d+)(\.)?)?|([a-zA-Z]+-?\d)(?:\/(\d+)(\.)?)?/g;
  let m;
  while ((m = re.exec(zapis))) {
    if (m[0] === '||') prvky.push({ carka: true, dvojita: true });
    else if (m[0] === '|') prvky.push({ carka: true });
    else if (m[1]) prvky.push({ n: m[1].trim().split(/\s+/).map(ton), h: +(m[2] || 4), t: !!m[3] });
    else if (m[0][0] === 'r' && !m[6]) prvky.push({ p: +(m[4] || 4), t: !!m[5] });
    else prvky.push({ n: [ton(m[6])], h: +(m[7] || 4), t: !!m[8] });
  }
  return prvky;
}
// Prvky → melodie pro zvuk.hrajMelodii ({ m, d } v dobách, čtvrťová = 1).
export function naMelodii(prvky) {
  return prvky.filter((p) => !p.carka && p.mezera === undefined).map((p) => ({ m: p.n ? (p.n.length > 1 ? p.n.map(midi) : midi(p.n[0])) : null, d: (4 / (p.h || p.p)) * (p.t ? 1.5 : 1) }));
}
