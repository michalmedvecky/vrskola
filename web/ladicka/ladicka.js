// Ladička na kytaru: mikrofon → YIN → nejbližší struna → odchylka v centech, kresba hlavice a pokyny Povol / Přitáhni.
import { yin, zmensi, hlasitost, centy, midiNaHz, jmenoNoty, nejblizsiStruna, Vyhlazovac } from './vyska.js';

// Struny od nejhlubší (6.) po nejvyšší (1.), MIDI čísla.
const LADENI = [
  { id: 'standard', nazev: 'Standard', struny: [40, 45, 50, 55, 59, 64] },
  { id: 'drop-d', nazev: 'Drop D', struny: [38, 45, 50, 55, 59, 64] },
  { id: 'pul-niz', nazev: 'O půltón níž', struny: [39, 44, 49, 54, 58, 63], becka: true },
  { id: 'ton-niz', nazev: 'O celý tón níž', struny: [38, 43, 48, 53, 57, 62] },
  { id: 'drop-c', nazev: 'Drop C', struny: [36, 43, 48, 53, 57, 62] },
  { id: 'dadgad', nazev: 'DADGAD', struny: [38, 45, 50, 55, 57, 62] },
  { id: 'open-g', nazev: 'Otevřené G', struny: [38, 43, 50, 55, 59, 62] },
  { id: 'open-d', nazev: 'Otevřené D', struny: [38, 45, 50, 54, 57, 62] },
  { id: 'open-e', nazev: 'Otevřené E', struny: [40, 47, 52, 56, 59, 64] },
];
const TOLERANCE = 5;       // centů = naladěno
const DRZET_MS = 700;      // jak dlouho držet v toleranci, než se struna odškrtne
const KLIC = 'ladicka-v1';

const $ = (id) => document.getElementById(id);
const ulozene = (() => { try { return JSON.parse(localStorage.getItem(KLIC)) || {}; } catch { return {}; } })();
const stav = {
  ladeni: LADENI.find((l) => l.id === ulozene.ladeni) || LADENI[0],
  a4: ulozene.a4 || 440,
  zapis: ulozene.zapis || 'H',
  auto: true,
  struna: 0,
  naladene: new Set(),
  centy: null,      // aktuální (vyhlazená) odchylka, null = ticho
  hz: null,
  historie: [],
  drzeni: null,
  posledniTon: 0,
  kandidat: null,
  ztlumitDo: 0,     // během referenčního tónu mikrofon neposloucháme
};
const uloz = () => localStorage.setItem(KLIC, JSON.stringify({ ladeni: stav.ladeni.id, a4: stav.a4, zapis: stav.zapis }));

// ---------- Kresba hlavice ----------
const SVG = 'http://www.w3.org/2000/svg';
const KOLIKY_Y = [290, 210, 130];        // levá strana zdola nahoru: 6., 5., 4. struna
const PRAVE_Y = [130, 210, 290];         // pravá strana shora dolů: 3., 2., 1. struna
const PRAZEC_X = [119, 131.5, 144, 156, 168.5, 181]; // pražec: 6. struna vlevo … 1. vpravo
const POLOHY = [                         // [x sloupku, y, strana] pro strunu 0..5 (6. → 1.)
  [104, 290, -1], [104, 210, -1], [104, 130, -1],
  [196, 130, 1], [196, 210, 1], [196, 290, 1],
];

