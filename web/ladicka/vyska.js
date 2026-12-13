// Odhad výšky tónu algoritmem YIN (de Cheveigné & Kawahara, 2002) a převody mezi Hz, notami a centy.
// Čistý modul bez DOM, ať jde testovat v Node (nastroje/ladicka-test.mjs).

export const NOTY_H = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B', 'H'];
export const NOTY_B = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];

const BEcka_H = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B', 'H'];
const BEcka_B = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];

export const midiNaHz = (midi, a4 = 440) => a4 * Math.pow(2, (midi - 69) / 12);
export const centy = (hz, cilHz) => 1200 * Math.log2(hz / cilHz);

export function jmenoNoty(midi, zapis = 'H', becka = false) {
  const n = ((midi % 12) + 12) % 12;
  const rada = becka ? (zapis === 'B' ? BEcka_B : BEcka_H) : (zapis === 'B' ? NOTY_B : NOTY_H);
  return { jmeno: rada[n], oktava: Math.floor(midi / 12) - 1 };
}

export function hlasitost(buf, od = 0, n = buf.length) {
  let s = 0;
  for (let i = od; i < od + n; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / n);
}

// Signál s vysokou vzorkovací frekvencí zmenší na polovinu (průměr dvojic = jednoduchá dolní propust).
// Kytara končí kolem 1,3 kHz, takže 22–24 kHz bohatě stačí a YIN je čtyřikrát rychlejší.
export function zmensi(buf, ven) {
  const n = buf.length >> 1;
  for (let i = 0; i < n; i++) ven[i] = (buf[2 * i] + buf[2 * i + 1]) * 0.5;
  return ven;
}

// Vrátí { hz, jistota } nebo null. jistota 0..1 (1 = čistě periodický signál).
export function yin(buf, sr, { minHz = 60, maxHz = 1200, prah = 0.15, okno = 0 } = {}) {
  const tauMin = Math.max(2, Math.floor(sr / maxHz));
  const tauMax = Math.min(Math.ceil(sr / minHz), buf.length >> 1);
  const W = okno || Math.min(buf.length - tauMax - 2, Math.max(tauMax * 2, 512));
  if (W < 64) return null;
  const d = yin.d && yin.d.length > tauMax + 1 ? yin.d : (yin.d = new Float32Array(tauMax + 2));

  // Rozdílová funkce d(τ) = Σ (x[i] − x[i+τ])²
  for (let tau = 1; tau <= tauMax + 1; tau++) {
    let s = 0;
    for (let i = 0; i < W; i++) { const r = buf[i] - buf[i + tau]; s += r * r; }
    d[tau] = s;
  }
  // Kumulativně normovaná d'(τ)
  d[0] = 1;
  let soucet = 0;
  for (let tau = 1; tau <= tauMax + 1; tau++) {
    soucet += d[tau];
    d[tau] = soucet > 0 ? d[tau] * tau / soucet : 1;
  }
  // První minimum pod prahem (brání chybě o oktávu níž); když žádné není, globální minimum.
  let tau = -1;
  for (let t = tauMin; t <= tauMax; t++) {
    if (d[t] < prah) {
      while (t + 1 <= tauMax && d[t + 1] < d[t]) t++;
      tau = t;
      break;
    }
  }
  if (tau < 0) {
    let min = Infinity;
    for (let t = tauMin; t <= tauMax; t++) if (d[t] < min) { min = d[t]; tau = t; }
    if (min > 0.35) return null; // šum, ne tón
  }
  // Parabolická interpolace kolem minima → přesnost na zlomky vzorku (= desetiny centu)
  let lepsiTau = tau;
  if (tau > 1 && tau < tauMax + 1) {
    const a = d[tau - 1], b = d[tau], c = d[tau + 1];
    const jm = a + c - 2 * b;
    if (jm > 0) lepsiTau = tau + (a - c) / (2 * jm);
  }
  return { hz: sr / lepsiTau, jistota: Math.max(0, 1 - d[tau]) };
}

// Najde strunu ladění nejbližší k frekvenci (v centech). struny = pole MIDI čísel.
export function nejblizsiStruna(hz, struny, a4 = 440) {
  let nej = 0, nejC = Infinity;
  struny.forEach((m, i) => {
    const c = centy(hz, midiNaHz(m, a4));
    if (Math.abs(c) < Math.abs(nejC)) { nejC = c; nej = i; }
  });
  return { index: nej, centy: nejC };
}

// Malý vyhlazovač: medián posledních odhadů, při skoku na jinou výšku se vyprázdní.
export class Vyhlazovac {
  constructor(n = 5) { this.n = n; this.h = []; }
  vloz(hz) {
    const posl = this.h[this.h.length - 1];
    if (posl && Math.abs(centy(hz, posl)) > 60) this.h = [];
    this.h.push(hz);
    if (this.h.length > this.n) this.h.shift();
    const s = [...this.h].sort((a, b) => a - b);
    return s[s.length >> 1];
  }
  vymaz() { this.h = []; }
}
