// Poznávání akordů z mikrofonu: FFT → špičky spektra → chroma (12 tónů) + basy → porovnání se šablonami akordů.
// Čistý modul bez DOM, ať jde testovat v Node (nastroje/akordy-test.mjs).

// ---------- Názvy ----------
const NOTY_CZ = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B', 'H'];
const NOTY_INT = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
export const nazevNoty = (pc, zapis = 'cz') => (zapis === 'cz' ? NOTY_CZ : NOTY_INT)[((pc % 12) + 12) % 12];

// Druhy akordů: intervaly od základu, přípona (česky / mezinárodně), apriorní bonus (jednodušší akordy mají přednost).
export const DRUHY = [
  { id: 'dur', tony: [0, 4, 7], cz: '', int: '', prior: 0.02 },
  { id: 'moll', tony: [0, 3, 7], cz: 'mi', int: 'm', prior: 0.02 },
  { id: '7', tony: [0, 4, 7, 10], cz: '7', int: '7', prior: 0 },
  { id: 'mi7', tony: [0, 3, 7, 10], cz: 'mi7', int: 'm7', prior: -0.02 },
  { id: 'maj7', tony: [0, 4, 7, 11], cz: 'maj7', int: 'maj7', prior: -0.025 },
  { id: 'sus4', tony: [0, 5, 7], cz: 'sus4', int: 'sus4', prior: -0.03 },
  { id: 'sus2', tony: [0, 2, 7], cz: 'sus2', int: 'sus2', prior: -0.035 },
  { id: 'dim', tony: [0, 3, 6], cz: 'dim', int: 'dim', prior: -0.05 },
];
export const DRUH = Object.fromEntries(DRUHY.map((d) => [d.id, d]));
export const nazevAkordu = (a, zapis = 'cz') => a ? nazevNoty(a.zaklad, zapis) + DRUH[a.druh][zapis === 'cz' ? 'cz' : 'int'] : '';

