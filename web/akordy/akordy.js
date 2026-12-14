// Poznávač akordů (pokusná verze): mikrofon → jadro.js → velký název akordu, hmat, tóny; záložka Písnička sleduje text.
import { Poznavac, Sledovac, nazevAkordu, nazevNoty, prectiPisen, DRUH, stejny, spojTextSAkordy, prectiAkord } from './jadro.js';

const KLIC = 'akordy-v1';
const $ = (id) => document.getElementById(id);
const ulozene = (() => { try { return JSON.parse(localStorage.getItem(KLIC)) || {}; } catch { return {}; } })();
const stav = {
  zapis: ulozene.zapis || 'cz',
  capo: ulozene.capo || 0,
  rozsah: ulozene.rozsah || 'vse',
  pisenId: ulozene.pisen || 'skakal-pes',
  // vlastní písničky (i z přepisu): [{ id: 'v-…', text }]; starší verze měla jen jednu (vlastni)
  vlastniPisne: ulozene.vlastniPisne || (ulozene.vlastni ? [{ id: 'vlastni', text: ulozene.vlastni }] : []),
  zalozka: 'poznavani',
  historie: [],
  posledni: null,
};
const uloz = () => localStorage.setItem(KLIC, JSON.stringify({ zapis: stav.zapis, capo: stav.capo, rozsah: stav.rozsah, pisen: stav.pisenId, vlastniPisne: stav.vlastniPisne }));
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
  { id: '500-miles', text: `{title: I'm Gonna Be (500 Miles) – The Proclaimers}
{c: E dur. Text tu kvůli autorským právům není: ✎ → 📋 Vložit text k akordům a vlož text celé písně (sloky 8 + 8 + 9 řádků, refrén 4, da-da 6 / 12).}

{c: Sloka 1}
[E]· · · · · · · · · ·
· · [A]· · · · [H]· · · · [E]·
[E]· · · · · · · · · ·
· · [A]· · · · [H]· · · · [E]·
[E]· · · · · · · · · ·
· · [A]· · · · [H]· · · · [E]·
[E]· · · · · · · · · ·
· · [A]· · · · [H]· · · · [E]·

{c: Refrén}
[E]· · · · · · ·
· [A]· · · [H]· · ·
· · [E]· · · · · · · [A]·
· · · [H]· · ·

{c: Sloka 2}
[E]· · · · · · · · · ·
· · [A]· · · · [H]· · · · [E]·
[E]· · · · · · · · · ·
· · [A]· · · · [H]· · · · [E]·
[E]· · · · · · · · · ·
· · [A]· · · · [H]· · · · [E]·
[E]· · · · · · · · · ·
· · [A]· · · · [H]· · · · [E]·

{c: Refrén}
[E]· · · · · · ·
· [A]· · · [H]· · ·
· · [E]· · · · · · · [A]·
· · · [H]· · ·

{c: Da da da}
[E]· · · · ·
· · · · ·
[A]· · · · · [H]· · · · ·
[E]· · · · ·
· · · · ·
[A]· · · · · [H]· · · · ·

{c: Sloka 3}
[E]· · · · · · · · · ·
· · [A]· · · · [H]· · · · [E]·
[E]· · · · · · · · · ·
· · [A]· · · · [H]· · · · [E]·
[E]· · · · · · · · · ·
· · [A]· · · · [H]· · · · [E]·
[E]· · · · · · · · · ·
· · [A]· · · · [H]· · · · [E]·
· · [A]· · · · [H]· · · · [E]·

{c: Refrén}
[E]· · · · · · ·
· [A]· · · [H]· · ·
· · [E]· · · · · · · [A]·
· · · [H]· · ·

{c: Da da da}
[E]· · · · ·
· · · · ·
[A]· · · · · [H]· · · · ·
[E]· · · · ·
· · · · ·
[A]· · · · · [H]· · · · ·
[E]· · · · ·
· · · · ·
[A]· · · · · [H]· · · · ·
[E]· · · · ·
· · · · ·
[A]· · · · · [H]· · · · ·

{c: Refrén}
[E]· · · · · · ·
· [A]· · · [H]· · ·
· · [E]· · · · · · · [A]·
· · · [H]· · ·
[E]` },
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
// smazané písničky zůstávají jako {id, smazano, zmeneno}, ať se smazání přenese i na ostatní zařízení
const mojePisne = () => stav.vlastniPisne.filter((p) => !p.smazano);
const vlastniPisen = (id) => mojePisne().find((p) => p.id === id);
const textPisne = (id) => (vlastniPisen(id) || PISNE.find((p) => p.id === id) || PISNE[0]).text;
// kapodastr: písnička může mít vlastní ({capo: 2} z přepisu), jinak platí nastavení
const capo = () => stav.zalozka === 'pisen' && pisen && pisen.capo != null ? pisen.capo : stav.capo;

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
  if (stav.zalozka === 'pisen') posunKaraoke(ted);
  if (analyza && ted - posledniRozbor >= 45) {
    posledniRozbor = ted;
    if (analyza.simulace) analyza.simulace(surovy);
    else analyza.getFloatTimeDomainData(surovy);
    if (maly !== surovy) zmensi(surovy, maly);
    const r = poznavac.krok(maly, ted, { povolene: povolene() });
    posledniVysledek = r;
    if (r.zni && sledovac) {
      const pred = sledovac.i;
      sledovac.krok(r.chroma, r.basy, ted, r.uder, capo());
      if (sledovac.i !== pred) zvyrazniPisen(true);
    }
    if (r.akord && !stejny(r.akord, stav.posledni)) {
      stav.posledni = r.akord;
      stav.historie.unshift(r.akord);
      if (stav.historie.length > 12) stav.historie.pop();
      $('historie').innerHTML = stav.historie.map((a) => `<span>${nazevAkordu(posun(a, -capo()), stav.zapis)}</span>`).join('');
    }
    vykresli(r);
  }
  requestAnimationFrame(smycka);
}

