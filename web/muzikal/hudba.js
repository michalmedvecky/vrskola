// Hudební teorie bez DOM: tóny s českými názvy, oktávy, intervaly, stupnice, kvintakordy a dominantní septakord.
// Tón = { l: písmeno 0–6 (c d e f g a h), a: posuvka −2…+2, o: oktáva (1 = jednočárková, c¹ = MIDI 60; 0 = malá, −1 = velká…) }.

export const PISMENA = ['c', 'd', 'e', 'f', 'g', 'a', 'h'];
const ZAKLAD = [0, 2, 4, 5, 7, 9, 11];

export const midi = (t) => 60 + (t.o - 1) * 12 + ZAKLAD[t.l] + t.a;
export const krok = (t) => t.o * 7 + t.l;                 // diatonická poloha (pro osnovu a intervaly)
export const zKroku = (k, a = 0) => ({ l: ((k % 7) + 7) % 7, o: Math.floor(k / 7), a });
export const tridaTonu = (m) => ((m % 12) + 12) % 12;
export const frekvence = (m) => 440 * Math.pow(2, (m - 69) / 12);
export const stejny = (x, y) => x.l === y.l && x.a === y.a && x.o === y.o;
export const stejneJmeno = (x, y) => x.l === y.l && x.a === y.a;

// Český název tónu bez oktávy: cis, dis, es, as, b, ces, fes, cisis, heses…
export function jmeno(t) {
  const p = PISMENA[t.l];
  if (t.a === 0) return p;
  if (t.a > 0) return p + 'is'.repeat(t.a);
  if (p === 'h') return t.a === -1 ? 'b' : 'heses';
  if (p === 'e') return t.a === -1 ? 'es' : 'eses';
  if (p === 'a') return t.a === -1 ? 'as' : 'asas';
  return p + 'es'.repeat(-t.a);
}
export const velke = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const HORNI = ['⁰', '¹', '²', '³', '⁴', '⁵'], DOLNI = ['₀', '₁', '₂'];
// Název s oktávou: C₂ (subkontra), C₁ (kontra), C (velká), c (malá), c¹, c², c³…
export function jmenoOkt(t) {
  const j = jmeno(t);
  if (t.o >= 1) return j + HORNI[t.o];
  if (t.o === 0) return j;
  if (t.o === -1) return velke(j);
  return velke(j) + DOLNI[-t.o - 1];
}
export const OKTAVY = { '-3': 'subkontra', '-2': 'kontra', '-1': 'velká', 0: 'malá', 1: 'jednočárkovaná', 2: 'dvoučárkovaná', 3: 'tříčárkovaná', 4: 'čtyřčárkovaná', 5: 'pětičárkovaná' };

export function zJmena(s) {
  s = s.toLowerCase();
  const zvl = { b: [6, -1], es: [2, -1], as: [5, -1], heses: [6, -2], eses: [2, -2], asas: [5, -2] };
  if (zvl[s]) return { l: zvl[s][0], a: zvl[s][1] };
  const l = PISMENA.indexOf(s[0]);
  if (l < 0) throw new Error('Neznámý tón ' + s);
  const zb = s.slice(1);
  if (!zb) return { l, a: 0 };
  if (/^(is)+$/.test(zb)) return { l, a: zb.length / 2 };
  if (/^(es)+$/.test(zb)) return { l, a: -zb.length / 2 };
  throw new Error('Neznámý tón ' + s);
}
// „fis1“ → { l, a, o }
export function ton(s) {
  const m = /^([a-z]+)(-?\d)$/i.exec(s);
  if (!m) throw new Error('Neznámý tón ' + s);
  return { ...zJmena(m[1]), o: +m[2] };
}

// ---------- intervaly ----------
// id → [počet kroků (číslo − 1), půltóny, název]
export const INTERVALY = {
  c1: [0, 0, 'čistá prima'], m2: [1, 1, 'malá sekunda'], v2: [1, 2, 'velká sekunda'], m3: [2, 3, 'malá tercie'], v3: [2, 4, 'velká tercie'],
  c4: [3, 5, 'čistá kvarta'], zv4: [3, 6, 'zvětšená kvarta'], zm5: [4, 6, 'zmenšená kvinta'], c5: [4, 7, 'čistá kvinta'], zv5: [4, 8, 'zvětšená kvinta'],
  m6: [5, 8, 'malá sexta'], v6: [5, 9, 'velká sexta'], m7: [6, 10, 'malá septima'], v7: [6, 11, 'velká septima'], c8: [7, 12, 'čistá oktáva'],
};
export const ZAKLADNI_INTERVALY = ['c1', 'm2', 'v2', 'm3', 'v3', 'c4', 'c5', 'm6', 'v6', 'm7', 'v7', 'c8'];
export const ZKRATKY = { c1: 'č1', m2: 'm2', v2: 'v2', m3: 'm3', v3: 'v3', c4: 'č4', zv4: 'zv4', zm5: 'zm5', c5: 'č5', zv5: 'zv5', m6: 'm6', v6: 'v6', m7: 'm7', v7: 'v7', c8: 'č8' };
export const nazevIntervalu = (id) => INTERVALY[id][2];

