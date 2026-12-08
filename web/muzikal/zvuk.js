// Klavír syntetizovaný ve Web Audio (převzato ze Stupnic a sluchu): alikvótní tóny, úder kladívka, doznívání.
// Navíc hlasitost (uložená), metronom a tlesknutí pro rytmická cvičení.
import { frekvence } from './hudba.js';

let ac = null, hlavni = null, dozvuk = null, vystup = null, sal = null;
export let ztlumeno = false;
export let hlasitost = 0.7;
try { const h = parseFloat(localStorage.getItem('muzikal-hlasitost')); if (h >= 0 && h <= 1) hlasitost = h; } catch { /* bez úložiště */ }
export function nastavHlasitost(v) {
  hlasitost = Math.max(0, Math.min(1, v));
  try { localStorage.setItem('muzikal-hlasitost', String(hlasitost)); } catch { /* nic */ }
  if (vystup) vystup.gain.value = 0.9 * hlasitost;
}
export function nastavZtlumeni(v) { ztlumeno = v; }
export const cas = () => (ac ? ac.currentTime : 0);

function kontext() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    hlavni = ac.createDynamicsCompressor();
    hlavni.threshold.value = -14; hlavni.ratio.value = 4;
    vystup = ac.createGain(); vystup.gain.value = 0.9 * hlasitost;
    hlavni.connect(vystup).connect(ac.destination);
    // Jednoduchý dozvuk (krátká zpožděná ozvěna), ať tón není „suchý“.
    dozvuk = ac.createDelay(0.2); dozvuk.delayTime.value = 0.045;
    const zp = ac.createGain(); zp.gain.value = 0.22;
    const filtr = ac.createBiquadFilter(); filtr.type = 'lowpass'; filtr.frequency.value = 2500;
    dozvuk.connect(filtr).connect(zp).connect(hlavni); zp.connect(dozvuk);
    // Dozvuk sálu pro hudební ukázky: konvoluce s uměle vyrobenou odezvou (doznívající šum, 2,4 s).
    try {
      const n = Math.floor(ac.sampleRate * 2.4), imp = ac.createBuffer(2, n, ac.sampleRate);
      for (let k = 0; k < 2; k++) { const d = imp.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
      const konv = ac.createConvolver(); konv.buffer = imp;
      sal = ac.createGain(); sal.gain.value = 0.32;
      sal.connect(konv).connect(hlavni);
    } catch { sal = null; }
  }
  if (!pozastaveno && ac.state !== 'running' && ac.state !== 'closed') ac.resume().catch(() => {}); // i „interrupted“ na iOS po přepnutí aplikace
  return ac;
}
// iPhone hraje Web Audio jako „okolní zvuk“, takže ho tichý režim (přepínač na boku) úplně ztlumí.
// Pomůže říct, že jde o přehrávání: audioSession.type (Safari 16.4+) a tiché smyčkové <audio>, které přepne zvukovou relaci.
let tichyPrehravac = null;
function tichaWav() {
  const n = 800, b = new ArrayBuffer(44 + n), v = new DataView(b), t = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  t(0, 'RIFF'); v.setUint32(4, 36 + n, true); t(8, 'WAVE'); t(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); t(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
function relacePrehravani() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* nic */ }
  if (!/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) || !('ontouchend' in document)) return;
  try {
    if (!tichyPrehravac) { tichyPrehravac = new Audio(tichaWav()); tichyPrehravac.loop = true; tichyPrehravac.setAttribute('playsinline', ''); tichyPrehravac.volume = 0.01; }
    if (tichyPrehravac.paused) tichyPrehravac.play().catch(() => {});
  } catch { /* nic */ }
}
// Zavolat při prvním doteku (iOS a Quest pustí zvuk až po gestu).
export function odemkni() {
  relacePrehravani();
  const a = kontext(); if (!a) return;
  const b = a.createBuffer(1, 1, 22050), s = a.createBufferSource();
  s.buffer = b; s.connect(a.destination); s.start(0);
}

