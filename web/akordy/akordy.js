// Poznávač akordů (pokusná verze): mikrofon → jadro.js → velký název akordu, hmat, tóny; záložka Písnička sleduje text.
import { Poznavac, Sledovac, nazevAkordu, nazevNoty, prectiPisen, DRUH, stejny } from './jadro.js';

const KLIC = 'akordy-v1';
const $ = (id) => document.getElementById(id);
const ulozene = (() => { try { return JSON.parse(localStorage.getItem(KLIC)) || {}; } catch { return {}; } })();
const stav = {
  zapis: ulozene.zapis || 'cz',
  capo: ulozene.capo || 0,
  rozsah: ulozene.rozsah || 'vse',
  pisenId: ulozene.pisen || 'skakal-pes',
  vlastni: ulozene.vlastni || '',
  zalozka: 'poznavani',
  historie: [],
  posledni: null,
};
const uloz = () => localStorage.setItem(KLIC, JSON.stringify({ zapis: stav.zapis, capo: stav.capo, rozsah: stav.rozsah, pisen: stav.pisenId, vlastni: stav.vlastni }));
const ZAKLADNI = new Set(['dur', 'moll']);
const povolene = () => stav.rozsah === 'zakladni' ? ZAKLADNI : null;
const posun = (a, o) => a && ({ zaklad: (a.zaklad + o + 120) % 12, druh: a.druh });

// ---------- Písničky ----------
const PISNE = [
  { id: 'skakal-pes', text: `{title: Skákal pes (lidová)}
[G]Skákal pes přes [C]oves, [G]přes zelenou [D]louku,
[G]šel za ním [C]myslivec, [G]péro na [D]klobou[G]ku.

[G]Pejsku náš, [C]co děláš, [G]žes tak vesel [D]stále?
[G]Řek' bych vám, [C]nevím sám, [G]hop a skákal [D]dá[G]le.` },
  { id: 'kolecko-g', text: `{title: Cvičení: kolečko G – Emi – C – D}
{c: každý akord jeden takt, pak znovu}
[G]Raz dva tři [Emi]čtyři, [C]raz dva tři [D]čtyři,
[G]raz dva tři [Emi]čtyři, [C]raz dva tři [D]čtyři.
[G]Raz dva tři [Emi]čtyři, [C]raz dva tři [D]čtyři,
[G]raz dva tři [Emi]čtyři, [C]raz dva [D]tři [G]hotovo!` },
  { id: 'ami-f-c-g', text: `{title: Cvičení: Ami – F – C – G}
[Ami]Raz dva tři [F]čtyři, [C]raz dva tři [G]čtyři,
[Ami]raz dva tři [F]čtyři, [C]raz dva tři [G]čtyři.
[Ami]Raz dva tři [F]čtyři, [C]raz dva tři [G]čtyři,
[Ami]raz dva tři [F]čtyři, [C]raz dva [G]tři [Ami]hotovo!` },
  { id: 'c-ami-dmi-g7', text: `{title: Cvičení: C – Ami – Dmi – G7}
[C]Raz dva tři [Ami]čtyři, [Dmi]raz dva tři [G7]čtyři,
[C]raz dva tři [Ami]čtyři, [Dmi]raz dva tři [G7]čtyři,
[C]hotovo!` },
];
const textPisne = (id) => id === 'vlastni' ? (stav.vlastni || '{title: Vlastní písnička}\n[C]Sem napiš [G]svou písničku') : (PISNE.find((p) => p.id === id) || PISNE[0]).text;