function kresliHlavici() {
  const s = $('kresba');
  let zrnko = '';
  let semeno = 11;
  const nahoda = () => (semeno = (semeno * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) {
    const x = 78 + nahoda() * 144, w = 0.6 + nahoda() * 1.6;
    zrnko += `<path d="M${x} 20 C ${x + nahoda() * 12 - 6} 140, ${x + nahoda() * 12 - 6} 300, ${x + nahoda() * 8 - 4} 420" stroke="#2a1206" stroke-opacity="${0.12 + nahoda() * 0.18}" stroke-width="${w}" fill="none"/>`;
  }
  const obrys = 'M100 412 C 93 320, 80 210, 75 125 C 72 82, 86 60, 110 52 C 128 46, 140 36, 150 22 C 160 36, 172 46, 190 52 C 214 60, 228 82, 225 125 C 220 210, 207 320, 200 412 Z';
  let html = `
  <defs>
    <linearGradient id="drevo" x1="0" x2="1">
      <stop offset="0" stop-color="#5a2d12"/><stop offset=".45" stop-color="#8f4f22"/><stop offset=".6" stop-color="#9a5a2a"/><stop offset="1" stop-color="#5b2c10"/>
    </linearGradient>
    <linearGradient id="kov" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fbfcfd"/><stop offset=".45" stop-color="#b9c0c9"/><stop offset=".55" stop-color="#7d8692"/><stop offset="1" stop-color="#d7dce2"/>
    </linearGradient>
    <linearGradient id="kovAktivni" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff4dc"/><stop offset=".5" stop-color="#ffc25e"/><stop offset="1" stop-color="#d8902a"/>
    </linearGradient>
    <linearGradient id="kovOk" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e2fff0"/><stop offset=".5" stop-color="#5fe0a1"/><stop offset="1" stop-color="#25a86a"/>
    </linearGradient>
    <radialGradient id="sloupek"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#aab2bc"/><stop offset="1" stop-color="#5d6570"/></radialGradient>
    <clipPath id="orez"><path d="${obrys}"/></clipPath>
  </defs>
  <rect x="104" y="408" width="92" height="70" fill="#22160f"/>
  <rect x="104" y="440" width="92" height="3" fill="#b9b2a4"/>`;
  // kolíčky (mechanika vedle hlavice)
  POLOHY.forEach(([x, y, strana], i) => {
    const kx = x + strana * 62;
    html += `<g class="kolicek" id="kol${i}">
      <circle class="zarovka" cx="${kx}" cy="${y}" r="34" fill="#ffb547" fill-opacity=".18"/>
      <rect x="${Math.min(x, kx + strana * 12)}" y="${y - 4}" width="${Math.abs(kx + strana * 12 - x)}" height="8" fill="#9aa2ac"/>
      <rect x="${x + strana * 26 - 7}" y="${y - 10}" width="14" height="20" rx="3" fill="#c9ced5"/>
      <ellipse class="hlavicka" cx="${kx}" cy="${y}" rx="17" ry="24" fill="url(#kov)" stroke="#3d434b" stroke-width="1.2"/>
      <ellipse cx="${kx - strana * 4}" cy="${y - 9}" rx="5" ry="8" fill="#fff" fill-opacity=".55"/>
    </g>`;
  });
  html += `<path d="${obrys}" fill="url(#drevo)"/>
  <g clip-path="url(#orez)">${zrnko}</g>
  <path d="${obrys}" fill="none" stroke="#efe2c4" stroke-width="5"/>
  <path d="${obrys}" fill="none" stroke="#2a160a" stroke-width="1.2" transform="translate(0,0)"/>
  <path d="M140 400 L 141 352 Q 150 338, 159 352 L 160 400 Z" fill="#1a0f08" stroke="#3a2618" stroke-width="1"/>
  <circle cx="150" cy="356" r="2" fill="#bfc6ce"/>
  <rect x="98" y="404" width="104" height="9" rx="2" fill="#efe9dc"/>`;
  // struny
  POLOHY.forEach(([x, y], i) => {
    const sila = [2.6, 2.2, 1.8, 1.4, 1.1, 0.9][i];
    html += `<line x1="${x}" y1="${y}" x2="${PRAZEC_X[i]}" y2="408" stroke="${i < 3 ? '#d8c39a' : '#e6e9ee'}" stroke-width="${sila}"/>
      <line x1="${PRAZEC_X[i]}" y1="408" x2="${PRAZEC_X[i]}" y2="480" stroke="${i < 3 ? '#d8c39a' : '#e6e9ee'}" stroke-width="${sila}"/>`;
  });
  POLOHY.forEach(([x, y]) => { html += `<circle cx="${x}" cy="${y}" r="10" fill="url(#sloupek)" stroke="#4a515a"/><circle cx="${x}" cy="${y}" r="3" fill="#59616b"/>`; });
  s.innerHTML = html;

  // tlačítka strun vedle kolíčků
  const vl = $('vlevo'), vp = $('vpravo');
  vl.innerHTML = vp.innerHTML = '';
  POLOHY.forEach(([, y, strana], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'struna';
    b.id = 'str' + i;
    b.style.top = (y / 470 * 100) + '%';
    b.addEventListener('click', () => klikNaStrunu(i));
    (strana < 0 ? vl : vp).appendChild(b);
  });
  popisStruny();
}

function popisStruny() {
  stav.ladeni.struny.forEach((m, i) => {
    const { jmeno, oktava } = jmenoNoty(m, stav.zapis, stav.ladeni.becka);
    const b = $('str' + i);
    b.textContent = jmeno;
    b.setAttribute('aria-label', `${6 - i}. struna ${jmeno}${oktava}`);
  });
  $('nazevLadeni').textContent = stav.ladeni.nazev + ' · ' + stav.ladeni.struny.map((m) => jmenoNoty(m, stav.zapis, stav.ladeni.becka).jmeno).join(' ');
}

// ---------- Zvuk ----------
let ac = null, analyza = null, proud = null, surovy = null, maly = null, srAnalyzy = 0;
const vyhlazovac = new Vyhlazovac(5);

async function zapniMikrofon() {
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') await ac.resume();
  if (!proud) {
    proud = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    const zdroj = ac.createMediaStreamSource(proud);
    analyza = ac.createAnalyser();
    analyza.fftSize = 4096;
    zdroj.connect(analyza);
    surovy = new Float32Array(analyza.fftSize);
    const pul = ac.sampleRate >= 44100;
    maly = pul ? new Float32Array(analyza.fftSize / 2) : surovy;
    srAnalyzy = pul ? ac.sampleRate / 2 : ac.sampleRate;
  }
  drzVzhuru();
}

// Referenční tón struny: drnknutí syntézou Karplus–Strong.
function zahrajStrunu(midi) {
  if (!ac) return;
  const hz = midiNaHz(midi, stav.a4), sr = ac.sampleRate, delka = Math.floor(sr * 2.2);
  const buf = ac.createBuffer(1, delka, sr), d = buf.getChannelData(0);
  const N = sr / hz, n = Math.floor(N), zlomek = N - n;
  const smycka = new Float32Array(n + 2);
  for (let i = 0; i < smycka.length; i++) smycka[i] = Math.random() * 2 - 1;
  let p = 0, pred = 0;
  for (let i = 0; i < delka; i++) {
    const a = smycka[p], b = smycka[(p + 1) % (n + 1)];
    const v = a * (1 - zlomek) + b * zlomek;
    const nova = 0.996 * 0.5 * (v + pred);
    pred = v;
    smycka[p] = nova;
    d[i] = a * 0.5;
    p = (p + 1) % (n + 1);
  }
  const zdroj = ac.createBufferSource(), zes = ac.createGain();
  zdroj.buffer = buf;
  zes.gain.setValueAtTime(0.8, ac.currentTime);
  zes.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 2.2);
  zdroj.connect(zes).connect(ac.destination);
  zdroj.start();
  stav.ztlumitDo = performance.now() + 1800;
  vyhlazovac.vymaz();
}