const ALIKVOTY = [1, 0.55, 0.32, 0.2, 0.12, 0.08, 0.05];
export function hrajTon(m, kdy = 0, delka = 1.6, sila = 0.8, cil = null) {
  const a = kontext(); if (!a || ztlumeno) return;
  const t0 = a.currentTime + kdy + 0.01;
  const f = frekvence(m);
  const vys = Math.min(1, Math.max(0, (m - 48) / 48));
  const doznivani = 2.2 - vys * 1.4; // vysoké tóny doznívají rychleji
  const out = a.createGain();
  const filtr = a.createBiquadFilter(); filtr.type = 'lowpass';
  filtr.frequency.setValueAtTime(Math.min(16000, f * 9), t0);
  filtr.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2.2), t0 + 0.6);
  out.gain.setValueAtTime(0.0001, t0);
  out.gain.exponentialRampToValueAtTime(0.32 * sila, t0 + 0.006);
  out.gain.exponentialRampToValueAtTime(0.14 * sila, t0 + 0.25);
  out.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.min(delka, doznivani) + 0.35);
  filtr.connect(out); if (cil) out.connect(cil); else { out.connect(hlavni); out.connect(dozvuk); }
  const konec = t0 + Math.min(delka, doznivani) + 0.45;
  ALIKVOTY.forEach((amp, i) => {
    const n = i + 1, fn = f * n * Math.sqrt(1 + 0.0004 * n * n);
    if (fn > 18000) return;
    const o = a.createOscillator(), g = a.createGain();
    o.frequency.value = fn; o.detune.value = (i % 2 ? 2 : -2);
    g.gain.setValueAtTime(amp * (1 - vys * 0.5 * (i > 2)), t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + doznivani / (1 + i * 0.6) + 0.1);
    o.connect(g).connect(filtr); o.start(t0); o.stop(konec);
  });
  // úder kladívka: krátký šum přes pásmový filtr
  const delkaSumu = 0.03, buf = a.createBuffer(1, Math.ceil(a.sampleRate * delkaSumu), a.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const sum = a.createBufferSource(); sum.buffer = buf;
  const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(6000, f * 4); bp.Q.value = 1.2;
  const gs = a.createGain(); gs.gain.value = 0.05 * sila;
  sum.connect(bp).connect(gs).connect(cil || hlavni); sum.start(t0);
}

// Přehrávání sledu tónů / akordů. Každá položka: číslo (MIDI) nebo pole (akord). Vrací délku v sekundách.
let plan = [];
export function zastav() { plan.forEach(clearTimeout); plan = []; zastavStopy(); }
export function hrajSled(sled, { tempo = 0.42, delka = 1.0, priTonu } = {}) {
  zastav();
  let t = 0;
  sled.forEach((polozka, i) => {
    const tony = Array.isArray(polozka) ? polozka : [polozka];
    const posledni = i === sled.length - 1;
    tony.forEach((m) => hrajTon(m, t, posledni ? 1.8 : delka, tony.length > 1 ? 0.6 : 0.8));
    if (priTonu) plan.push(setTimeout(() => priTonu(tony, i), t * 1000));
    t += Array.isArray(polozka) ? tempo * 2.2 : tempo;
  });
  if (priTonu) plan.push(setTimeout(() => priTonu([], -1), (t + 0.3) * 1000));
  return t;
}

// Melodie s rytmem: [{ m: MIDI nebo pole, d: délka v dobách }], tempo = dob za minutu. Vrací délku v s.
export function hrajMelodii(noty, { tempo = 80, priTonu, odpocet = 0 } = {}) {
  zastav();
  const doba = 60 / tempo;
  let t = 0;
  for (let i = 0; i < odpocet; i++) { klik(t, i === 0); t += doba; }
  noty.forEach((n, i) => {
    if (n.m != null) (Array.isArray(n.m) ? n.m : [n.m]).forEach((m) => hrajTon(m, t, Math.max(0.35, n.d * doba * 0.95), Array.isArray(n.m) ? 0.55 : 0.8));
    if (priTonu) plan.push(setTimeout(() => priTonu(i), t * 1000));
    t += n.d * doba;
  });
  if (priTonu) plan.push(setTimeout(() => priTonu(-1), t * 1000 + 200));
  return t;
}
// Metronom: cvaknutí (silnější na první době).
export function klik(kdy = 0, silny = false) { pip(silny ? 1760 : 1180, kdy, 0.05, 'square', silny ? 0.06 : 0.035); }
// Tlesknutí: krátký šum přes pásmový filtr.
export function tlesk(kdy = 0, sila = 1) {
  const a = kontext(); if (!a || ztlumeno) return;
  const t0 = a.currentTime + kdy + 0.01, n = Math.ceil(a.sampleRate * 0.09), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  const s = a.createBufferSource(); s.buffer = buf;
  const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.9;
  const g = a.createGain(); g.gain.value = 0.5 * sila;
  s.connect(bp).connect(g).connect(hlavni); s.start(t0);
}
// Rytmus tleskáním: délky v dobách (záporné = pomlka). Vrací { delka, nasazeni: [časy úderů v s] }.
export function hrajRytmus(delky, { tempo = 80, odpocet = 4, metronom = false } = {}) {
  zastav();
  const doba = 60 / tempo; let t = 0; const nasazeni = [];
  for (let i = 0; i < odpocet; i++) { klik(t, i === 0); t += doba; }
  const start = t, celkem = delky.reduce((a, d) => a + Math.abs(d), 0);
  if (metronom) for (let b = 0; b < Math.ceil(celkem - 1e-6); b++) klik(start + b * doba, false);
  for (const d of delky) { if (d > 0) { tlesk(t); nasazeni.push(t - start); } t += Math.abs(d) * doba; }
  return { delka: t, nasazeni, start };
}
// Jen metronom (odpočet před tím, než dítě zatleská z listu).
export function odpocitej(n, tempo = 80, takty = 0) {
  zastav();
  const doba = 60 / tempo;
  for (let i = 0; i < n + takty; i++) klik(i * doba, i % n === 0);
  return n * doba;
}