// ---------- Hmaty (od 6. struny po 1.; x = nehraje se) ----------
const HMATY = {
  '0:dur': 'x32010', '2:dur': 'xx0232', '4:dur': '022100', '5:dur': '133211', '7:dur': '320003', '9:dur': 'x02220', '11:dur': 'x24442', '10:dur': 'x13331',
  '0:moll': 'x35543', '2:moll': 'xx0231', '4:moll': '022000', '5:moll': '133111', '6:moll': '244222', '7:moll': '355333', '9:moll': 'x02210', '11:moll': 'x24432',
  '0:7': 'x32310', '2:7': 'xx0212', '4:7': '020100', '7:7': '320001', '9:7': 'x02020', '11:7': 'x21202',
  '2:mi7': 'xx0211', '4:mi7': '020000', '9:mi7': 'x02010', '11:mi7': 'x20202',
  '0:maj7': 'x32000', '2:maj7': 'xx0222', '5:maj7': 'xx3210', '7:maj7': '320002', '9:maj7': 'x02120',
  '2:sus4': 'xx0233', '4:sus4': '022200', '9:sus4': 'x02230', '2:sus2': 'xx0230', '9:sus2': 'x02200',
};
function kresliDiagram(a) {
  const svg = $('diagram');
  if (!a) { svg.innerHTML = ''; $('tony').textContent = ''; return; }
  const hmat = HMATY[a.zaklad + ':' + a.druh];
  const tony = DRUH[a.druh].tony.map((i) => nazevNoty(a.zaklad + i, stav.zapis)).join(' · ');
  $('tony').textContent = tony;
  const x0 = 20, dx = 16, y0 = 30, dy = 22;
  let h = '';
  if (!hmat) {
    h = `<text x="60" y="80" text-anchor="middle" fill="#8994a6" font-size="13">hmat neznám</text>`;
    svg.innerHTML = h; return;
  }
  const prazce = [...hmat].filter((c) => c !== 'x').map(Number);
  const maxP = Math.max(...prazce), minP = Math.min(...prazce.filter((p) => p > 0));
  const od = maxP <= 4 ? 1 : minP;   // od kterého pražce kreslíme
  if (od === 1) h += `<rect x="${x0 - 1}" y="${y0 - 4}" width="${dx * 5 + 2}" height="4" fill="#e8ecf2"/>`;
  else h += `<text x="${x0 - 6}" y="${y0 + dy * 0.65}" text-anchor="end" fill="#8994a6" font-size="11">${od}.</text>`;
  for (let p = 0; p <= 5; p++) h += `<line x1="${x0}" x2="${x0 + dx * 5}" y1="${y0 + p * dy}" y2="${y0 + p * dy}" stroke="#3a4558" stroke-width="1.5"/>`;
  for (let s = 0; s < 6; s++) h += `<line x1="${x0 + s * dx}" x2="${x0 + s * dx}" y1="${y0}" y2="${y0 + 5 * dy}" stroke="#cfd5de" stroke-width="${1.6 - s * 0.15}"/>`;
  // barré: stejný nejnižší pražec na 1. i 6. (5.) struně
  const hrane = [...hmat].map((c) => (c === 'x' ? null : +c));
  if (minP && hrane[5] === minP && hrane.filter((p) => p === minP).length >= 3) {
    const prvni = hrane.findIndex((p) => p === minP);
    const y = y0 + (minP - od + 0.5) * dy;
    h += `<rect x="${x0 + prvni * dx - 6}" y="${y - 6}" width="${(5 - prvni) * dx + 12}" height="12" rx="6" fill="#4fd6bd"/>`;
  }
  hrane.forEach((p, s) => {
    const x = x0 + s * dx;
    if (p === null) h += `<text x="${x}" y="${y0 - 9}" text-anchor="middle" fill="#8994a6" font-size="12">×</text>`;
    else if (p === 0) h += `<circle cx="${x}" cy="${y0 - 13}" r="4.5" fill="none" stroke="#cfd5de" stroke-width="1.5"/>`;
    else h += `<circle cx="${x}" cy="${y0 + (p - od + 0.5) * dy}" r="6.5" fill="#4fd6bd"/>`;
  });
  svg.innerHTML = h;
}