// Tón o interval výš (nahoru = true) nebo níž, se správným pravopisem (e → v3 → gis, ne as).
export function oInterval(t, id, nahoru = true) {
  const [kroky, pul] = INTERVALY[id];
  const k = krok(t) + (nahoru ? kroky : -kroky);
  const cil = midi(t) + (nahoru ? pul : -pul);
  const z = zKroku(k);
  return { ...z, a: cil - midi(z) };
}
// Který interval je mezi dvěma tóny (dolní, horní)? null, když to není žádný z tabulky.
export function urciInterval(dolni, horni) {
  const kroky = krok(horni) - krok(dolni), pul = midi(horni) - midi(dolni);
  for (const [id, [k, p]] of Object.entries(INTERVALY)) if (k === kroky && p === pul) return id;
  return null;
}
export const rozumnyTon = (t) => Math.abs(t.a) <= 1;

// ---------- stupnice a tóniny ----------
export const DRUHY = {
  dur: { iv: [0, 2, 4, 5, 7, 9, 11, 12], nazev: 'durová' },
  aiolska: { iv: [0, 2, 3, 5, 7, 8, 10, 12], nazev: 'mollová přirozená (aiolská)' },
  harmonicka: { iv: [0, 2, 3, 5, 7, 8, 11, 12], nazev: 'mollová harmonická' },
  melodicka: { iv: [0, 2, 3, 5, 7, 9, 11, 12], nazev: 'mollová melodická' },
};
export const DUR = ['C', 'G', 'D', 'A', 'E', 'H', 'Fis', 'Cis', 'F', 'B', 'Es', 'As', 'Des', 'Ges', 'Ces'];
export const MOLL = ['a', 'e', 'h', 'fis', 'cis', 'gis', 'dis', 'ais', 'd', 'g', 'c', 'f', 'b', 'es', 'as'];
export const tonika = (id) => zJmena(id.split('-')[0]);
export const rodToniny = (id) => id.split('-')[1];
export function nazevToniny(id) { const [t, rod] = id.split('-'); return (rod === 'dur' ? velke(t.toLowerCase()) : t.toLowerCase()) + ' ' + rod; }

// Stupnice od toniky v dané oktávě (8 tónů nahoru).
export function stupnice(id, druh, o = null) {
  const tn = tonika(id);
  if (!druh) druh = rodToniny(id) === 'dur' ? 'dur' : 'aiolska';
  if (o === null) o = midi({ ...tn, o: 1 }) > 69 ? 0 : 1;
  const zakl = midi({ ...tn, o });
  return DRUHY[druh].iv.map((iv, i) => { const z = zKroku(krok({ ...tn, o }) + i); return { ...z, a: zakl + iv - midi(z) }; });
}
export const PORADI_KRIZKU = ['fis', 'cis', 'gis', 'dis', 'ais', 'eis', 'his'];
export const PORADI_BECEK = ['b', 'es', 'as', 'des', 'ges', 'ces', 'fes'];
export function predznamenani(id) {
  const tony = stupnice(id).slice(0, 7);
  const k = tony.filter((t) => t.a > 0).length, b = tony.filter((t) => t.a < 0).length;
  if (k) return { pocet: k, znak: '♯', tony: PORADI_KRIZKU.slice(0, k) };
  if (b) return { pocet: b, znak: '♭', tony: PORADI_BECEK.slice(0, b) };
  return { pocet: 0, znak: '', tony: [] };
}
export function popisPredznamenani(p) {
  if (!p.pocet) return 'bez předznamenání';
  const slovo = p.znak === '♯' ? (p.pocet === 1 ? 'křížek' : p.pocet < 5 ? 'křížky' : 'křížků') : (p.pocet === 1 ? 'béčko' : p.pocet < 5 ? 'béčka' : 'béček');
  return `${p.pocet} ${slovo}`;
}
// Tónina z předznamenání: kladné = křížky, záporné = béčka.
export function toninaZPredz(n, rod) {
  const i = n >= 0 ? n : 7 - n; // DUR/MOLL: 0–7 křížky, 8–14 = 1–7 béček
  return (rod === 'dur' ? DUR : MOLL)[i] + '-' + rod;
}
export function paralelni(id) {
  const p = predznamenani(id), n = p.znak === '♭' ? -p.pocet : p.pocet;
  return toninaZPredz(n, rodToniny(id) === 'dur' ? 'moll' : 'dur');
}

