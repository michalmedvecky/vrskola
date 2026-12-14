// Test poznávání akordů. Bez argumentu: syntetické drnknutí (harmonické, doznívání, mikrofon telefonu jako horní propust).
// S argumentem = složka se skutečnými tóny akustické kytary jako f32le 48 kHz mono (E2.f32, Fs2.f32 …), např.
// z github.com/nbrosowsky/tonejs-instruments samples/guitar-acoustic (ffmpeg -i E2.mp3 -ac 1 -ar 48000 -f f32le E2.f32).
// Vzorky se necommitují.
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { Poznavac, Sledovac, prectiAkord, nazevAkordu, stejny, prectiPisen } from '../web/akordy/jadro.js';

const SR = 48000, SR2 = 24000, OKNO = 8192, KROK = SR / 20; // 20 rozborů za sekundu
// --wav x.wav: místo testu jen uloží „Skákal pes“ (G C G D …) jako WAV pro Playwright (--use-file-for-fake-audio-capture).
const argWav = process.argv.indexOf('--wav');
const wav = argWav > 0 ? process.argv.splice(argWav, 2)[1] : null;
const slozka = process.argv[2];
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const JMENA = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B'];
const midiJmeno = (m) => JMENA[m % 12] + (Math.floor(m / 12) - 1);
const n = (s) => { const m = /^([A-G]s?)(\d)$/.exec(s); return JMENA.indexOf(m[1]) + 12 * (+m[2] + 1); };

// Hmaty (tóny od nejhlubší struny)
const HMATY = {
  C: 'C3 E3 G3 C4 E4', G: 'G2 B2 D3 G3 B3 G4', D: 'D3 A3 D4 Fs4', Ami: 'A2 E3 A3 C4 E4', Emi: 'E2 B2 E3 G3 B3 E4',
  E: 'E2 B2 E3 Gs3 B3 E4', A: 'A2 E3 A3 Cs4 E4', Dmi: 'D3 A3 D4 F4', F: 'F2 C3 F3 A3 C4 F4', G7: 'G2 B2 D3 G3 B3 F4',
  D7: 'D3 A3 C4 Fs4', A7: 'A2 E3 G3 Cs4 E4', E7: 'E2 B2 D3 Gs3 B3 E4', C7: 'C3 E3 As3 C4 E4', Hmi: 'B2 Fs3 B3 D4 Fs4',
  Ami7: 'A2 E3 G3 C4 E4', Cmaj7: 'C3 E3 G3 B3 E4', Dsus4: 'D3 A3 D4 G4', Asus2: 'A2 E3 A3 B3 E4', H7: 'B2 Ds3 A3 B3 Fs4',
  'F#mi': 'Fs2 Cs3 Fs3 A3 Cs4 Fs4', H: 'B2 Fs3 B3 Ds4 Fs4', B: 'As2 F3 As3 D4 F4', Gmi: 'G2 D3 G3 As3 D4 G4', Emi7: 'E2 B2 D3 G3 B3 E4',
};

const cache = {};
function ton(midi, delka) {
  const out = new Float32Array(Math.floor(SR * delka));
  if (slozka) {
    let jm = midiJmeno(midi), f = `${slozka}/${jm}.f32`;
    if (!cache[jm]) {
      if (!existsSync(f)) throw new Error('chybí ' + f);
      const b = readFileSync(f); cache[jm] = new Float32Array(b.buffer, b.byteOffset, b.length / 4);
    }
    const src = cache[jm];
    let zac = 0; while (zac < src.length && Math.abs(src[zac]) < 0.01) zac++;
    for (let i = 0; i < out.length && zac + i < src.length; i++) out[i] = src[zac + i];
    return out;
  }
  const f0 = 440 * Math.pow(2, (midi - 69) / 12), B = 0.00012, poloha = 0.15 + rnd() * 0.1;
  for (let k = 1; k <= 14; k++) {
    const fk = k * f0 * Math.sqrt(1 + B * k * k); if (fk > 6000) break;
    let a = Math.abs(Math.sin(Math.PI * k * poloha)) / k; if (k === 1) a *= 0.5;
    const tau = 2.0 / (1 + 0.35 * (k - 1)), faze = rnd() * 6.28, w = 2 * Math.PI * fk / SR;
    for (let i = 0; i < out.length; i++) out[i] += a * Math.exp(-i / SR / tau) * Math.sin(w * i + faze);
  }
  return out;
}