// Kruh 12 tónů: velikost tečky = jak silně tón zní, obrys = tón akordu
function kresliKruh(chroma, a) {
  const tonyAkordu = a ? new Set(DRUH[a.druh].tony.map((i) => (a.zaklad + i) % 12)) : new Set();
  let h = '';
  for (let pc = 0; pc < 12; pc++) {
    const uhel = (pc / 12) * Math.PI * 2 - Math.PI / 2, x = 80 + Math.cos(uhel) * 58, y = 80 + Math.sin(uhel) * 58;
    const s = chroma ? chroma[pc] : 0, v = tonyAkordu.has(pc);
    h += `<circle cx="${x}" cy="${y}" r="15" fill="#252e40" ${v ? 'stroke="#4fd6bd" stroke-width="2"' : ''}/>`;
    h += `<circle cx="${x}" cy="${y}" r="${2 + 12 * s}" fill="${v ? '#4fd6bd' : '#8994a6'}" fill-opacity="${0.25 + 0.6 * s}"/>`;
    h += `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#eef1f5">${nazevNoty(pc, stav.zapis)}</text>`;
  }
  if (a) h += `<text x="80" y="87" text-anchor="middle" font-size="22" font-weight="800" fill="#4fd6bd">${nazevAkordu(a, stav.zapis)}</text>`;
  $('kruh').innerHTML = h;
}

const html = (a) => {
  const n = nazevAkordu(a, stav.zapis), z = nazevNoty(a.zaklad, stav.zapis);
  return z + (n.length > z.length ? `<sup>${n.slice(z.length)}</sup>` : '');
};

// ---------- Zvuk ----------
let ac = null, analyza = null, proud = null, surovy = null, maly = null, srAnalyzy = 24000;
let poznavac = new Poznavac(24000), sledovac = null, pisen = null;

async function zapniMikrofon() {
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') await ac.resume();
  if (!proud) {
    proud = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const zdroj = ac.createMediaStreamSource(proud);
    const pul = ac.sampleRate >= 44100;
    analyza = ac.createAnalyser();
    analyza.fftSize = pul ? 16384 : 8192;   // okno ~0,34 s
    zdroj.connect(analyza);
    surovy = new Float32Array(analyza.fftSize);
    maly = pul ? new Float32Array(analyza.fftSize / 2) : surovy;
    srAnalyzy = pul ? ac.sampleRate / 2 : ac.sampleRate;
    poznavac = new Poznavac(srAnalyzy, 8192);
  }
  drzVzhuru();
}
let zamek = null;
async function drzVzhuru() {
  try { if ('wakeLock' in navigator && !zamek) { zamek = await navigator.wakeLock.request('screen'); zamek.addEventListener('release', () => { zamek = null; }); } } catch { /* nevadí */ }
}
function zmensi(a, b) { for (let i = 0; i < b.length; i++) b[i] = (a[2 * i] + a[2 * i + 1]) * 0.5; }

// ---------- Smyčka ----------
let posledniRozbor = 0, posledniVysledek = null;
function smycka(ted) {
  if (analyza && ted - posledniRozbor >= 45) {
    posledniRozbor = ted;
    if (analyza.simulace) analyza.simulace(surovy);
    else analyza.getFloatTimeDomainData(surovy);
    if (maly !== surovy) zmensi(surovy, maly);
    const r = poznavac.krok(maly, ted, { povolene: povolene() });
    posledniVysledek = r;
    if (r.zni && sledovac) {
      const pred = sledovac.i;
      sledovac.krok(r.chroma, r.basy, ted, r.uder, stav.capo);
      if (sledovac.i !== pred) zvyrazniPisen(true);
    }
    if (r.akord && !stejny(r.akord, stav.posledni)) {
      stav.posledni = r.akord;
      stav.historie.unshift(r.akord);
      if (stav.historie.length > 12) stav.historie.pop();
      $('historie').innerHTML = stav.historie.map((a) => `<span>${nazevAkordu(posun(a, -stav.capo), stav.zapis)}</span>`).join('');
    }
    vykresli(r);
  }
  requestAnimationFrame(smycka);
}

