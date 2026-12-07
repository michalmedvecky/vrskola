// Zvuky z Web Audio (žádné soubory): kopyta, řehtání, oheň, vítr, šplouchnutí, cinknutí, ptáci.
// Hlas vypravěče: speechSynthesis, jen když má zařízení český hlas (jinak jen titulky).
let ac = null, master = null;
export let ztlumeno = false;
export let hlasZapnut = true;
export function nastavZtlumeni(v) { ztlumeno = v; if (master) master.gain.value = v ? 0 : 0.9; if (v) window.speechSynthesis?.cancel(); }
export function nastavHlas(v) { hlasZapnut = v; if (!v) window.speechSynthesis?.cancel(); }

function kontext() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    master = ac.createGain(); master.gain.value = ztlumeno ? 0 : 0.9; master.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
export function odemkni() { kontext(); nactiHlasy(); }
const poHlasech = [];
export function pripravHlasy(fn) { if (fn) poHlasech.push(fn); nactiHlasy(); }

let sumBuf = null;
function sum() {
  const a = kontext(); if (!a) return null;
  if (!sumBuf) {
    sumBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    const d = sumBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return sumBuf;
}

function ton(f, kdy, delka, typ = 'sine', hlas = 0.15, f2 = null) {
  const a = kontext(); if (!a) return;
  const t0 = a.currentTime + kdy, o = a.createOscillator(), g = a.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + delka);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(hlas, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t0 + delka);
  o.connect(g).connect(master); o.start(t0); o.stop(t0 + delka + 0.05);
}
function sumak(kdy, delka, freq, q, hlas, typ = 'lowpass', freq2 = null) {
  const a = kontext(); if (!a) return;
  const t0 = a.currentTime + kdy, s = a.createBufferSource(); s.buffer = sum();
  s.playbackRate.value = 0.8 + Math.random() * 0.4;
  const fl = a.createBiquadFilter(); fl.type = typ; fl.frequency.setValueAtTime(freq, t0); fl.Q.value = q;
  if (freq2) fl.frequency.exponentialRampToValueAtTime(freq2, t0 + delka);
  const g = a.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(hlas, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t0 + delka);
  s.connect(fl).connect(g).connect(master); s.start(t0, Math.random()); s.stop(t0 + delka + 0.05);
}

export const zvuk = {
  klik: () => ton(900, 0, 0.05, 'triangle', 0.05),
  dobre: () => { ton(660, 0, 0.18); ton(990, 0.1, 0.3); },
  spatne: () => { ton(260, 0, 0.25, 'triangle', 0.12); ton(200, 0.14, 0.35, 'triangle', 0.1); },
  podkova: () => [784, 988, 1175, 1568].forEach((f, i) => ton(f, i * 0.08, 0.4, 'triangle', 0.1)),
  fanfara: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => ton(f, [0, .18, .36, .54, .8, .98, 1.2][i], i === 6 ? 1.0 : 0.3, 'sawtooth', 0.05)),
  kopyto: (sila = 1) => { sumak(0, 0.07, 500, 1, 0.22 * sila); ton(85, 0, 0.09, 'sine', 0.3 * sila, 50); },
  kopytoKamen: (sila = 1) => { sumak(0, 0.05, 1800, 2, 0.18 * sila, 'bandpass'); ton(140, 0, 0.06, 'sine', 0.2 * sila, 80); },
  splouch: () => { sumak(0, 1.6, 3000, 0.7, 0.6, 'lowpass', 200); ton(120, 0, 0.5, 'sine', 0.4, 40); },
  sustot: () => sumak(0, 0.4, 2500, 1, 0.08, 'highpass'),
  kopnuti: () => { sumak(0, 0.12, 900, 1.5, 0.25); ton(160, 0, 0.1, 'square', 0.06, 90); },
  krupani: () => { for (let i = 0; i < 4; i++) sumak(i * 0.13, 0.08, 1200, 2, 0.12, 'bandpass'); },
  zvon: () => { ton(523, 0, 2.5, 'sine', 0.12); ton(1046, 0, 1.6, 'sine', 0.05); ton(1567, 0, 1.0, 'sine', 0.03); },
  rehtani: (vyska = 1) => {
    const a = kontext(); if (!a) return;
    const t0 = a.currentTime, o = a.createOscillator(), g = a.createGain(), bp = a.createBiquadFilter(), lfo = a.createOscillator(), lg = a.createGain();
    o.type = 'sawtooth'; bp.type = 'bandpass'; bp.frequency.value = 1400 * vyska; bp.Q.value = 2.5;
    o.frequency.setValueAtTime(500 * vyska, t0); o.frequency.linearRampToValueAtTime(950 * vyska, t0 + 0.25);
    o.frequency.linearRampToValueAtTime(820 * vyska, t0 + 0.9); o.frequency.linearRampToValueAtTime(380 * vyska, t0 + 1.4);
    lfo.frequency.setValueAtTime(14, t0); lfo.frequency.linearRampToValueAtTime(8, t0 + 1.4); lg.gain.value = 70 * vyska;
    lfo.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.16, t0 + 0.08); g.gain.setValueAtTime(0.16, t0 + 1.0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 1.5);
    o.connect(bp).connect(g).connect(master); o.start(t0); lfo.start(t0); o.stop(t0 + 1.6); lfo.stop(t0 + 1.6);
    sumak(1.2, 0.5, 700, 0.8, 0.12); // odfrknutí
  },
  frkne: () => { sumak(0, 0.35, 600, 0.6, 0.18); sumak(0.05, 0.25, 1500, 1, 0.06, 'bandpass'); },
  chrupani: () => { for (let i = 0; i < 5; i++) sumak(i * 0.18, 0.06, 2500, 3, 0.1, 'bandpass'); },
  zivot: () => [392, 349, 330, 294].forEach((f, i) => ton(f, i * 0.5, 0.9, 'sine', 0.08)),
};

