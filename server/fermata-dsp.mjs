// Measurable properties of one 16 kHz mono take: loudness, pauses, syllable rate, melody, brightness, tone stability.
// Pure JavaScript, runs in memory, keeps nothing.
const rate = 16000, hop = 160, win = 512;

const pct = (arr, p) => {
  if (!arr.length) return NaN;
  const s = Float64Array.from(arr).sort();
  return s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))];
};
const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const std = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))); };

function goertzel(x, start, n, f) {
  const w = 2 * Math.PI * f / rate, c = 2 * Math.cos(w);
  let s1 = 0, s2 = 0;
  for (let i = 0; i < n; i++) { const s = x[start + i] + c * s1 - s2; s2 = s1; s1 = s; }
  return s1 * s1 + s2 * s2 - c * s1 * s2;
}

export function analyze(pcm) {
  const n = Math.floor(pcm.length / 2), x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = pcm.readInt16LE(2 * i) / 32768;
  const frames = Math.max(0, Math.floor((n - win) / hop) + 1), seconds = n / rate;
  const db = new Float32Array(frames), bright = new Float32Array(frames), f0 = new Float32Array(frames), pure = new Uint8Array(frames);
  // 8 kHz copy for pitch
  const y = new Float32Array(n >> 1);
  for (let i = 0; i < y.length; i++) y[i] = (x[2 * i] + x[2 * i + 1]) / 2;
  for (let f = 0; f < frames; f++) {
    const s = f * hop;
    let e = 0, d = 0;
    for (let i = s; i < s + win; i++) { e += x[i] * x[i]; const q = x[i] - (i ? x[i - 1] : 0); d += q * q; }
    db[f] = 10 * Math.log10(e / win + 1e-10);
    bright[f] = Math.sqrt(d / (e + 1e-12));
  }
  const peak = pct(Array.from(db), 0.95), floor = pct(Array.from(db), 0.1);
  const gate = Math.max(-50, peak - 28, Math.min(floor + 6, peak - 6));
  const active = Array.from(db, v => v > gate);
  for (let f = 0; f < frames; f++) {
    if (!active[f]) continue;
    // normalised autocorrelation on 8 kHz, 70-700 Hz
    const s = (f * hop) >> 1, m = 256;
    if (s + m + 115 > y.length) continue;
    let e0 = 0; for (let i = 0; i < m; i++) e0 += y[s + i] * y[s + i];
    const r = new Float32Array(116);
    let best = 0;
    for (let L = 10; L <= 115; L++) {
      let c = 0, e1 = 0;
      for (let i = 0; i < m; i++) { c += y[s + i] * y[s + i + L]; e1 += y[s + i + L] * y[s + i + L]; }
      r[L] = c / Math.sqrt(e0 * e1 + 1e-12);
      if (L >= 11 && L <= 114 && r[L] > best) best = r[L];
    }
    // shortest local maximum close to the best one (avoids octave-down errors)
    let lag = 0;
    for (let L = 11; L <= 114; L++) if (r[L] >= 0.9 * best && r[L] >= r[L - 1] && r[L] >= r[L + 1]) { lag = L; break; }
    if (lag) { const a = r[lag - 1], b = r[lag], c = r[lag + 1], den = a - 2 * b + c; if (den < 0) lag += 0.5 * (a - c) / den; }
    if (best > 0.75 && lag > 11 && lag < 114) {
      // refine: prefer the shortest lag that is nearly as good (avoid octave errors)
      f0[f] = 8000 / lag;
      const p1 = goertzel(x, f * hop, win, f0[f]), p2 = goertzel(x, f * hop, win, 2 * f0[f]), p3 = goertzel(x, f * hop, win, 3 * f0[f]);
      if (p2 + p3 < 0.004 * p1) pure[f] = 1;
    }
  }
  const act = active.filter(Boolean).length, voicedIdx = [];
  for (let f = 0; f < frames; f++) if (f0[f]) voicedIdx.push(f);
  const voicedShare = act ? voicedIdx.length / act : 0, pureShare = voicedIdx.length ? voicedIdx.reduce((a, f) => a + pure[f], 0) / voicedIdx.length : 0;
  const st = voicedIdx.map(f => 12 * Math.log2(f0[f] / 100));
  const stMed = pct(st, 0.5);
  // pauses between active stretches (>= 0.25 s), ignoring the edges
  const first = active.indexOf(true), last = active.lastIndexOf(true);
  const pauses = [], phrases = [];
  let runStart = -1, phraseStart = first;
  for (let f = first; f <= last && first >= 0; f++) {
    if (!active[f] && runStart < 0) runStart = f;
    if (active[f] && runStart >= 0) {
      if (f - runStart >= 25) { pauses.push({ at: runStart * hop / rate, len: (f - runStart) * hop / rate }); phrases.push([phraseStart, runStart]); phraseStart = f; }
      runStart = -1;
    }
  }
  if (first >= 0) phrases.push([phraseStart, last + 1]);
  // syllable nuclei: local maxima of a 50 ms smoothed loudness, >= 3 dB above the surrounding valley, >= 110 ms apart
  const sm = Float32Array.from(db, (_, f) => { let s = 0, c = 0; for (let k = f - 2; k <= f + 2; k++) if (k >= 0 && k < frames) { s += db[k]; c++; } return s / c; });
  const nuclei = [];
  for (let f = 2; f < frames - 2; f++) {
    if (!active[f] || sm[f] < sm[f - 1] || sm[f] < sm[f + 1]) continue;
    let lo1 = sm[f], lo2 = sm[f];
    for (let k = f; k >= Math.max(0, f - 15); k--) lo1 = Math.min(lo1, sm[k]);
    for (let k = f; k < Math.min(frames, f + 15); k++) lo2 = Math.min(lo2, sm[k]);
    if (sm[f] - Math.max(lo1, lo2) < 2) continue;
    if (nuclei.length && f - nuclei.at(-1) < 9) { if (sm[f] > sm[nuclei.at(-1)]) nuclei[nuclei.length - 1] = f; continue; }
    nuclei.push(f);
  }
  const phraseInfo = phrases.map(([a, b]) => {
    const v = [], d = [], br = [];
    let syl = 0;
    for (let f = a; f < b; f++) { if (active[f]) { d.push(db[f]); br.push(bright[f]); } if (f0[f]) v.push(12 * Math.log2(f0[f] / 100)); }
    for (const k of nuclei) if (k >= a && k < b) syl++;
    const len = (b - a) * hop / rate;
    return { from: a * hop / rate, to: b * hop / rate, len, syl, rate: syl / Math.max(len, 0.3), loud: mean(d), pitch: v.length > 5 ? pct(v, 0.5) : NaN,
      range: v.length > 5 ? pct(v, 0.9) - pct(v, 0.1) : 0, bright: mean(br) };
  });
  // sustained tones (voiced runs >= 0.3 s): stability after removing slow drift, onset deviation
  const notes = [];
  for (let i = 0; i < voicedIdx.length;) {
    let j = i;
    while (j + 1 < voicedIdx.length && voicedIdx[j + 1] - voicedIdx[j] <= 2 && Math.abs(st[j + 1] - st[j]) < 0.8) j++;
    if (voicedIdx[j] - voicedIdx[i] >= 30) {
      const seg = st.slice(i, j + 1), body = seg.slice(Math.min(10, seg.length >> 2)), centre = pct(body, 0.5);
      notes.push({ at: voicedIdx[i] * hop / rate, len: (voicedIdx[j] - voicedIdx[i]) * hop / rate, wobble: std(body.map(v => v - centre)), onset: Math.abs(mean(seg.slice(0, 8)) - centre), centre });
    }
    i = j + 1;
  }
  const speaking = phraseInfo.reduce((a, p) => a + p.len, 0);
  return {
    seconds, activeShare: frames ? act / frames : 0, voicedShare, pureShare,
    level: peak, pitchSpread: st.length > 10 ? pct(st, 0.9) - pct(st, 0.1) : 0, pitchStd: st.length > 10 ? std(st) : 0,
    loudSpread: phraseInfo.length > 1 ? Math.max(...phraseInfo.map(p => p.loud)) - Math.min(...phraseInfo.map(p => p.loud)) : 0,
    sylRate: nuclei.length / Math.max(speaking, 0.5), pauses, phrases: phraseInfo, notes,
    noteShare: notes.reduce((a, p) => a + p.len, 0) / Math.max(speaking, 0.5),
    bright: mean(Array.from(bright).filter((_, f) => active[f])), stMed
  };
}
