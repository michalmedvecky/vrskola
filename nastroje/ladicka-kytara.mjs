// Realističtější test ladičky: simulované drnknutí kytary (slabý základní tón, nehamonicita, doznívání,
// mikrofon telefonu jako horní propust ~150 Hz, šum místnosti). Porovná původní a nový postup.
import { yin, zmensi, hlasitost, centy, midiNaHz, nejblizsiStruna, Vyhlazovac, Detektor } from '../web/ladicka/vyska.js';

const SR = 48000, OKNO = 4096, POSUN = 800; // ~60 snímků za sekundu
const STRUNY = [40, 45, 50, 55, 59, 64];
let seed = 12345;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function drnknuti(f0, { delka = 4, zaklad = 0.35, B = 0.0001, hlasitost = 0.06, sum = 0.0008, propust = 150, poloha = 0.18 } = {}) {
  const n = Math.floor(SR * delka), x = new Float32Array(n);
  for (let k = 1; k <= 14; k++) {
    const fk = k * f0 * Math.sqrt(1 + B * k * k);
    if (fk > 5000) break;
    let a = Math.abs(Math.sin(Math.PI * k * poloha)) / k;
    if (k === 1) a *= zaklad;
    const tau = 2.2 / (1 + 0.35 * (k - 1)), faze = rnd() * 6.28;
    for (let i = 0; i < n; i++) x[i] += a * Math.exp(-i / SR / tau) * Math.sin(2 * Math.PI * fk * i / SR + faze);
  }
  // úder trsátka: krátký šumový záblesk
  for (let i = 0; i < SR * 0.02; i++) x[i] += (rnd() - 0.5) * 0.6 * (1 - i / (SR * 0.02));
  // horní propust 2. řádu (mikrofon telefonu)
  const w = Math.tan(Math.PI * propust / SR), q = Math.SQRT1_2, k1 = 1 / (1 + w / q + w * w);
  const b0 = k1, b1 = -2 * k1, b2 = k1, a1 = 2 * (w * w - 1) * k1, a2 = (1 - w / q + w * w) * k1;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, max = 0;
  for (let i = 0; i < n; i++) { const y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y; }
  const zac = hlasitostOkna(x, 0, 4800);
  const obalka = [];
  for (let i = 0; i < n; i++) x[i] = x[i] / zac * hlasitost;
  for (let i = 0; i < n; i++) x[i] += (rnd() - 0.5) * sum * 3.46;
  return x;
}
function hlasitostOkna(x, od, n) { let s = 0; for (let i = od; i < od + n; i++) s += x[i] * x[i]; return Math.sqrt(s / n); }

function stary() {
  const v = new Vyhlazovac(5); let posl = -1e9, hz = null, struna = 0, kand = null;
  return (buf, ted) => {
    let h = null;
    if (hlasitost(buf) >= 0.006) { const r = yin(buf, SR / 2, { minHz: 55, maxHz: 1100 }); if (r && r.jistota > 0.8) h = r.hz; }
    if (h == null) { if (ted - posl > 350) { hz = null; v.vymaz(); } }
    else {
      hz = v.vloz(h); posl = ted;
      const { index } = nejblizsiStruna(hz, STRUNY);
      if (index !== struna) { if (kand && kand.index === index) kand.n++; else kand = { index, n: 1 }; if (kand.n >= 4) { struna = index; kand = null; } } else kand = null;
    }
    return hz == null ? null : { hz, struna, centy: centy(hz, midiNaHz(STRUNY[struna])) };
  };
}
function novy() { const d = new Detektor(SR / 2); return (buf, ted) => d.krok(buf, ted, { struny: STRUNY }); }

function vyhodnot(tvorba, x, strunaIdx, odch, sum) {
  const f = tvorba(), mal = new Float32Array(OKNO / 2);
  let znel = 0, ukazano = 0, spravnaStruna = 0, presne = 0;
  // ticho před drnknutím (kvůli odhadu šumu)
  const ticho = new Float32Array(SR).map(() => (rnd() - 0.5) * sum * 3.46);
  const vse = new Float32Array(ticho.length + x.length); vse.set(ticho); vse.set(x, ticho.length);
  for (let p = OKNO; p < vse.length; p += POSUN) {
    const okno = vse.subarray(p - OKNO, p);
    const r = f(zmensi(okno, mal), p / SR * 1000);
    if (p < ticho.length + OKNO) continue;
    if (hlasitostOkna(vse, p - 2048, 2048) < sum * 2.5) continue; // struna už prakticky nezní
    znel++;
    if (!r) continue;
    ukazano++;
    if (r.struna === strunaIdx) { spravnaStruna++; if (Math.abs(r.centy - odch) <= 4) presne++; }
  }
  return { znel, ukazano: ukazano / znel, struna: spravnaStruna / znel, presne: presne / znel };
}

const vysl = { stary: [], novy: [] };
const pct = (a) => (100 * a.reduce((s, v) => s + v, 0) / a.length).toFixed(0) + ' %';
for (const [i, m] of STRUNY.entries()) {
  const radek = { stary: [], novy: [] };
  for (const odch of [-30, -8, 0, 12, 35]) for (const [hl, zaklad, sum, propust] of [[0.06, 0.35, 0.0008, 150], [0.02, 0.2, 0.0008, 150], [0.1, 0.6, 0.0008, 120], [0.04, 0.08, 0.0008, 220], [0.05, 0.3, 0.003, 150]]) {
    const x = drnknuti(midiNaHz(m) * Math.pow(2, odch / 1200), { hlasitost: hl, zaklad, sum, propust, B: i < 3 ? 0.00015 : 0.00005 });
    for (const [jm, t] of [['stary', stary], ['novy', novy]]) { const r = vyhodnot(t, x, i, odch, sum); radek[jm].push(r); vysl[jm].push(r); }
  }
  const s = (jm, k) => pct(radek[jm].map((r) => r[k]));
  console.log(`struna ${6 - i} (midi ${m}): ukázáno ${s('stary', 'ukazano')} → ${s('novy', 'ukazano')}, správná struna ${s('stary', 'struna')} → ${s('novy', 'struna')}, přesně ±4 c ${s('stary', 'presne')} → ${s('novy', 'presne')}`);
}
const c = (jm, k) => pct(vysl[jm].map((r) => r[k]));
console.log(`CELKEM: ukázáno ${c('stary', 'ukazano')} → ${c('novy', 'ukazano')}, správná struna ${c('stary', 'struna')} → ${c('novy', 'struna')}, přesně ${c('stary', 'presne')} → ${c('novy', 'presne')}`);
const ok = vysl.novy.every((r) => r.struna > 0.9 && r.ukazano > 0.95);
if (!ok) vysl.novy.forEach((r, k) => (r.struna <= 0.9 || r.ukazano <= 0.95) && console.log('slabé:', k, JSON.stringify(r)));
process.exit(ok ? 0 : 1);