function cinknuti() {
  if (!ac) return;
  const t = ac.currentTime;
  [[880, 0], [1318.5, 0.09]].forEach(([f, z]) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + z);
    g.gain.exponentialRampToValueAtTime(0.18, t + z + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + z + 0.35);
    o.connect(g).connect(ac.destination);
    o.start(t + z); o.stop(t + z + 0.4);
  });
  stav.ztlumitDo = performance.now() + 450;
}

let zamek = null;
async function drzVzhuru() {
  try { if ('wakeLock' in navigator && !zamek) { zamek = await navigator.wakeLock.request('screen'); zamek.addEventListener('release', () => { zamek = null; }); } } catch { /* nevadí */ }
}

// ---------- Měření ----------
function zmer(ted) {
  if (!analyza || ted < stav.ztlumitDo) return null;
  if (analyza.simulace) return stav.simHz;
  analyza.getFloatTimeDomainData(surovy);
  if (hlasitost(surovy) < 0.006) return null;
  if (maly !== surovy) zmensi(surovy, maly);
  const r = yin(maly, srAnalyzy, { minHz: 55, maxHz: 1100 });
  return r && r.jistota > 0.8 ? r.hz : null;
}

function zpracuj(hzSurove, ted) {
  if (hzSurove == null) {
    if (ted - stav.posledniTon > 350) { stav.centy = null; stav.hz = null; stav.drzeni = null; vyhlazovac.vymaz(); }
    return;
  }
  const hz = vyhlazovac.vloz(hzSurove);
  stav.posledniTon = ted;
  stav.hz = hz;
  if (stav.auto) {
    // hystereze: na jinou strunu přepni až po několika shodných odhadech
    const { index } = nejblizsiStruna(hz, stav.ladeni.struny, stav.a4);
    if (index !== stav.struna) {
      if (stav.kandidat && stav.kandidat.index === index) stav.kandidat.n++;
      else stav.kandidat = { index, n: 1 };
      if (stav.kandidat.n >= 4 || stav.centy == null) { stav.struna = index; stav.kandidat = null; stav.drzeni = null; }
    } else stav.kandidat = null;
  }
  const c = centy(hz, midiNaHz(stav.ladeni.struny[stav.struna], stav.a4));
  stav.centy = stav.centy == null || Math.abs(c - stav.centy) > 40 ? c : stav.centy + (c - stav.centy) * 0.4;

  if (Math.abs(stav.centy) <= TOLERANCE) {
    if (!stav.drzeni || stav.drzeni.index !== stav.struna) stav.drzeni = { index: stav.struna, od: ted };
    else if (ted - stav.drzeni.od > DRZET_MS && !stav.naladene.has(stav.struna)) naladeno(stav.struna);
  } else stav.drzeni = null;
}