// Krátké znělky
function pip(f, kdy, delka, typ = 'triangle', hl = 0.08) {
  const a = kontext(); if (!a || ztlumeno) return;
  const t0 = a.currentTime + kdy, o = a.createOscillator(), g = a.createGain();
  o.type = typ; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(hl, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + delka);
  o.connect(g).connect(hlavni); o.start(t0); o.stop(t0 + delka + 0.05);
}
export const znelka = {
  dobre: () => { pip(880, 0, 0.12); pip(1320, 0.07, 0.18); },
  spatne: () => { pip(200, 0, 0.25, 'sawtooth', 0.05); },
  hotovo: () => [72, 76, 79, 84].forEach((m, i) => hrajTon(m, i * 0.12, 1.2, 0.6)),
};

// ---------------------------------------------------------------------------------------------
// Malý orchestr pro hudební ukázky. Každá ukázka hraje do vlastní „stopy“ (gain), kterou jde kdykoli ztlumit a odpojit,
// i když už jsou tóny naplánované dopředu. Nástroje: klavir, smycce, dech (hoboj), fletna, klarinet, varhany, cembalo, trubka, basa.
const stopy = new Set();
export function zastavStopy() { [...stopy].forEach((s) => s.zastav()); }
// Pozastavení všeho zvuku (podržení story): zastaví čas audio kontextu, pokracuj() ho pustí dál.
let pozastaveno = false;
export function pozastav() { pozastaveno = true; if (ac && ac.state === 'running') ac.suspend(); }
export function pokracuj() { pozastaveno = false; if (ac && ac.state !== 'running') ac.resume().catch(() => {}); }
export function novaStopa(priZastaveni, { dozvuk: sDozvukem = true } = {}) {
  const a = kontext(); if (!a) return null;
  const vstup = a.createGain(); vstup.gain.value = 1;
  vstup.connect(hlavni); if (sal && sDozvukem) vstup.connect(sal);
  let konec = false;
  const stopa = {
    vstup, a,
    zastav(rychle = 0.15) {
      if (konec) return; konec = true; stopy.delete(stopa); priZastaveni?.();
      const t = a.currentTime; vstup.gain.cancelScheduledValues(t); vstup.gain.setValueAtTime(vstup.gain.value, t);
      vstup.gain.linearRampToValueAtTime(0, t + rychle);
      setTimeout(() => { try { vstup.disconnect(); } catch { /* nic */ } }, rychle * 1000 + 300);
    },
  };
  stopy.add(stopa);
  return stopa;
}
const NASTROJE = {
  smycce: { vlny: [['sawtooth', -7, 0.5], ['sawtooth', 7, 0.5], ['triangle', 0, 0.4]], filtr: 2400, nabeh: 0.12, uvolneni: 0.35, vibrato: 5, hl: 0.11 },
  dech: { vlny: [['sawtooth', 0, 0.45], ['square', 3, 0.18]], filtr: 1700, q: 2.5, pasmo: true, nabeh: 0.05, uvolneni: 0.12, vibrato: 4, hl: 0.12 },
  fletna: { vlny: [['sine', 0, 1], ['triangle', 0, 0.25]], filtr: 3500, nabeh: 0.06, uvolneni: 0.12, vibrato: 4, hl: 0.17, dech: 0.025 },
  klarinet: { vlny: [['square', 0, 0.5], ['sine', 0, 0.5]], filtr: 1500, nabeh: 0.04, uvolneni: 0.1, vibrato: 0, hl: 0.11 },
  varhany: { vlny: [['sine', 0, 1], ['sine', 1200, 0.5], ['sine', 1902, 0.3], ['sine', 2400, 0.25], ['sine', 3600, 0.12]], filtr: 6000, nabeh: 0.02, uvolneni: 0.18, vibrato: 0, hl: 0.09 },
  cembalo: { vlny: [['sawtooth', 0, 0.6], ['square', 1200, 0.15]], filtr: 5000, nabeh: 0.003, uvolneni: 0.15, vibrato: 0, hl: 0.12, drnk: 0.9 },
  trubka: { vlny: [['sawtooth', 0, 0.8], ['sawtooth', 4, 0.3]], filtr: 900, otevri: 3200, nabeh: 0.04, uvolneni: 0.1, vibrato: 3, hl: 0.11 },
  basa: { vlny: [['triangle', 0, 1], ['sine', -1200, 0.5]], filtr: 700, nabeh: 0.01, uvolneni: 0.2, vibrato: 0, hl: 0.22, drnk: 1.4 },
};
export const SEZNAM_NASTROJU = ['klavir', ...Object.keys(NASTROJE)];
export function hrajNotu(nastroj, m, kdy, delka, sila = 0.8, cil = null) {
  if (nastroj === 'klavir' || !NASTROJE[nastroj]) return hrajTon(m, kdy, delka, sila, cil);
  const a = kontext(); if (!a || ztlumeno) return;
  const N = NASTROJE[nastroj], t0 = a.currentTime + kdy + 0.01, f = frekvence(m);
  const kon = t0 + (N.drnk ? Math.min(delka, N.drnk) : delka), t1 = kon + N.uvolneni;
  const out = a.createGain(), fl = a.createBiquadFilter();
  fl.type = N.pasmo ? 'bandpass' : 'lowpass'; fl.Q.value = N.q || 0.8;
  if (N.otevri) { fl.frequency.setValueAtTime(N.filtr, t0); fl.frequency.linearRampToValueAtTime(N.otevri, t0 + 0.12); fl.frequency.linearRampToValueAtTime(N.otevri * 0.7, kon); }
  else if (N.drnk) { fl.frequency.setValueAtTime(Math.min(16000, N.filtr * 2), t0); fl.frequency.exponentialRampToValueAtTime(Math.max(300, N.filtr / 3), kon + 0.1); }
  else fl.frequency.value = N.pasmo ? Math.max(600, Math.min(N.filtr, f * 3)) : N.filtr;
  const hl = N.hl * sila;
  out.gain.setValueAtTime(0.0001, t0);
  out.gain.exponentialRampToValueAtTime(hl, t0 + N.nabeh);
  if (N.drnk) out.gain.exponentialRampToValueAtTime(Math.max(0.0002, hl * 0.25), kon);
  else out.gain.setValueAtTime(hl * 0.85, Math.max(t0 + N.nabeh, kon - 0.02));
  out.gain.exponentialRampToValueAtTime(0.0001, t1);
  fl.connect(out).connect(cil || hlavni);
  let lfo = null;
  if (N.vibrato && delka > 0.35) {
    lfo = a.createOscillator(); const lg = a.createGain();
    lfo.frequency.value = 5.3; lg.gain.setValueAtTime(0, t0); lg.gain.linearRampToValueAtTime(N.vibrato, t0 + 0.35);
    lfo.connect(lg); lfo.start(t0); lfo.stop(t1 + 0.05); lfo._g = lg;
  }
  for (const [typ, cent, amp] of N.vlny) {
    const o = a.createOscillator(), g = a.createGain();
    o.type = typ; o.frequency.value = f; o.detune.value = cent; g.gain.value = amp;
    if (lfo) lfo._g.connect(o.detune);
    o.connect(g).connect(fl); o.start(t0); o.stop(t1 + 0.05);
  }
  if (N.dech) { // šum dechu na začátku tónu
    const n = Math.ceil(a.sampleRate * 0.12), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = f * 2; g.gain.value = N.dech * sila;
    s.connect(bp).connect(g).connect(cil || hlavni); s.start(t0);
  }
}