// Přečte název akordu ze zpěvníku: G, Ami, Am, Emi7, F#m, Bb, Hmi, Cmaj7, Dsus4, G/H …
// V českém zápisu je H = h a B = b (B♭); v mezinárodním B = h a Bb = b.
const PRIPONY = [
  [/^(maj7|maj|M7|Δ7?)$/, 'maj7'], [/^(mi7|min7|m7|-7)$/, 'mi7'], [/^(mi|min|m|-)$/, 'moll'],
  [/^(7|9|11|13|7sus4)$/, '7'], [/^(sus4|sus)$/, 'sus4'], [/^(sus2)$/, 'sus2'], [/^(dim|°|dim7|o|mi5-|m7b5)$/, 'dim'],
  [/^(mi|min|m)(6|9|add9|11)$/, 'moll'], [/^(6|add9|add2|5|aug|\+)?$/, 'dur'],
];
export function prectiAkord(text, zapis = 'cz') {
  const m = /^\s*([A-Ha-h])([#♯b♭]?)([^/\s]*)(?:\/([A-Ha-h][#♯b♭]?))?\s*$/.exec(text || '');
  if (!m) return null;
  const pis = m[1].toUpperCase();
  let pc = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: zapis === 'cz' ? 10 : 11, H: 11 }[pis];
  let pripona = m[3];
  // „Bb“ / „Hb“ v mezinárodním zápisu, „Es“, „As“, „Fis“ se ve zpěvnících skoro nevyskytují — nepodporujeme.
  if (m[2] === '#' || m[2] === '♯') pc += 1;
  else if (m[2] === 'b' || m[2] === '♭') pc -= 1;
  let druh = null;
  for (const [re, d] of PRIPONY) if (re.test(pripona)) { druh = d; break; }
  if (!druh) return null;
  return { zaklad: (pc + 12) % 12, druh };
}

// ---------- FFT ----------
function pripravFFT(n) {
  const bity = Math.log2(n) | 0, rev = new Uint32Array(n);
  for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bity; b++) r |= ((i >> b) & 1) << (bity - 1 - b); rev[i] = r; }
  const cos = new Float32Array(n / 2), sin = new Float32Array(n / 2);
  for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / n); sin[i] = -Math.sin(2 * Math.PI * i / n); }
  const okno = new Float32Array(n);
  for (let i = 0; i < n; i++) okno[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1));
  return { n, rev, cos, sin, okno, re: new Float32Array(n), im: new Float32Array(n), mag: new Float32Array(n / 2) };
}
function spektrum(t, x) {
  const { n, rev, cos, sin, okno, re, im, mag } = t;
  for (let i = 0; i < n; i++) { re[rev[i]] = x[i] * okno[i]; im[rev[i]] = 0; }
  for (let vel = 2; vel <= n; vel <<= 1) {
    const pul = vel >> 1, krok = n / vel;
    for (let i = 0; i < n; i += vel) {
      for (let j = 0, k = 0; j < pul; j++, k += krok) {
        const a = i + j, b = a + pul;
        const tr = re[b] * cos[k] - im[b] * sin[k], ti = re[b] * sin[k] + im[b] * cos[k];
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
  }
  for (let i = 0; i < n / 2; i++) mag[i] = Math.sqrt(re[i] * re[i] + im[i] * im[i]);
  return mag;
}

// ---------- Šablony ----------
// Tón kytary nezní jen základem: 2. harmonická = oktáva, 3. = kvinta, 5. = velká tercie …
// Šablona akordu proto obsahuje i harmonické každého tónu (váha klesá s pořadím).
const HARM = [0, 12, 19, 24, 28, 31];   // půltóny od základu pro 1.–6. harmonickou
const UTLUM = 0.62;
function sablona(zaklad, druh) {
  const v = new Float64Array(12);
  druh.tony.forEach((iv, i) => {
    const vaha = i === 0 ? 1.1 : 1;   // základ bývá v hmatu zdvojený
    HARM.forEach((h, k) => { v[(zaklad + iv + h) % 12] += vaha * Math.pow(UTLUM, k); });
  });
  const d = Math.hypot(...v);
  for (let i = 0; i < 12; i++) v[i] /= d;
  return v;
}
export const SABLONY = [];
for (const druh of DRUHY) for (let z = 0; z < 12; z++) SABLONY.push({ zaklad: z, druh: druh.id, v: sablona(z, druh), prior: druh.prior });

function kosinus(a, b) {
  let s = 0, na = 0;
  for (let i = 0; i < 12; i++) { s += a[i] * b[i]; na += a[i] * a[i]; }
  return na > 0 ? s / Math.sqrt(na) : 0;
}

// ---------- Rozbor jednoho okna ----------
// Vrátí { chroma[12], basy[12], energie, spicky } — chroma i basy normované na max = 1.
export function rozbor(t, x, sr, a4 = 440) {
  const mag = spektrum(t, x), n = t.n, hzNaBin = sr / n;
  const odBin = Math.floor(70 / hzNaBin), doBin = Math.min(mag.length - 3, Math.ceil(2200 / hzNaBin));
  // průměr okolí (±2 půltóny) přes prefixové součty — „bělení“ spektra, ať rozhoduje výraznost špičky, ne hlasitost pásma
  const pref = rozbor.pref && rozbor.pref.length === mag.length + 1 ? rozbor.pref : (rozbor.pref = new Float64Array(mag.length + 1));
  for (let i = 0; i < mag.length; i++) pref[i + 1] = pref[i] + mag[i];
  let max = 0;
  for (let i = odBin; i <= doBin; i++) if (mag[i] > max) max = mag[i];
  const chroma = new Float64Array(12), basy = new Float64Array(12), spicky = [];
  if (max <= 0) return { chroma, basy, energie: 0, spicky };
  for (let i = odBin; i <= doBin; i++) {
    const m = mag[i];
    if (m < max * 0.004 || !(m > mag[i - 1] && m >= mag[i + 1] && m >= mag[i - 2] && m >= mag[i + 2])) continue;
    const w = Math.max(3, Math.round(i * 0.12));
    const lo = Math.max(0, i - w), hi = Math.min(mag.length - 1, i + w);
    const okoli = (pref[hi + 1] - pref[lo] - m) / (hi - lo);
    if (m < okoli * 2.5) continue;
    // parabolická interpolace polohy špičky
    const a = mag[i - 1], b = m, c = mag[i + 1], p = 0.5 * (a - c) / (a - 2 * b + c || 1);
    const f = (i + p) * hzNaBin;
    const midi = 69 + 12 * Math.log2(f / a4), nejbl = Math.round(midi), odch = midi - nejbl;
    if (Math.abs(odch) > 0.38) continue;
    const ostrost = 1 - Math.abs(odch) / 0.38 * 0.5;
    let vaha = Math.sqrt(m) * ostrost * (f > 1100 ? 1100 / f : 1);
    const pc = ((nejbl % 12) + 12) % 12;
    chroma[pc] += vaha;
    spicky.push({ f, pc, m });
    if (f < 330) basy[pc] += vaha / (1 + (f - 70) / 50);
  }
  normuj(chroma); normuj(basy);
  return { chroma, basy, energie: max, spicky };
}
function normuj(v) { let m = 0; for (let i = 0; i < 12; i++) if (v[i] > m) m = v[i]; if (m > 0) for (let i = 0; i < 12; i++) v[i] /= m; return v; }

// Ohodnotí všechny akordy (nebo jen povolené) pro danou chroma a basy. Seřazeno od nejlepšího.
export function ohodnot(chroma, basy, { povolene = null } = {}) {
  const vysl = [];
  for (const s of SABLONY) {
    if (povolene && !povolene.has(s.druh)) continue;
    const skore = kosinus(chroma, s.v) + 0.1 * basy[s.zaklad] + s.prior;
    vysl.push({ zaklad: s.zaklad, druh: s.druh, skore });
  }
  return vysl.sort((a, b) => b.skore - a.skore);
}
export function skoreAkordu(chroma, basy, a) {
  const s = SABLONY.find((x) => x.zaklad === a.zaklad && x.druh === a.druh);
  return kosinus(chroma, s.v) + 0.1 * basy[a.zaklad] + s.prior;
}

export const stejny = (a, b) => !!a && !!b && a.zaklad === b.zaklad && a.druh === b.druh;

// ---------- Detektor v čase ----------
// Volá se ~20× za sekundu s posledním oknem signálu (doporučeno 8192 vzorků při ~24 kHz).
// Brána podle šumu místnosti, rychlý reset vyhlazení při novém úderu, akord se přepne až po potvrzení.
export class Poznavac {
  constructor(sr, n = 8192) {
    this.sr = sr; this.t = pripravFFT(n); this.n = n;
    this.hladka = new Float64Array(12); this.hladkeBasy = new Float64Array(12);
    this.sum = 0.002; this.akord = null; this.kandidat = null; this.kandidatOd = 0;
    this.posledniZvuk = -1e9; this.minEnergie = 0; this.predEnergie = 0;
    this.jistota = 0; this.poradi = [];
  }
  krok(x, ted, { a4 = 440, povolene = null } = {}) {
    let s = 0;
    for (let i = x.length - this.n; i < x.length; i++) s += x[i] * x[i];
    const rms = Math.sqrt(s / this.n);
    // šum místnosti: pomalu sledujeme minimum hlasitosti
    // (nahoru jen pomalu a jen když je zvuk blízko šumu — hraná kytara šum nezvedne)
    if (rms < this.sum) this.sum = this.sum * 0.8 + rms * 0.2;
    else if (rms < this.sum * 3) this.sum = this.sum * 0.99 + rms * 0.01;
    const brana = Math.max(0.0025, this.sum * 2.5);
    const okno = x.length === this.n ? x : x.subarray(x.length - this.n);
    if (rms < brana) {
      if (ted - this.posledniZvuk > 1500) { this.akord = null; this.kandidat = null; this.hladka.fill(0); this.hladkeBasy.fill(0); }
      this.uder = false; this.predRms = rms;
      return this.stav(false);
    }
    this.posledniZvuk = ted;
    const r = rozbor(this.t, okno, this.sr, a4);
    // nový úder = skok hlasitosti → vyhlazení začne znovu, ať se akord změní hned
    this.uder = rms > (this.predRms || 0) * 1.6 && rms > brana * 1.5;
    this.predRms = rms;
    const alfa = this.uder ? 0.85 : 0.35;
    for (let i = 0; i < 12; i++) {
      this.hladka[i] += (r.chroma[i] - this.hladka[i]) * alfa;
      this.hladkeBasy[i] += (r.basy[i] - this.hladkeBasy[i]) * alfa;
    }
    this.chroma = r.chroma; this.spicky = r.spicky;
    this.poradi = ohodnot(this.hladka, this.hladkeBasy, { povolene });
    const nej = this.poradi[0], druhy = this.poradi.find((p) => !stejny(p, nej));
    this.jistota = Math.max(0, Math.min(1, (nej.skore - 0.55) / 0.3)) * Math.min(1, (nej.skore - druhy.skore) / 0.06 + 0.3);
    if (nej.skore < 0.6) return this.stav(true);
    if (stejny(nej, this.akord)) { this.kandidat = null; return this.stav(true); }
    if (!stejny(nej, this.kandidat)) { this.kandidat = nej; this.kandidatOd = ted; }
    const potreba = !this.akord ? 60 : this.uder ? 60 : 160;
    // současný akord musí v novém rozboru zjevně prohrávat
    const soucasny = this.akord ? this.poradi.find((p) => stejny(p, this.akord)) : null;
    const rozdil = soucasny ? nej.skore - soucasny.skore : 1;
    if (ted - this.kandidatOd >= potreba && rozdil > 0.02) { this.akord = { zaklad: nej.zaklad, druh: nej.druh }; this.kandidat = null; this.zmenaV = ted; }
    return this.stav(true);
  }
  stav(zni) {
    return { akord: this.akord, zni, jistota: this.jistota, uder: !!this.uder, chroma: this.hladka, basy: this.hladkeBasy, poradi: this.poradi };
  }
}

// ---------- Sledování písničky ----------
// Ví, které akordy v jakém pořadí přijdou. Posune se na další, když další zní zřetelně lépe než současný.
// Mnohem spolehlivější než volné poznávání: rozhoduje se jen mezi dvěma (třemi) kandidáty.
export class Sledovac {
  // akordy = pořadí akordů písně. Stejné akordy po sobě tvoří jednu skupinu (zvukem je od sebe nerozlišíme).
  constructor(akordy) {
    this.akordy = akordy; this.skupiny = [];
    akordy.forEach((a, k) => { const p = this.skupiny[this.skupiny.length - 1]; if (p && stejny(p.a, a)) p.do = k; else this.skupiny.push({ a, od: k, do: k }); });
    this.g = 0; this.vedeOd = null; this.cil = null;
  }
  get i() { return this.skupiny.length ? this.skupiny[this.g].od : 0; }
  nastav(k) { this.g = Math.max(0, this.skupiny.findIndex((s) => s.od <= k && k <= s.do)); this.vedeOd = null; }
  krok(chroma, basy, ted, uder, transpozice = 0) {
    const sk = this.skupiny;
    if (!sk[this.g + 1]) return this.i;
    const tr = (a) => ({ zaklad: (a.zaklad + transpozice + 120) % 12, druh: a.druh });
    const sTed = skoreAkordu(chroma, basy, tr(sk[this.g].a));
    let nej = null;
    for (const j of [this.g + 1, this.g + 2]) {
      if (!sk[j]) continue;
      const s = skoreAkordu(chroma, basy, tr(sk[j].a)) - (j === this.g + 2 ? 0.06 : 0);
      if (!nej || s > nej.s) nej = { j, s };
    }
    if (nej.s > 0.62 && nej.s - sTed > 0.04) {
      if (!this.vedeOd || this.cil !== nej.j) { this.vedeOd = ted; this.cil = nej.j; }
      if (ted - this.vedeOd >= (uder ? 0 : 140)) { this.g = nej.j; this.vedeOd = null; }
    } else this.vedeOd = null;
    return this.i;
  }
}

// ---------- ChordPro ----------
// „[G]Skákal pes [C]přes o[G]ves“ → řádky s úseky { akord, text }. Řádky {title: …} a {c: …} umíme, zbytek přeskočíme.
export function prectiPisen(text, zapis = 'cz') {
  const pisen = { nazev: '', capo: null, radky: [], akordy: [] };
  for (const surovy of String(text).replace(/\r/g, '').split('\n')) {
    const r = surovy.trimEnd();
    const dir = /^\{\s*(\w+)\s*(?::\s*(.*))?\}$/.exec(r.trim());
    if (dir) {
      const k = dir[1].toLowerCase();
      if (k === 'title' || k === 't') pisen.nazev = dir[2] || '';
      else if (k === 'capo') pisen.capo = Math.max(0, Math.min(11, parseInt(dir[2], 10) || 0));
      else if (k === 'c' || k === 'comment') pisen.radky.push({ druh: 'pozn', text: dir[2] || '' });
      continue;
    }
    if (!r.trim()) { pisen.radky.push({ druh: 'mezera' }); continue; }
    const useky = [];
    const re = /\[([^\]]*)\]/g;
    let posl = 0, m, akt = null;
    while ((m = re.exec(r))) {
      if (m.index > posl || akt) useky.push({ akord: akt, text: r.slice(posl, m.index) });
      akt = { text: m[1].trim(), a: prectiAkord(m[1], zapis) };
      posl = re.lastIndex;
    }
    useky.push({ akord: akt, text: r.slice(posl) });
    if (useky[0] && !useky[0].akord && !useky[0].text) useky.shift();
    const radek = { druh: 'text', useky, index: pisen.radky.length };
    useky.forEach((u) => { if (u.akord && u.akord.a) { u.poradi = pisen.akordy.length; pisen.akordy.push({ ...u.akord.a, radek: radek.index }); } });
    pisen.radky.push(radek);
  }
  return pisen;
}

// ---------- Text k akordům ----------
// Kostra písně má místo textu tečky („[E]· · · · [A]· · [B]·“). Vložený text (řádky písně, jak je člověk zkopíruje)
// se postupně rozdělí na řádky kostry; akord se dá před slovo, které je v řádku na podobném místě jako v kostře.
export function spojTextSAkordy(kostra, text) {
  const radkyTextu = String(text).replace(/\r/g, '').split('\n').map((r) => r.trim()).filter((r) => r && !/^[\[{]/.test(r));
  let t = 0;
  const ven = String(kostra).replace(/\r/g, '').split('\n').map((radek) => {
    if (!radek.includes('·') || t >= radkyTextu.length) return radek;
    // pozice akordů jako podíl délky řádku (bez závorek)
    const akordy = [];
    let cisty = '';
    radek.replace(/\[([^\]]*)\]|([^[]+)/g, (m, ak, tx) => { if (ak != null) akordy.push({ ak, f: cisty.length }); else cisty += tx; return m; });
    const delka = Math.max(1, cisty.trimEnd().length);
    const r = radkyTextu[t++];
    const slova = [...r.matchAll(/\S+/g)].map((m) => ({ od: m.index, f: m.index / Math.max(1, r.length) }));
    const vloz = new Map();
    let min = 0;
    for (const a of akordy) {
      const f = a.f / delka;
      let nej = min;
      for (let i = min; i < slova.length; i++) if (Math.abs(slova[i].f - f) < Math.abs(slova[nej].f - f)) nej = i;
      if (vloz.has(nej) && nej + 1 < slova.length) nej++;
      vloz.set(nej, (vloz.get(nej) || '') + `[${a.ak}]`);
      min = Math.min(nej + 1, slova.length - 1);
    }
    let vysl = '', posl = 0;
    slova.forEach((s, i) => { vysl += r.slice(posl, s.od) + (vloz.get(i) || ''); posl = s.od; });
    return vysl + r.slice(posl);
  });
  // text navíc (delší než kostra) připojíme bez akordů
  return ven.concat(radkyTextu.slice(t)).join('\n');
}