function naladeno(i) {
  stav.naladene.add(i);
  cinknuti();
  if (navigator.vibrate) navigator.vibrate(40);
  if (stav.naladene.size === 6) {
    $('vyzva').textContent = 'Celá kytara je naladěná! 🎸';
  } else if (!stav.auto) {
    // v ručním režimu po chvilce přejdi na další nenaladěnou strunu
    setTimeout(() => {
      if (stav.auto || stav.struna !== i) return;
      for (let k = 1; k <= 6; k++) { const j = (i + k) % 6; if (!stav.naladene.has(j)) { vyberStrunu(j); break; } }
    }, 1100);
  }
}

// ---------- Vykreslení ----------
const platno = $('stopa'), ctx = platno.getContext('2d');
let sirka = 0, vyska = 0, dpr = 1;
function velikost() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = platno.getBoundingClientRect();
  sirka = r.width; vyska = r.height;
  platno.width = Math.round(sirka * dpr); platno.height = Math.round(vyska * dpr);
}
const barva = (c) => Math.abs(c) <= TOLERANCE ? '#3fd18b' : Math.abs(c) <= 15 ? '#f2c94c' : '#ff6b5e';
const xProCenty = (c) => sirka / 2 + Math.max(-50, Math.min(50, c)) / 50 * (sirka / 2 - 46);