function vykresli(r) {
  const a = r.akord, hmat = posun(a, -capo());
  const el = $('akord');
  el.innerHTML = hmat ? html(hmat) : '–';
  el.classList.toggle('zni', !!a && r.zni);
  el.classList.toggle('dozniva', !!a && !r.zni);
  $('hmatPozn').textContent = a && capo() ? `s kapodastrem na ${capo()}. pražci zní jako ${nazevAkordu(a, stav.zapis)}` : '';
  $('jistota').style.width = (r.zni ? Math.round(r.jistota * 100) : 0) + '%';
  $('vyzva').textContent = !analyza ? 'Klepni na Zapnout mikrofon' : r.zni ? (a ? ' ' : 'Poslouchám…') : (a ? 'Zahraj další akord' : 'Zahraj akord');
  const klic = hmat ? hmat.zaklad + ':' + hmat.druh : '';
  if (klic !== vykresli.klic) { vykresli.klic = klic; kresliDiagram(hmat); }
  kresliKruh(r.zni ? r.chroma : null, a);
  if (stav.zalozka === 'pisen') {
    const nej = r.zni && r.poradi && r.poradi[0];
    $('slysim').textContent = nej ? nazevAkordu(posun(nej, -capo()), stav.zapis) : '–';
  }
}

// ---------- Písnička ----------
function nactiPisen() {
  pisen = prectiPisen(textPisne(stav.pisenId), stav.zapis);
  sledovac = new Sledovac(pisen.akordy);
  const box = $('textPisne');
  let h = pisen.nazev ? `<h2>${esc(pisen.nazev)}</h2>` : '';
  let vladne = -1;   // pořadí akordu, pod který text patří (platí i přes konec řádku, dokud nepřijde další akord)
  for (const r of pisen.radky) {
    if (r.druh === 'mezera') { h += '<div class="mezera"></div>'; continue; }
    if (r.druh === 'pozn') { h += `<p class="pozn">${esc(r.text)}</p>`; continue; }
    h += `<div class="radek-pisne" data-radek="${r.index}">`;
    // Text po slovech: akord stojí nad slovem, řádek se může zalomit mezi kterýmikoli slovy.
    // Kousky jednoho slova („klobou[D]ku“) drží pohromadě ve společném obalu.
    const kusy = [];
    r.useky.forEach((u) => {
      if (u.poradi != null) vladne = u.poradi;
      const casti = (u.text || '').match(/\S+\s*|\s+/g) || [''];
      casti.forEach((t, i) => kusy.push({ u: i === 0 ? u : null, t, k: vladne }));
    });
    let otevreno = false;
    kusy.forEach((c, i) => {
      const pred = kusy[i - 1];
      if (!(pred && pred.t && !/\s$/.test(pred.t))) { if (otevreno) h += '</span>'; h += '<span class="slovo">'; otevreno = true; }
      const u = c.u;
      const ak = !u || !u.akord ? '<span class="ak prazdny"></span>'
        : u.poradi == null ? `<span class="ak neznamy" title="Tenhle akord neumím poznat">${esc(u.akord.text)}</span>`
        : `<button type="button" class="ak" data-i="${u.poradi}">${esc(nazevAkordu(pisen.akordy[u.poradi], stav.zapis))}</button>`;
      h += `<span class="usek">${ak}<span class="tx" data-k="${c.k}">${esc(c.t) || ' '}</span></span>`;
    });
    if (otevreno) h += '</span>';
    h += '</div>';
  }
  box.innerHTML = h;
  box.scrollTop = 0;
  $('capoPisne').hidden = !pisen.capo;
  $('capoPisne').textContent = pisen.capo ? `Kapodastr na ${pisen.capo}. pražci (akordy jsou hmaty)` : '';
  zvyrazniPisen(false);
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Karaoke posuvník: text pod aktuálním akordem se „vybarvuje“ rychlostí zpěvu (znaky za sekundu), kterou se učí
// z předchozích akordů. Čas běží, jen když kytara zní. Aktivní řádek (a posun stránky) jde s vybarvováním,
// takže i když jeden akord trvá několik řádků, karaoke jde řádek po řádku.
const karaoke = { useky: [], ubehlo: 0, posledni: 0, rychlosti: [], skupina: -1, znaku: 0, radek: null };
function posunKaraoke(ted) {
  if (!sledovac) return;
  const dt = karaoke.posledni ? Math.min(200, ted - karaoke.posledni) : 0;
  karaoke.posledni = ted;
  if (sledovac.g !== karaoke.skupina) {
    if (karaoke.skupina >= 0 && sledovac.g === karaoke.skupina + 1 && karaoke.ubehlo > 400 && karaoke.znaku > 3) {
      const v = karaoke.znaku / karaoke.ubehlo;
      if (v > 0.003 && v < 0.05) { karaoke.rychlosti.push(v); if (karaoke.rychlosti.length > 6) karaoke.rychlosti.shift(); }
    }
    karaoke.skupina = sledovac.g; karaoke.ubehlo = 0; karaoke.radek = null;
  }
  if (posledniVysledek && posledniVysledek.zni) karaoke.ubehlo += dt;
  const u = karaoke.useky;
  const delky = u.map((t) => t.textContent.length), celkem = delky.reduce((a, b) => a + b, 0);
  karaoke.znaku = celkem;
  if (!u.length) return;
  const v = karaoke.rychlosti.length ? karaoke.rychlosti.reduce((a, b) => a + b, 0) / karaoke.rychlosti.length : 0.011;
  const hotovo = Math.min(celkem * 0.97, karaoke.ubehlo * v);
  let z = 0, kde = u[0];
  u.forEach((t, i) => {
    const lok = Math.max(0, Math.min(1, (hotovo - z) / delky[i]));
    t.style.setProperty('--p', (lok * 100).toFixed(1) + '%');
    if (hotovo >= z) kde = t;
    z += delky[i];
  });
  const radek = kde.closest('.radek-pisne');
  if (radek && radek !== karaoke.radek) {
    karaoke.radek = radek;
    document.querySelectorAll('#textPisne .radek-pisne.aktivni').forEach((r) => r.classList.remove('aktivni'));
    radek.classList.add('aktivni');
    const box = $('textPisne');
    box.scrollTo({ top: radek.offsetTop - box.clientHeight * 0.3, behavior: 'smooth' });
  }
}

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
  // karaoke: zpívaný úsek textu (od aktuálního akordu po další), odzpívaný ztlumený
  karaoke.useky = [];
  document.querySelectorAll('#textPisne .tx').forEach((t) => {
    const k = +t.dataset.k;
    const ted = !!akt && k >= akt.od && k <= akt.do;
    t.classList.toggle('zpiva', ted);
    t.classList.toggle('odzpivano', !!akt && k >= 0 && k < akt.od);
    t.style.removeProperty('--p');
    if (ted && t.textContent.trim()) karaoke.useky.push(t);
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
// karaoke na celou obrazovku
$('karaoke').addEventListener('click', () => { document.body.classList.add('karaoke'); prepni('pisen'); zvyrazniPisen(true); document.documentElement.requestFullscreen?.().catch(() => {}); });
$('karaokeKonec').addEventListener('click', () => { document.body.classList.remove('karaoke'); if (document.fullscreenElement) document.exitFullscreen?.(); zvyrazniPisen(true); });
$('odZacatku').addEventListener('click', () => { if (sledovac) { sledovac.nastav(0); zvyrazniPisen(true); } });

function naplnVyber() {
  const nazev = (t) => esc(prectiPisen(t).nazev || 'Bez názvu');
  $('vyberPisne').innerHTML = `<optgroup label="Ukázky">${PISNE.map((p) => `<option value="${p.id}">${nazev(p.text)}</option>`).join('')}</optgroup>`
    + (mojePisne().length ? `<optgroup label="Moje písničky">${mojePisne().map((p) => `<option value="${p.id}">${nazev(p.text)}</option>`).join('')}</optgroup>` : '')
    + `<option value="nova">＋ Nová písnička…</option>`;
  if (!vlastniPisen(stav.pisenId) && !PISNE.some((p) => p.id === stav.pisenId)) stav.pisenId = PISNE[0].id;
  $('vyberPisne').value = stav.pisenId;
}
let upravuji = null;   // id upravované vlastní písničky, null = nová
function otevriEditor(id, text) {
  upravuji = id;
  $('vlastniNadpis').textContent = id ? 'Upravit písničku' : 'Nová písnička';
  $('vlastniSmazat').hidden = !id;
  $('vlastniText').value = text;
  $('vlastni').showModal();
}
$('vyberPisne').addEventListener('change', (e) => {
  if (e.target.value === 'nova') { e.target.value = stav.pisenId; otevriEditor(null, '{title: Moje písnička}\n[C]Sem napiš [G]svou písničku'); return; }
  stav.pisenId = e.target.value; uloz(); nactiPisen();
});
// ukázku nejde přepsat: úprava ukázky uloží kopii mezi Moje písničky
$('upravit').addEventListener('click', () => otevriEditor(vlastniPisen(stav.pisenId) ? stav.pisenId : null, textPisne(stav.pisenId)));
$('vlastniZrusit').addEventListener('click', () => $('vlastni').close());
// Vložení obyčejného textu (bez akordů) do písničky s tečkami místo textu: rovnou ho spojíme s akordy,
// ať se akordy nepřepíšou, ať je kurzor kdekoli nebo je vybraný celý text.
$('vlastniText').addEventListener('paste', (e) => {
  const kostra = $('vlastniText').value;
  const vkladany = (e.clipboardData || window.clipboardData)?.getData('text') || '';
  const maAkordy = [...vkladany.matchAll(/\[([^\]]+)\]/g)].some((m) => prectiAkord(m[1], stav.zapis));
  if (!kostra.includes('·') || maAkordy || !vkladany.trim()) return;
  e.preventDefault();
  $('vlastniText').value = spojTextSAkordy(kostra, vkladany);
});
$('vlozitText').addEventListener('click', () => {
  $('textPisneVstup').value = ''; $('hledatChyba').hidden = true; $('hledatVysledky').hidden = true;
  // do hledání předvyplníme název z {title:} (bez poznámek v závorkách), „Píseň – Interpret“ i „Interpret – Píseň“ projde
  $('hledatText').value = (prectiPisen($('vlastniText').value).nazev || '').replace(/\(.*?\)/g, ' ').replace(/[–—-]/g, ' ').replace(/\s+/g, ' ').trim();
  $('spojit').showModal();
});
let nalezeneTexty = [];
$('hledatTlacitko').addEventListener('click', async () => {
  const q = $('hledatText').value.trim(), chyba = $('hledatChyba');
  chyba.hidden = true; $('hledatVysledky').hidden = true;
  if (!q) return;
  $('hledatTlacitko').disabled = true;
  try {
    nalezeneTexty = (await api('/text?q=' + encodeURIComponent(q))).vysledky;
    if (!nalezeneTexty.length) throw new Error('Text jsem nenašel. Zkus jiný zápis názvu, nebo ho vlož ručně.');
    const delka = (s) => s ? ` (${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')})` : '';
    $('hledatVysledky').innerHTML = nalezeneTexty.map((v, i) => `<option value="${i}">${esc(v.umelec)} – ${esc(v.nazev)}${v.album ? ' · ' + esc(v.album) : ''}${delka(v.delka)}</option>`).join('');
    $('hledatVysledky').hidden = nalezeneTexty.length < 2;
    $('textPisneVstup').value = nalezeneTexty[0].text;
  } catch (e) { chyba.textContent = e.message; chyba.hidden = false; }
  $('hledatTlacitko').disabled = false;
});
$('hledatText').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('hledatTlacitko').click(); } });
$('hledatVysledky').addEventListener('change', (e) => { $('textPisneVstup').value = nalezeneTexty[+e.target.value]?.text || ''; });
$('spojitZrusit').addEventListener('click', () => $('spojit').close());
$('spojitOk').addEventListener('click', () => {
  $('vlastniText').value = spojTextSAkordy($('vlastniText').value, $('textPisneVstup').value);
  $('spojit').close();
});
$('vlastniSmazat').addEventListener('click', () => {
  const p = vlastniPisen(upravuji);
  if (p) { delete p.text; p.smazano = true; p.zmeneno = Date.now(); }
  stav.pisenId = PISNE[0].id; uloz(); $('vlastni').close(); naplnVyber(); nactiPisen(); synchronizuj();
});
function ulozVlastni(id, text) {
  const p = id && vlastniPisen(id);
  if (p) { p.text = text; p.zmeneno = Date.now(); }
  else { id = 'v-' + Date.now().toString(36); stav.vlastniPisne.push({ id, text, zmeneno: Date.now() }); }
  stav.pisenId = id; uloz(); naplnVyber(); nactiPisen(); synchronizuj();
}
$('vlastniUlozit').addEventListener('click', () => { ulozVlastni(upravuji, $('vlastniText').value); $('vlastni').close(); });

