// Zvuky z Web Audio (žiadne súbory) a hlas Kubka.
// Hlas: nahrávky hlasy/<kľúč>.mp3 (nastroje/kocky-hlasy.mjs, ElevenLabs). Ak nahrávka chýba, skúsi sa
// speechSynthesis so slovenským hlasom; ak ani ten nie je, hra ide ďalej bez hlasu.
import { HLASY } from './hlasy.js';

let ac = null, master = null;
export let ztlmene = localStorage.getItem('kocky-ticho') === '1';

function kontext() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    master = ac.createGain(); master.gain.value = ztlmene ? 0 : 0.9; master.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
export function odomkni() { kontext(); nactiSeznam(); }
export function nastavTicho(v) {
  ztlmene = v; localStorage.setItem('kocky-ticho', v ? '1' : '0');
  if (master) master.gain.value = v ? 0 : 0.9;
  if (v) umlkni();
}

function ton(f, kdy, dlzka, typ = 'sine', hlas = 0.15, f2 = null) {
  const a = kontext(); if (!a) return;
  const t0 = a.currentTime + kdy, o = a.createOscillator(), g = a.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dlzka);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(hlas, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t0 + dlzka);
  o.connect(g).connect(master); o.start(t0); o.stop(t0 + dlzka + 0.05);
}
let sumBuf = null;
function sumak(kdy, dlzka, freq, q, hlas, typ = 'lowpass', freq2 = null) {
  const a = kontext(); if (!a) return;
  if (!sumBuf) { sumBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = sumBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t0 = a.currentTime + kdy, s = a.createBufferSource(); s.buffer = sumBuf;
  const fl = a.createBiquadFilter(); fl.type = typ; fl.frequency.setValueAtTime(freq, t0); fl.Q.value = q;
  if (freq2) fl.frequency.exponentialRampToValueAtTime(freq2, t0 + dlzka);
  const g = a.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(hlas, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t0 + dlzka);
  s.connect(fl).connect(g).connect(master); s.start(t0, Math.random() * 0.5); s.stop(t0 + dlzka + 0.05);
}

export const zvuk = {
  klik: () => ton(880, 0, 0.05, 'triangle', 0.06),
  poloz: () => { sumak(0, 0.08, 900, 1, 0.3); ton(180, 0, 0.08, 'square', 0.05, 120); },
  zober: () => { sumak(0, 0.1, 1600, 1.5, 0.22, 'bandpass'); ton(300, 0, 0.1, 'triangle', 0.08, 500); },
  uder: () => { sumak(0, 0.07, 2200, 2, 0.3, 'bandpass'); ton(140, 0, 0.06, 'square', 0.06, 90); },
  rozbi: () => { for (let i = 0; i < 3; i++) sumak(i * 0.04, 0.12, 1400 - i * 300, 1.2, 0.3, 'bandpass'); },
  cink: () => { ton(1318, 0, 0.25, 'triangle', 0.1); ton(1760, 0.07, 0.35, 'triangle', 0.08); },
  dobre: () => { ton(660, 0, 0.16, 'triangle', 0.12); ton(880, 0.09, 0.16, 'triangle', 0.12); ton(1320, 0.18, 0.3, 'triangle', 0.1); },
  zle: () => { ton(300, 0, 0.18, 'triangle', 0.12); ton(220, 0.14, 0.3, 'triangle', 0.1); },
  bum: () => { ton(120, 0, 0.25, 'sine', 0.35, 50); sumak(0, 0.15, 500, 1, 0.25); },
  krok: () => { sumak(0, 0.05, 700, 1, 0.12); },
  skok: () => ton(300, 0, 0.18, 'square', 0.04, 700),
  fanfara: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, [0, .12, .24, .36, .56, .68][i], i > 3 ? 0.5 : 0.18, 'square', 0.05)),
  bee: () => { ton(420, 0, 0.35, 'sawtooth', 0.04, 380); ton(430, 0.38, 0.4, 'sawtooth', 0.04, 360); },
};

// ---------- hlas ----------
let seznam = null, seznamSlub = null;
function nactiSeznam() {
  if (!seznamSlub) seznamSlub = fetch('hlasy/seznam.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((s) => (seznam = s));
  return seznamSlub;
}
const buffery = new Map();
function nactiNahravku(kluc) {
  if (!buffery.has(kluc)) {
    buffery.set(kluc, fetch(`hlasy/${kluc}.mp3`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((b) => new Promise((ok, chyba) => kontext().decodeAudioData(b, ok, chyba))).catch(() => { buffery.delete(kluc); return null; }));
  }
  return buffery.get(kluc);
}
export function prednacitaj(kluce) { nactiSeznam().then(() => kluce.forEach((k) => seznam?.[k] && nactiNahravku(k))); }

let skVoice = null;
function syntHlas() {
  if (skVoice || !window.speechSynthesis) return skVoice;
  skVoice = speechSynthesis.getVoices().find((v) => /^sk/i.test(v.lang)) || null;
  return skVoice;
}
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { skVoice = null; syntHlas(); };

let beziaci = [], poradie = 0;
export function umlkni() {
  poradie++;
  for (const s of beziaci) try { s.stop(); } catch {}
  beziaci = [];
  if (window.speechSynthesis) speechSynthesis.cancel();
}

// Povie jednu alebo viac nahrávok za sebou. Vráti Promise, ktorý sa splní po dohovorení (alebo hneď, keď je ticho).
export async function povedz(...kluce) {
  kluce = kluce.flat().filter(Boolean);
  umlkni();
  const moje = poradie;
  if (ztlmene || !kluce.length) return;
  const a = kontext(); if (!a) return;
  await nactiSeznam();
  for (const k of kluce) {
    if (moje !== poradie) return;
    let buf = seznam?.[k] ? await nactiNahravku(k) : null;
    if (moje !== poradie) return;
    if (buf) {
      await new Promise((ok) => {
        const s = a.createBufferSource(); s.buffer = buf; s.connect(master); s.onended = ok;
        beziaci.push(s); s.start();
      });
    } else if (syntHlas() && HLASY[k]) {
      await new Promise((ok) => {
        const u = new SpeechSynthesisUtterance(HLASY[k]); u.voice = skVoice; u.lang = skVoice.lang; u.rate = 0.95;
        u.onend = ok; u.onerror = ok; speechSynthesis.speak(u);
        setTimeout(ok, 1500 + HLASY[k].length * 90);
      });
    }
    await new Promise((ok) => setTimeout(ok, 120));
  }
}

const nahodne = (pole) => pole[Math.floor(Math.random() * pole.length)];
export const pochvala = () => nahodne(['ok1', 'ok2', 'ok3', 'ok4', 'ok5', 'ok6']);
export const skusZnova = () => nahodne(['zle1', 'zle2', 'zle3']);
