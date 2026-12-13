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
    // nic pod prahem: vezmi první lokální minimum blízko globálního (globální samo by často skočilo
    // na dvoj- či trojnásobek periody, tedy o oktávu či víc níž)
    let min = Infinity;
    for (let t = tauMin; t <= tauMax; t++) if (d[t] < min) min = d[t];
    if (min > 0.35) return null; // šum, ne tón
    for (let t = tauMin + 1; t <= tauMax; t++) {
      if (d[t] <= min + 0.06 && d[t] <= d[t - 1] && d[t] <= d[t + 1]) { tau = t; break; }
    }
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

// Celé zpracování jednoho snímku z mikrofonu: brána podle hladiny šumu, YIN, oprava oktávy podle strun
// a předchozího tónu, vyhlazení, držení hodnoty při doznívání a volba struny v režimu AUTO.
// krok() vrací { hz, struna, centy, cerstve } nebo null (ticho).
export class Detektor {
  constructor(sr) {
    this.sr = sr;
    this.sum = 0.003;        // odhad hladiny šumu (RMS)
    this.vyhl = new Vyhlazovac(5);
    this.stopa = null;       // { hz, cas } posledního spolehlivého odhadu
    this.struna = 0;
    this.kandidat = null;
    this.drzetMs = 1200;
    this.uder = -1e9;      // čas posledního úderu do struny
    this.konflikt = 0;     // jak dlouho ukazovat poslední tón, když na chvíli zmizí
  }

  // Vybere z hz, hz/2, hz/3, 2·hz tu variantu, která dává smysl vzhledem ke strunám a předchozímu tónu.
  oprav(hz, struny, a4, jenStruna, ted) {
    const cile = jenStruna == null ? struny : [struny[jenStruna]];
    const vzdal = (f) => Math.min(...cile.map((m) => Math.abs(centy(f, midiNaHz(m, a4)))));
    if (this.stopa) {
      // pokračování téhož tónu: skok na násobek či zlomek (harmonickou) je při doznívání chyba, protože
      // vyšší harmonické zní déle. Výjimkou je nový úder (náhlý nárůst hlasitosti): pak může jít třeba
      // o E2 → E4 a po třech shodných snímcích platí nová výška.
      for (const k of [0.5, 2, 1 / 3, 0.25, 3, 4]) {
        const f = hz * k;
        if (Math.abs(centy(f, this.stopa.hz)) < 50) {
          if (ted - this.uder > 300) return f;
          this.konflikt = (this.konflikt || 0) + 1;
          if (this.konflikt < 3) return f;
          this.vyhl.vymaz();
          break;
        }
      }
      if (Math.abs(centy(hz, this.stopa.hz)) < 50) this.konflikt = 0;
    }
    const zakl = vzdal(hz);
    if (zakl < 150) return hz;
    let nej = hz, nejV = zakl;
    for (const k of [0.5, 1 / 3, 2]) {
      const v = vzdal(hz * k);
      if (v < 120 && v < nejV) { nej = hz * k; nejV = v; }
    }
    return nej;
  }

  krok(buf, ted, { struny, a4 = 440, rucne = null }) {
    const rms = hlasitost(buf);
    const r = rms > 0.0008 ? yin(buf, this.sr, { minHz: 55, maxHz: 1100, prah: 0.12 }) : null;
    // hladina šumu: rychle klesá, roste jen pomalu a nezávisle na hlasitosti, takže ho nezvedne ani hlasitý úder)
    if (!r || r.jistota < 0.5) this.sum = rms < this.sum ? this.sum * 0.8 + rms * 0.2 : Math.min(this.sum * 1.003, rms);
    // nový úder poznáme podle náhlého zesílení proti klouzavé obálce
    if (rms > (this.obalka || 0) * 1.6 && rms > this.sum * 3.5) this.uder = ted;
    this.obalka = (this.obalka || rms) * 0.7 + rms * 0.3;
    const sledujeme = this.stopa && ted - this.stopa.cas < 250;
    const brana = Math.max(0.0012, this.sum * (sledujeme ? 1.8 : 3.5));
    const minJistota = sledujeme ? 0.6 : 0.8;
    let hz = null;
    if (r && rms > brana && r.jistota > minJistota) {
      hz = this.oprav(r.hz, struny, a4, rucne, ted);
      // skok na jinou výšku (úder do jiné struny) platí, až když ho potvrdí dva snímky po sobě
      if (this.stopa && Math.abs(centy(hz, this.stopa.hz)) > 80) {
        if (this.skok && Math.abs(centy(hz, this.skok)) < 30) { this.skok = null; this.stopa = null; this.vyhl.vymaz(); this.zacatek = hz; }
        else { this.skok = hz; hz = null; }
      } else this.skok = null;
    }
    if (hz == null) {
      if (this.stopa && ted - this.stopa.cas < this.drzetMs) return this.vysledek(this.stopa.hz, struny, a4, rucne, false);
      this.stopa = null; this.vyhl.vymaz(); this.kandidat = null; this.konflikt = 0;
      return null;
    }
    if (!this.stopa) {
      // začátek tónu: úder trsátkem je chvíli jen šum, tak tón ukaž až po dvou shodných odhadech
      if (!this.zacatek || Math.abs(centy(hz, this.zacatek)) > 30) { this.zacatek = hz; return null; }
      this.zacatek = null;
    }
    const hladke = this.vyhl.vloz(hz);
    const novyTon = !this.stopa;
    this.stopa = { hz: hladke, cas: ted };
    if (rucne == null) {
      const { index } = nejblizsiStruna(hladke, struny, a4);
      if (novyTon) { this.struna = index; this.kandidat = null; }
      else if (index !== this.struna) {
        if (this.kandidat && this.kandidat.index === index) this.kandidat.n++;
        else this.kandidat = { index, n: 1 };
        if (this.kandidat.n >= 3) { this.struna = index; this.kandidat = null; }
      } else this.kandidat = null;
    }
    return this.vysledek(hladke, struny, a4, rucne, true);
  }

  vysledek(hz, struny, a4, rucne, cerstve) {
    const struna = rucne == null ? this.struna : rucne;
    return { hz, struna, centy: centy(hz, midiNaHz(struny[struna], a4)), cerstve };
  }
}