// ---------- Přepis písničky na serveru (/api/prepis) ----------
const API = '/api/prepis';
const KROKY = [['stahuji', 'Stahuji zvuk'], ['nacitam', 'Načítám'], ['oddeluji', 'Odděluji zpěv od hudby'], ['akordy', 'Hledám akordy'], ['text', 'Přepisuji text'], ['hotovo', 'Hotovo']];
let sledovanaUloha = null, casovac = null;
const heslo = () => localStorage.getItem('akordy-heslo') || '';
async function api(cesta, volby = {}) {
  const r = await fetch(API + cesta, { ...volby, headers: { 'X-Heslo': heslo(), ...(volby.headers || {}) } });
  let d = null;
  try { d = await r.json(); } catch { throw new Error('Přepis na serveru není zapnutý.'); }
  if (r.status === 401) { $('prepisHesloPole').hidden = false; throw new Error(d.chyba || 'Je potřeba heslo.'); }
  if (!r.ok) throw new Error(d.chyba || 'Chyba serveru ' + r.status);
  return d;
}
// ---------- Moje písničky na serveru: sloučí se podle id, novější změna vyhrává ----------
let synchronizuji = false, znovu = false;
async function synchronizuj() {
  if (synchronizuji) { znovu = true; return; }
  synchronizuji = true;
  try {
    const d = await api('/pisne', { method: 'POST', body: JSON.stringify({ pisne: stav.vlastniPisne }), headers: { 'Content-Type': 'application/json' } });
    const mistni = new Map(stav.vlastniPisne.map((p) => [p.id, p]));
    for (const p of d.pisne) {
      const m = mistni.get(p.id);
      if (!m || (p.zmeneno || 0) > (m.zmeneno || 0)) mistni.set(p.id, p);
    }
    const predtim = JSON.stringify(stav.vlastniPisne);
    stav.vlastniPisne = [...mistni.values()];
    uloz();
    if (JSON.stringify(stav.vlastniPisne) !== predtim) { naplnVyber(); if (vlastniPisen(stav.pisenId)) nactiPisen(); }
    stavSynchronizace('☁️ Moje písničky jsou uložené i na serveru.');
  } catch (e) {
    stavSynchronizace('Moje písničky jsou zatím jen v tomhle zařízení (' + e.message + ')');
  }
  synchronizuji = false;
  if (znovu) { znovu = false; synchronizuj(); }
}
function stavSynchronizace(t) { const p = $('stavSync'); if (p) p.textContent = t; }
synchronizuj();
window.addEventListener('online', synchronizuj);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') synchronizuj(); });