function kresli() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, sirka, vyska);
  const cx = sirka / 2, horni = 84, dolni = vyska - 44;
  // mřížka
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = cx % 28; x < sirka; x += 28) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, vyska); }
  for (let y = 0; y < vyska; y += 28) { ctx.moveTo(0, y + 0.5); ctx.lineTo(sirka, y + 0.5); }
  ctx.stroke();
  // pásmo „naladěno“ a středová čára
  const tol = xProCenty(TOLERANCE) - cx;
  ctx.fillStyle = 'rgba(63,209,139,0.08)';
  ctx.fillRect(cx - tol, 0, tol * 2, vyska);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.moveTo(cx + 0.5, 0); ctx.lineTo(cx + 0.5, vyska); ctx.stroke();
  // stupnice
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const c of [-50, -25, 25, 50]) {
    const x = xProCenty(c);
    ctx.fillRect(x - 0.5, horni - 10, 1, 8);
    ctx.fillText((c > 0 ? '+' : '') + c, x, horni + 6);
  }
  // stopa posledních odhadů, nejnovější nahoře, starší sjíždějí dolů
  const krok = 2.2;
  ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 1; i < stav.historie.length; i++) {
    const a = stav.historie[i - 1], b = stav.historie[i];
    if (a == null || b == null || a.s !== b.s || a.l !== b.l) continue;
    const y1 = horni + 16 + (i - 1) * krok, y2 = y1 + krok;
    if (y2 > dolni) break;
    ctx.globalAlpha = Math.max(0, 1 - i * krok / (dolni - horni));
    ctx.strokeStyle = barva(b.c);
    ctx.beginPath(); ctx.moveTo(xProCenty(a.c), y1); ctx.lineTo(xProCenty(b.c), y2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function aktualizujUI(ted) {
  const c = stav.centy;
  const midi = stav.ladeni.struny[stav.struna];
  const { jmeno, oktava } = jmenoNoty(midi, stav.zapis, stav.ladeni.becka);
  $('notaJmeno').textContent = jmeno;
  $('notaOktava').textContent = oktava;
  $('nota').classList.toggle('ok', c != null && Math.abs(c) <= TOLERANCE);

  const bub = $('bublina'), vyzva = $('vyzva');
  if (c == null) {
    bub.hidden = true;
    vyzva.hidden = false;
    if (stav.naladene.size < 6) vyzva.textContent = analyza ? (stav.auto ? 'Zahraj kteroukoli strunu' : `Zahraj strunu ${jmeno}`) : 'Klepni na Zapnout ladičku';
  } else {
    bub.hidden = false; vyzva.hidden = true;
    const zaokr = Math.round(c);
    bub.style.left = xProCenty(c) + 'px';
    bub.style.setProperty('--barva', barva(c));
    $('kruh').textContent = Math.abs(c) > 99 ? (c > 0 ? '+99' : '−99') : (zaokr > 0 ? '+' + zaokr : zaokr < 0 ? '−' + -zaokr : '0');
    const ok = Math.abs(c) <= TOLERANCE;
    bub.classList.toggle('ok', ok);
    bub.classList.toggle('vlevo', c <= 0);
    $('pokyn').textContent = ok ? 'Naladěno ✓' : c > 0 ? 'Povol' : 'Přitáhni';
  }
  $('hz').textContent = stav.hz ? `${stav.hz.toFixed(1)} Hz · cíl ${midiNaHz(midi, stav.a4).toFixed(1)} Hz` : (stav.a4 !== 440 ? `a¹ = ${stav.a4} Hz` : ' ');

  for (let i = 0; i < 6; i++) {
    const akt = i === stav.struna;
    const b = $('str' + i), k = $('kol' + i);
    b.classList.toggle('aktivni', akt);
    b.classList.toggle('naladena', stav.naladene.has(i));
    k.classList.toggle('aktivni', akt && !stav.naladene.has(i));
    k.classList.toggle('naladeny', stav.naladene.has(i));
    k.classList.toggle('otaci', akt && c != null && Math.abs(c) > TOLERANCE);
  }
}

function smycka(ted) {
  zpracuj(zmer(ted), ted);
  stav.historie.unshift(stav.centy == null ? null : { c: stav.centy, s: stav.struna, l: stav.ladeni.id });
  if (stav.historie.length > 400) stav.historie.pop();
  kresli();
  aktualizujUI(ted);
  requestAnimationFrame(smycka);
}

// ---------- Ovládání ----------
function vyberStrunu(i) {
  stav.struna = i;
  stav.drzeni = null;
  stav.centy = null;
  vyhlazovac.vymaz();
}
function klikNaStrunu(i) {
  if (stav.auto) { stav.auto = false; $('auto').checked = false; }
  vyberStrunu(i);
  zahrajStrunu(stav.ladeni.struny[i]);
}
$('auto').addEventListener('change', (e) => { stav.auto = e.target.checked; stav.kandidat = null; });
$('znovu').addEventListener('click', () => { stav.naladene.clear(); stav.drzeni = null; if (!stav.auto) vyberStrunu(0); });

function vykresliNastaveni() {
  $('seznamLadeni').innerHTML = LADENI.map((l) =>
    `<button type="button" data-id="${l.id}" aria-pressed="${l === stav.ladeni}"><span>${l.nazev}</span><small>${l.struny.map((m) => jmenoNoty(m, stav.zapis, l.becka).jmeno).join(' ')}</small></button>`).join('');
  $('a4').textContent = stav.a4 + ' Hz';
  document.querySelectorAll('#zapis button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.zapis === stav.zapis)));
}
$('vyberLadeni').addEventListener('click', () => { vykresliNastaveni(); $('nastaveni').showModal(); });
$('seznamLadeni').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  stav.ladeni = LADENI.find((l) => l.id === b.dataset.id);
  stav.naladene.clear(); vyberStrunu(0); popisStruny(); uloz(); vykresliNastaveni();
});
const zmenA4 = (o) => { stav.a4 = Math.max(415, Math.min(466, stav.a4 + o)); uloz(); vykresliNastaveni(); };
$('a4minus').addEventListener('click', () => zmenA4(-1));
$('a4plus').addEventListener('click', () => zmenA4(1));
$('zapis').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  stav.zapis = b.dataset.zapis; uloz(); popisStruny(); vykresliNastaveni();
});