function vykresli(r) {
  const a = r.akord, hmat = posun(a, -stav.capo);
  const el = $('akord');
  el.innerHTML = hmat ? html(hmat) : '–';
  el.classList.toggle('zni', !!a && r.zni);
  el.classList.toggle('dozniva', !!a && !r.zni);
  $('hmatPozn').textContent = a && stav.capo ? `s kapodastrem na ${stav.capo}. pražci zní jako ${nazevAkordu(a, stav.zapis)}` : '';
  $('jistota').style.width = (r.zni ? Math.round(r.jistota * 100) : 0) + '%';
  $('vyzva').textContent = !analyza ? 'Klepni na Zapnout mikrofon' : r.zni ? (a ? ' ' : 'Poslouchám…') : (a ? 'Zahraj další akord' : 'Zahraj akord');
  const klic = hmat ? hmat.zaklad + ':' + hmat.druh : '';
  if (klic !== vykresli.klic) { vykresli.klic = klic; kresliDiagram(hmat); }
  kresliKruh(r.zni ? r.chroma : null, a);
  if (stav.zalozka === 'pisen') {
    const nej = r.zni && r.poradi && r.poradi[0];
    $('slysim').textContent = nej ? nazevAkordu(posun(nej, -stav.capo), stav.zapis) : '–';
  }
}