// ---------- akordy ----------
// Intervaly od nejnižšího tónu (basu).
export const AKORDY = {
  'dur': { iv: ['v3', 'c5'], nazev: 'durový kvintakord', zkr: 'dur' },
  'dur6': { iv: ['m3', 'm6'], nazev: 'durový sextakord', zkr: 'dur ⁶' },
  'dur64': { iv: ['c4', 'v6'], nazev: 'durový kvartsextakord', zkr: 'dur ⁶₄' },
  'moll': { iv: ['m3', 'c5'], nazev: 'mollový kvintakord', zkr: 'moll' },
  'moll6': { iv: ['v3', 'v6'], nazev: 'mollový sextakord', zkr: 'moll ⁶' },
  'moll64': { iv: ['c4', 'm6'], nazev: 'mollový kvartsextakord', zkr: 'moll ⁶₄' },
  'zv': { iv: ['v3', 'zv5'], nazev: 'zvětšený kvintakord', zkr: 'zv.' },
  'zm': { iv: ['m3', 'zm5'], nazev: 'zmenšený kvintakord', zkr: 'zm.' },
  'D7': { iv: ['v3', 'c5', 'm7'], nazev: 'dominantní septakord', zkr: 'D⁷' },
  'D65': { iv: ['m3', 'zm5', 'm6'], nazev: 'kvintsextakord (1. obrat D⁷)', zkr: 'D⁶₅' },
  'D43': { iv: ['m3', 'c4', 'v6'], nazev: 'terckvartakord (2. obrat D⁷)', zkr: 'D⁴₃' },
  'D2': { iv: ['v2', 'zv4', 'v6'], nazev: 'sekundakord (3. obrat D⁷)', zkr: 'D²' },
};
export const akord = (bas, id) => [bas, ...AKORDY[id].iv.map((iv) => oInterval(bas, iv))];
// Akord z tónů (od basu) → id, nebo null.
export function urciAkord(tony) {
  const s = [...tony].sort((x, y) => krok(x) - krok(y));
  const iv = s.slice(1).map((t) => urciInterval(s[0], t));
  for (const [id, a] of Object.entries(AKORDY)) if (a.iv.length === iv.length && a.iv.every((x, i) => x === iv[i])) return id;
  return null;
}
// Základní tvar (kořen) kvintakordu nebo D7 z obratu.
export function korenAkordu(bas, id) {
  const ton = akord(bas, id);
  if (id === 'dur6' || id === 'moll6') return ton[2];
  if (id === 'dur64' || id === 'moll64') return ton[1];
  if (id === 'D65') return ton[3];
  if (id === 'D43') return ton[2];
  if (id === 'D2') return ton[1];
  return bas;
}
// Dominantní septakord v tónině (stavíme na V. stupni).
export function d7VTonine(id) { const s = stupnice(id, rodToniny(id) === 'dur' ? 'dur' : 'harmonicka'); return akord(s[4], 'D7'); }

// ---------- rytmus ----------
// Délky v osminách celé noty? Ne – v „dílech“: celá = 16, půlová = 8, čtvrťová = 4, osminová = 2, šestnáctinová = 1.
export const HODNOTY = { 1: 16, 2: 8, 4: 4, 8: 2, 16: 1 };
export const delka = (p) => HODNOTY[p.hodnota] * (p.tecka ? 1.5 : 1);
export const NAZVY_HODNOT = { 1: 'celá', 2: 'půlová', 4: 'čtvrťová', 8: 'osminová', 16: 'šestnáctinová' };
export const TAKTY = { '2/4': 8, '3/4': 12, '4/4': 16, '3/8': 6, '6/8': 12, '2/2': 16 };

export function zamichej(pole) {
  const a = [...pole];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const nahodny = (pole) => pole[Math.floor(Math.random() * pole.length)];
export const nahodneCislo = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