function ukazChybu(text) { const p = $('chyba'); p.textContent = text; p.hidden = false; }
$('zapnout').addEventListener('click', async () => {
  if (!window.isSecureContext) return ukazChybu('Mikrofon funguje jen přes zabezpečené připojení (https://).');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return ukazChybu('Tenhle prohlížeč neumí použít mikrofon. Zkus Chrome nebo Safari.');
  try {
    await zapniMikrofon();
    $('start').hidden = true;
  } catch (e) {
    if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) ukazChybu('Mikrofon je zakázaný. Povol ho v nastavení prohlížeče (ikona vedle adresy) a zkus to znovu.');
    else if (e && e.name === 'NotFoundError') ukazChybu('Nenašel jsem žádný mikrofon.');
    else ukazChybu('Mikrofon se nepodařilo zapnout: ' + (e && e.message || e));
  }
});
// Po návratu do aplikace (iPad/iPhone uspí zvuk) stačí jedno klepnutí.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !ac) return;
  if (ac.state !== 'running') { $('zapnout').textContent = '▶ Pokračovat'; $('start').hidden = false; }
  drzVzhuru();
});

// Háček pro testy: window.__ladicka.simuluj(hz) podstrčí tón bez mikrofonu.
window.__ladicka = {
  stav, LADENI,
  simuluj(hz) {
    $('start').hidden = true;
    analyza = analyza || { simulace: true };
    stav.ztlumitDo = 0;
    stav.simHz = hz;
  },
};

window.addEventListener('resize', velikost);
kresliHlavici();
velikost();
requestAnimationFrame(smycka);