// Úder: struny po sobě s odstupem 8–18 ms, hlasitost mírně náhodná
function uder(nazev, delka, dolu = true) {
  const tony = HMATY[nazev].split(' ').map(n);
  if (!dolu) tony.reverse();
  const x = new Float32Array(Math.floor(SR * delka));
  let t = 0;
  for (const m of tony) {
    const s = ton(m, delka), od = Math.floor(t * SR), g = 0.7 + rnd() * 0.5;
    for (let i = 0; i + od < x.length; i++) x[i + od] += s[i] * g;
    t += 0.008 + rnd() * 0.01;
  }
  return x;
}

// Mikrofon telefonu: horní propust ~150 Hz + šum místnosti
function mikrofon(x, propust = 150, sum = 0.002) {
  const w = Math.tan(Math.PI * propust / SR), q = Math.SQRT1_2, k1 = 1 / (1 + w / q + w * w);
  const b0 = k1, b1 = -2 * k1, b2 = k1, a1 = 2 * (w * w - 1) * k1, a2 = (1 - w / q + w * w) * k1;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, max = 0;
  for (let i = 0; i < x.length; i++) { const y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y; max = Math.max(max, Math.abs(y)); }
  for (let i = 0; i < x.length; i++) x[i] = x[i] / max * 0.3 + (rnd() - 0.5) * sum * 3.46;
  return x;
}

function skladba(rada, takt) {
  const x = new Float32Array(Math.floor(SR * (takt * rada.length + 1)));
  rada.forEach((a, k) => {
    // v rámci taktu dva údery (dolů, nahoru) — jako při doprovodu
    for (const [posun, dolu, sila] of [[0, true, 1], [takt / 2, false, 0.6]]) {
      const u = uder(a, takt - posun + 0.6, dolu), od = Math.floor((k * takt + posun) * SR);
      // předchozí akord se při úderu utlumí (ruka přechází)
      const konec = Math.min(x.length, od + Math.floor(0.03 * SR));
      for (let i = od; i < x.length; i++) x[i] *= i < konec ? 1 - (i - od) / (konec - od) * 0.7 : 0.3;
      for (let i = 0; i < u.length && i + od < x.length; i++) x[i + od] += u[i] * sila;
    }
  });
  return x;
}

function zmensi(buf) { const o = new Float32Array(buf.length >> 1); for (let i = 0; i < o.length; i++) o[i] = (buf[2 * i] + buf[2 * i + 1]) * 0.5; return o; }

function prehraj(x, fn) {
  const OKNO48 = OKNO * 2;
  for (let p = OKNO48; p <= x.length; p += KROK) fn(zmensi(x.subarray(p - OKNO48, p)), (p / SR) * 1000);
}

function testVolne(rada, takt, popis, propust = 150) {
  const x = mikrofon(skladba(rada, takt), propust);
  const p = new Poznavac(SR2, OKNO);
  let dobre = 0, celkem = 0, zpozdeni = [];
  const chyby = {};
  prehraj(x, (o, ted) => {
    const r = p.krok(o, ted);
    const k = Math.floor(ted / 1000 / takt); if (k >= rada.length) return;
    const vTaktu = ted / 1000 - k * takt, ocek = prectiAkord(rada[k]);
    if (vTaktu > 0.5) { celkem++; if (stejny(r.akord, ocek)) dobre++; else { const kl = rada[k] + '→' + (r.akord ? nazevAkordu(r.akord) : '—'); chyby[kl] = (chyby[kl] || 0) + 1; } }
    if (stejny(r.akord, ocek) && zpozdeni[k] == null) zpozdeni[k] = vTaktu;
  });
  const zp = zpozdeni.filter((z) => z != null), prum = zp.reduce((a, b) => a + b, 0) / (zp.length || 1);
  console.log(`${popis.padEnd(36)} ${(100 * dobre / celkem).toFixed(0).padStart(3)} %  zpoždění ${(prum * 1000).toFixed(0)} ms  ${Object.entries(chyby).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + '×' + v).join(' ')}`);
  return dobre / celkem;
}