// ---------- smyčky: oheň, vítr, voda, ptáci ----------
const smycky = {};
function smycka(nazev, postav) {
  const a = kontext(); if (!a) return null;
  if (!smycky[nazev]) smycky[nazev] = postav(a);
  return smycky[nazev];
}
export function hlasitost(nazev, h, cas = 1) {
  const s = smycka(nazev, TVURCI[nazev]); if (!s) return;
  const t = ac.currentTime; s.g.gain.cancelScheduledValues(t); s.g.gain.setValueAtTime(s.g.gain.value, t); s.g.gain.linearRampToValueAtTime(h, t + cas);
  s.h = h;
}
const TVURCI = {
  ohen: (a) => {
    const s = a.createBufferSource(); s.buffer = sum(); s.loop = true;
    const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 900;
    const g = a.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(master); s.start();
    const o = { g, h: 0 };
    setInterval(() => { if (o.h > 0.02 && !ztlumeno) for (let i = 0; i < 3; i++) if (Math.random() < 0.6) sumak(Math.random() * 0.25, 0.03, 3000, 4, o.h * 0.5, 'bandpass'); }, 250);
    return o;
  },
  vitr: (a) => {
    const s = a.createBufferSource(); s.buffer = sum(); s.loop = true;
    const fl = a.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 500; fl.Q.value = 0.8;
    const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 0.15; lg.gain.value = 250; lfo.connect(lg).connect(fl.frequency); lfo.start();
    const g = a.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(master); s.start();
    return { g, h: 0 };
  },
  voda: (a) => {
    const s = a.createBufferSource(); s.buffer = sum(); s.loop = true;
    const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 450;
    const g = a.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(master); s.start();
    return { g, h: 0 };
  },
  ptaci: (a) => {
    const g = a.createGain(); g.gain.value = 0; g.connect(master);
    const o = { g, h: 0 };
    setInterval(() => {
      if (o.h < 0.02 || ztlumeno || Math.random() < 0.5) return;
      const t0 = a.currentTime, n = 2 + Math.floor(Math.random() * 4), f = 2600 + Math.random() * 1600;
      for (let i = 0; i < n; i++) {
        const os = a.createOscillator(), gg = a.createGain(); os.type = 'sine';
        const t = t0 + i * 0.11; os.frequency.setValueAtTime(f, t); os.frequency.exponentialRampToValueAtTime(f * (Math.random() < 0.5 ? 1.3 : 0.75), t + 0.08);
        gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(0.05, t + 0.01); gg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        os.connect(gg).connect(g); os.start(t); os.stop(t + 0.1);
      }
    }, 700);
    return o;
  },
  cvrcci: (a) => {
    const g = a.createGain(); g.gain.value = 0; g.connect(master);
    const o = { g, h: 0 };
    setInterval(() => {
      if (o.h < 0.02 || ztlumeno) return;
      const t0 = a.currentTime;
      for (let i = 0; i < 3; i++) {
        const os = a.createOscillator(), gg = a.createGain(); os.type = 'square'; os.frequency.value = 4400 + Math.random() * 200;
        const t = t0 + i * 0.06; gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(0.012, t + 0.01); gg.gain.linearRampToValueAtTime(0, t + 0.04);
        os.connect(gg).connect(g); os.start(t); os.stop(t + 0.05);
      }
    }, 900);
    return o;
  },
};
export function ztisVse() { for (const k of Object.keys(TVURCI)) if (smycky[k]) hlasitost(k, 0, 0.6); }

// ---------- hlas ----------
let ceskyHlas = null;
function nactiHlasy() {
  if (!('speechSynthesis' in window)) return;
  const vyber = () => {
    const hl = speechSynthesis.getVoices();
    ceskyHlas = hl.find((h) => /^cs/i.test(h.lang) && /google|natural|online/i.test(h.name)) || hl.find((h) => /^cs/i.test(h.lang)) || null;
  };
  vyber(); if (!nactiHlasy.hotovo) { nactiHlasy.hotovo = true; speechSynthesis.addEventListener?.('voiceschanged', () => { vyber(); poHlasech.forEach((f) => f()); }); }
}
export const maHlas = () => !!ceskyHlas;
const VYSKY = { 'Vypravěč': [1, 0.95], Horymír: [0.8, 0.95], Šemík: [0.55, 0.85], 'Kníže Křesomysl': [0.65, 0.9], Havíř: [0.9, 1.05], Sedlák: [1.0, 1.0], Selka: [1.35, 1.0], Strážce: [0.85, 1.0], Posel: [1.1, 1.05] };
// Vrátí Promise, která skončí, když hlas domluví (nebo hned, když hlas není).
export function mluv(text, kdo = 'Vypravěč') {
  if (!hlasZapnut || ztlumeno || !ceskyHlas) return null;
  return new Promise((ok) => {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[„“]/g, ''));
      u.voice = ceskyHlas; u.lang = ceskyHlas.lang;
      const [p, r] = VYSKY[kdo] || VYSKY[kdo?.split(' ')[0]] || [1, 1];
      u.pitch = p; u.rate = r;
      u.onend = () => ok(true); u.onerror = () => ok(false);
      speechSynthesis.speak(u);
    } catch { ok(false); }
  });
}
export function umlkni() { window.speechSynthesis?.cancel(); }