// ---------- Písnička ----------
function nactiPisen() {
  pisen = prectiPisen(textPisne(stav.pisenId), stav.zapis);
  sledovac = new Sledovac(pisen.akordy);
  const box = $('textPisne');
  let h = pisen.nazev ? `<h2>${esc(pisen.nazev)}</h2>` : '';
  for (const r of pisen.radky) {
    if (r.druh === 'mezera') { h += '<div class="mezera"></div>'; continue; }
    if (r.druh === 'pozn') { h += `<p class="pozn">${esc(r.text)}</p>`; continue; }
    h += `<div class="radek-pisne" data-radek="${r.index}">`;
    // úseky uvnitř jednoho slova („klobou[D]ku“) držíme pohromadě, ať se slovo nezalomí
    let otevreno = false;
    r.useky.forEach((u, k) => {
      const predchozi = r.useky[k - 1];
      const spojit = predchozi && predchozi.text && !/\s$/.test(predchozi.text);
      if (!spojit) { if (otevreno) h += '</span>'; h += '<span class="slovo">'; otevreno = true; }
      const ak = !u.akord ? '<span class="ak prazdny"></span>'
        : u.poradi == null ? `<span class="ak neznamy" title="Tenhle akord neumím poznat">${esc(u.akord.text)}</span>`
        : `<button type="button" class="ak" data-i="${u.poradi}">${esc(nazevAkordu(pisen.akordy[u.poradi], stav.zapis))}</button>`;
      h += `<span class="usek">${ak}<span class="tx">${esc(u.text) || ' '}</span></span>`;
    });
    if (otevreno) h += '</span>';
    h += '</div>';
  }
  box.innerHTML = h;
  box.scrollTop = 0;
  zvyrazniPisen(false);
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function zvyrazniPisen(posunout) {
  if (!pisen || !sledovac) return;
  const sk = sledovac.skupiny, g = sledovac.g, akt = sk[g], dal = sk[g + 1];
  $('tedAkord').textContent = akt ? nazevAkordu(akt.a, stav.zapis) : '–';
  $('dalsiAkord').textContent = dal ? nazevAkordu(dal.a, stav.zapis) : '✓';
  document.querySelectorAll('#textPisne .ak[data-i]').forEach((b) => {
    const i = +b.dataset.i;
    b.classList.toggle('hrany', !!akt && i >= akt.od && i <= akt.do);
    b.classList.toggle('pristi', !!dal && i === dal.od);
    b.classList.toggle('odehrany', !!akt && i < akt.od);
  });
  const radek = akt ? pisen.akordy[akt.od].radek : -1;
  document.querySelectorAll('#textPisne .radek-pisne').forEach((r) => r.classList.toggle('aktivni', +r.dataset.radek === radek));
  const el = document.querySelector(`#textPisne .radek-pisne[data-radek="${radek}"]`);
  if (el) {
    const box = $('textPisne');
    const cil = el.offsetTop - box.clientHeight * 0.3;
    if (posunout || box.scrollTop === 0) box.scrollTo({ top: cil, behavior: posunout ? 'smooth' : 'auto' });
  }
}
$('textPisne').addEventListener('click', (e) => {
  const b = e.target.closest('.ak[data-i]'); if (!b || !sledovac) return;
  sledovac.nastav(+b.dataset.i); zvyrazniPisen(true);
});
$('odZacatku').addEventListener('click', () => { if (sledovac) { sledovac.nastav(0); zvyrazniPisen(true); } });

function naplnVyber() {
  $('vyberPisne').innerHTML = PISNE.map((p) => `<option value="${p.id}">${esc(prectiPisen(p.text).nazev)}</option>`).join('')
    + `<option value="vlastni">Vlastní písnička</option>`;
  $('vyberPisne').value = stav.pisenId;
}
$('vyberPisne').addEventListener('change', (e) => { stav.pisenId = e.target.value; uloz(); nactiPisen(); });
$('upravit').addEventListener('click', () => { $('vlastniText').value = textPisne('vlastni'); $('vlastni').showModal(); });
$('vlastniZrusit').addEventListener('click', () => $('vlastni').close());
$('vlastniUlozit').addEventListener('click', () => {
  stav.vlastni = $('vlastniText').value; stav.pisenId = 'vlastni'; uloz();
  $('vlastni').close(); naplnVyber(); nactiPisen();
});

// ---------- Záložky a nastavení ----------
function prepni(z) {
  stav.zalozka = z;
  $('zPoznavani').setAttribute('aria-selected', String(z === 'poznavani'));
  $('zPisen').setAttribute('aria-selected', String(z === 'pisen'));
  $('pPoznavani').hidden = z !== 'poznavani';
  $('pPisen').hidden = z !== 'pisen';
  if (z === 'pisen') zvyrazniPisen(false);
}
$('zPoznavani').addEventListener('click', () => prepni('poznavani'));
$('zPisen').addEventListener('click', () => prepni('pisen'));

function vykresliNastaveni() {
  document.querySelectorAll('#zapis button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.zapis === stav.zapis)));
  document.querySelectorAll('#rozsah button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rozsah === stav.rozsah)));
  $('capo').textContent = stav.capo ? `na ${stav.capo}. pražci` : 'bez kapodastru';
}
$('otevritNastaveni').addEventListener('click', () => { vykresliNastaveni(); $('nastaveni').showModal(); });
$('zapis').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; stav.zapis = b.dataset.zapis; uloz(); vykresliNastaveni(); naplnVyber(); nactiPisen(); vykresli.klic = null; });
$('rozsah').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; stav.rozsah = b.dataset.rozsah; uloz(); vykresliNastaveni(); });
const zmenCapo = (o) => { stav.capo = Math.max(0, Math.min(9, stav.capo + o)); uloz(); vykresliNastaveni(); vykresli.klic = null; };
$('capoMinus').addEventListener('click', () => zmenCapo(-1));
$('capoPlus').addEventListener('click', () => zmenCapo(1));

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
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !ac) return;
  if (ac.state !== 'running') { $('zapnout').textContent = '▶ Pokračovat'; $('start').hidden = false; }
  drzVzhuru();
});

// Háček pro testy: window.__akordy.simuluj(fn) — fn(buf) naplní okno signálem (48 kHz) místo mikrofonu.
window.__akordy = {
  stav, get sledovac() { return sledovac; }, get vysledek() { return posledniVysledek; },
  simuluj(fn) {
    $('start').hidden = true;
    surovy = new Float32Array(16384); maly = new Float32Array(8192); srAnalyzy = 24000;
    poznavac = new Poznavac(24000, 8192);
    analyza = { simulace: fn };
  },
};

naplnVyber();
nactiPisen();
kresliKruh(null, null);
requestAnimationFrame(smycka);