function testSledovani(rada, takt, popis) {
  const x = mikrofon(skladba(rada, takt));
  const p = new Poznavac(SR2, OKNO), s = new Sledovac(rada.map((a) => prectiAkord(a)));
  let dobre = 0, celkem = 0, zpozdeni = [];
  prehraj(x, (o, ted) => {
    const r = p.krok(o, ted);
    if (r.zni) s.krok(p.hladka, p.hladkeBasy, ted, r.uder);
    const k = Math.floor(ted / 1000 / takt); if (k >= rada.length) return;
    const vTaktu = ted / 1000 - k * takt;
    const ocek = s.skupiny.find((g) => g.od <= k && k <= g.do).od; // opakovaný akord = jedna skupina
    if (s.i === ocek && zpozdeni[k] == null) zpozdeni[k] = vTaktu;
    if (vTaktu > 0.4) { celkem++; if (s.i === ocek) dobre++; }
  });
  const zp = zpozdeni.filter((z) => z != null), prum = zp.reduce((a, b) => a + b, 0) / (zp.length || 1);
  console.log(`${popis.padEnd(36)} ${(100 * dobre / celkem).toFixed(0).padStart(3)} %  zpoždění ${(prum * 1000).toFixed(0)} ms  konec na ${s.g + 1}/${s.skupiny.length}`);
  return dobre / celkem;
}

if (wav) {
  // AKORDY="E E A H E" a TAKT=2 přepíšou výchozí sled
  const rada = process.env.AKORDY ? process.env.AKORDY.split(/\s+/) : ['G', 'C', 'G', 'D', 'G', 'C', 'G', 'D', 'G', 'G', 'C', 'G', 'D', 'G', 'C', 'G', 'D', 'G'];
  const x = mikrofon(skladba(rada, +(process.env.TAKT || 2)));
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2);
  writeFileSync(wav, b); console.log('uloženo', wav, (x.length / SR).toFixed(1), 's');
  process.exit(0);
}
console.log(slozka ? `Skutečné tóny kytary ze složky ${slozka}` : 'Syntetické drnknutí');
// převod názvů
console.assert(stejny(prectiAkord('Ami'), { zaklad: 9, druh: 'moll' }));
console.assert(stejny(prectiAkord('Hmi7'), { zaklad: 11, druh: 'mi7' }));
console.assert(stejny(prectiAkord('B'), { zaklad: 10, druh: 'dur' }));
console.assert(stejny(prectiAkord('B', 'int'), { zaklad: 11, druh: 'dur' }));
console.assert(stejny(prectiAkord('F#m'), { zaklad: 6, druh: 'moll' }));
console.assert(stejny(prectiAkord('G/H'), { zaklad: 7, druh: 'dur' }));
console.assert(prectiPisen('[G]Skákal [D]pes\n{c: refrén}\n[Ami]la').akordy.length === 3);

const vysl = [];
vysl.push(testVolne(['G', 'C', 'D', 'G', 'Emi', 'C', 'D', 'G'], 2, 'G C D Emi (2 s na akord)'));
vysl.push(testVolne(['Ami', 'F', 'C', 'G', 'Ami', 'Dmi', 'E', 'Ami'], 2, 'Ami F C G Dmi E'));
vysl.push(testVolne(['A', 'D', 'E', 'A', 'F#mi', 'Hmi', 'E7', 'A'], 2, 'A D E F#mi Hmi E7'));
vysl.push(testVolne(['C', 'Ami', 'F', 'G7', 'C', 'C7', 'F', 'G'], 1.5, 'C Ami F G7 C7 (1,5 s)'));
vysl.push(testVolne(['D', 'Dsus4', 'D', 'Asus2', 'Cmaj7', 'Ami7', 'Emi7', 'H7'], 2, 'sus, maj7, mi7'));
vysl.push(testVolne(['G', 'D', 'Emi', 'C'], 1, 'G D Emi C rychle (1 s)'));
vysl.push(testVolne(['G', 'C', 'D', 'G'], 2, 'bez propusti (dobrý mikrofon)', 40));
console.log('— sledování písničky —');
vysl.push(testSledovani(['G', 'C', 'G', 'D', 'G', 'C', 'G', 'D', 'G'], 2, 'Skákal pes G C D'));
vysl.push(testSledovani(['Ami', 'F', 'C', 'G', 'Ami', 'F', 'C', 'G'], 1, 'Ami F C G rychle (1 s)'));
vysl.push(testSledovani(['C', 'C', 'Ami', 'Ami', 'F', 'G', 'C'], 1.5, 'opakované akordy'));
const prumer = vysl.reduce((a, b) => a + b, 0) / vysl.length;
console.log(`Průměr ${(prumer * 100).toFixed(0)} %`);
if (prumer < 0.8) process.exitCode = 1;