function chybaPrepisu(t) { const p = $('prepisChyba'); p.textContent = t; p.hidden = !t; }
async function nactiSeznamPrepisu() {
  try {
    const d = await api('');
    if (d.heslo && !heslo()) $('prepisHesloPole').hidden = false;
    const seznam = d.ulohy;
    $('prepisSeznam').innerHTML = seznam.length ? seznam.map((u) => {
      const kdy = new Date(u.vytvoreno * 1000).toLocaleString('cs', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
      const stavText = u.stav === 'hotovo' ? `<button type="button" data-id="${u.id}">Otevřít</button>` : u.stav === 'chyba' ? '<small>nepovedlo se</small>' : `<small>${u.procenta || 0} %</small>`;
      return `<li><span>${esc(u.nazev || 'Bez názvu')}</span><small>${kdy}</small>${stavText}</li>`;
    }).join('') : '<li class="tlumene">zatím žádné</li>';
    const bezi = seznam.find((u) => u.stav === 'ceka' || u.stav === 'bezi');
    if (bezi && !sledovanaUloha) sleduj(bezi.id);
  } catch (e) { $('prepisSeznam').innerHTML = `<li class="tlumene">${esc(e.message)}</li>`; }
}
function ukazPrubeh(u) {
  $('prepisZadani').hidden = true; $('prepisPrubeh').hidden = false;
  const i = KROKY.findIndex(([k]) => k === u.krok);
  const nazev = i >= 0 ? KROKY[i][1] : (u.poradi > 1 ? `Ve frontě (${u.poradi}.)` : 'Ve frontě');
  $('prepisKrok').textContent = (u.nazev ? u.nazev + ': ' : '') + nazev + (u.procenta && u.krok !== 'hotovo' ? ` ${u.procenta} %` : '…');
  const celkem = i < 0 ? 2 : Math.min(100, (i / (KROKY.length - 1)) * 100 + (u.procenta || 0) / (KROKY.length - 1));
  $('prepisBar').style.width = celkem + '%';
  $('prepisKroky').innerHTML = KROKY.slice(u.url ? 0 : 1, -1).map(([k, t]) => {
    const j = KROKY.findIndex(([x]) => x === k);
    return `<li class="${j < i ? 'hotovo-k' : j === i ? 'ted-k' : ''}">${t}${j < i ? ' ✓' : ''}</li>`;
  }).join('');
}
function sleduj(id) {
  sledovanaUloha = id;
  clearTimeout(casovac);
  const krok = async () => {
    try {
      const u = await api('/' + id);
      if (u.stav === 'hotovo') { sledovanaUloha = null; hotovyPrepis(u); return; }
      if (u.stav === 'chyba') { sledovanaUloha = null; $('prepisZadani').hidden = false; $('prepisPrubeh').hidden = true; chybaPrepisu('Přepis se nepovedl: ' + u.chyba); nactiSeznamPrepisu(); return; }
      if ($('prepis').open) ukazPrubeh(u);
    } catch (e) { /* výpadek spojení: zkusíme znovu */ }
    casovac = setTimeout(krok, 2000);
  };
  krok();
}
function hotovyPrepis(u) {
  if (!u.vysledek) return;
  // uloží se mezi Moje písničky (jednou: podle id přepisu) a otevře v editoru ke kontrole
  const id = 'p-' + u.id;
  if (!stav.vlastniPisne.some((p) => p.id === id)) stav.vlastniPisne.push({ id, text: u.vysledek.chordpro, zmeneno: Date.now() });
  stav.pisenId = id; uloz(); naplnVyber(); nactiPisen(); synchronizuj();
  $('prepisZadani').hidden = false; $('prepisPrubeh').hidden = true;
  $('prepisUrl').value = ''; $('prepisSoubor').value = ''; $('prepisNazev').value = '';
  if ($('prepis').open) $('prepis').close();
  prepni('pisen');
}
$('prepisSeznam').addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-id]'); if (!b) return;
  try { hotovyPrepis(await api('/' + b.dataset.id)); } catch (err) { chybaPrepisu(err.message); }
});
$('otevritPrepis').addEventListener('click', () => {
  chybaPrepisu('');
  $('prepisHeslo').value = heslo();
  if (!sledovanaUloha) { $('prepisZadani').hidden = false; $('prepisPrubeh').hidden = true; }
  $('prepis').showModal();
  nactiSeznamPrepisu();
});
$('prepisZavrit').addEventListener('click', () => $('prepis').close());
$('prepisZavrit2').addEventListener('click', () => $('prepis').close());
$('prepisHeslo').addEventListener('change', (e) => localStorage.setItem('akordy-heslo', e.target.value));
$('prepisStart').addEventListener('click', async () => {
  chybaPrepisu('');
  const url = $('prepisUrl').value.trim(), soubor = $('prepisSoubor').files[0];
  const nazev = $('prepisNazev').value.trim(), jazyk = $('prepisJazyk').value;
  if (!url && !soubor) return chybaPrepisu('Vlož odkaz, nebo vyber soubor.');
  $('prepisStart').disabled = true;
  try {
    const d = soubor
      ? await api('', { method: 'POST', body: soubor, headers: { 'Content-Type': soubor.type || 'application/octet-stream', 'X-Nazev': encodeURIComponent(nazev || soubor.name), 'X-Jazyk': jazyk } })
      : await api('', { method: 'POST', body: JSON.stringify({ url, nazev, jazyk }), headers: { 'Content-Type': 'application/json' } });
    ukazPrubeh({ krok: 've frontě', poradi: d.poradi, nazev, url });
    sleduj(d.id);
  } catch (e) { chybaPrepisu(e.message); }
  $('prepisStart').disabled = false;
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
