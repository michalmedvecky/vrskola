// Zpěv do mikrofonu: odhad výšky hlasu autokorelací (stačí na držený tón, 70–1000 Hz).
// Mikrofon jde jen na HTTPS a po svolení v prohlížeči. Nic se nikam neposílá ani neukládá.
let proud = null, ac = null, analyza = null, buf = null;

export const podporovano = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

export async function zapni() {
  if (analyza) return true;
  proud = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } });
  ac = new (window.AudioContext || window.webkitAudioContext)();
  const zdroj = ac.createMediaStreamSource(proud);
  analyza = ac.createAnalyser();
  analyza.fftSize = 2048;
  buf = new Float32Array(analyza.fftSize);
  zdroj.connect(analyza);
  return true;
}
export function vypni() {
  if (proud) proud.getTracks().forEach((t) => t.stop());
  if (ac) ac.close();
  proud = ac = analyza = buf = null;
}

// Vrací { hz, hlasitost } nebo null, když je ticho / šum.
export function zmer() {
  if (!analyza) return null;
  analyza.getFloatTimeDomainData(buf);
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.012) return null;
  const sr = ac.sampleRate, minLag = Math.floor(sr / 1000), maxLag = Math.floor(sr / 70);
  const n = buf.length - maxLag;
  let nejlepsi = -1, nejKor = 0;
  const kor = new Float32Array(maxLag + 1);
  for (let lag = minLag; lag <= maxLag; lag++) {
    let s = 0, e1 = 0, e2 = 0;
    for (let i = 0; i < n; i++) { s += buf[i] * buf[i + lag]; e1 += buf[i] * buf[i]; e2 += buf[i + lag] * buf[i + lag]; }
    kor[lag] = s / Math.sqrt(e1 * e2 + 1e-9);
  }
  // první výrazné maximum (ne nejvyšší – to bývá oktávu níž)
  const max = Math.max(...kor.slice(minLag));
  for (let lag = minLag + 1; lag < maxLag; lag++) {
    if (kor[lag] > 0.9 * max && kor[lag] >= kor[lag - 1] && kor[lag] >= kor[lag + 1]) { nejlepsi = lag; nejKor = kor[lag]; break; }
  }
  if (nejlepsi < 0 || nejKor < 0.75) return null;
  // parabolické zpřesnění
  const a = kor[nejlepsi - 1], b = kor[nejlepsi], c = kor[nejlepsi + 1];
  const posun = (a - c) / (2 * (a - 2 * b + c) || 1);
  return { hz: sr / (nejlepsi + posun), hlasitost: rms };
}