// Odemykání zvuku při každém doteku, dokud kontext opravdu nehraje (iOS chce touchend/click, ne pointerdown;
// po návratu z jiné aplikace bývá kontext znovu „interrupted“).
export function hlidejOdemceni() {
  const zkus = () => { if (!ac || ac.state !== 'running' || (tichyPrehravac && tichyPrehravac.paused)) odemkni(); };
  for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) document.addEventListener(ev, zkus, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) tichyPrehravac?.pause(); });
}

// Nahrávka (mp3) do stopy: načte se jednou, pak se přehrává z paměti. Vrací Promise<AudioBuffer|null>.
const nahravky = new Map();
export function nactiNahravku(url) {
  const a = kontext(); if (!a) return Promise.resolve(null);
  if (!nahravky.has(url)) {
    nahravky.set(url, fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
      .then((b) => new Promise((ok, chyba) => a.decodeAudioData(b, ok, chyba))).catch(() => { nahravky.delete(url); return null; }));
  }
  return nahravky.get(url);
}
export function hrajBuffer(buf, cil, kdy = 0.03) {
  const a = kontext(); if (!a || !buf || ztlumeno) return null;
  const s = a.createBufferSource(); s.buffer = buf; s.connect(cil); s.start(a.currentTime + kdy);
  return s;
}
