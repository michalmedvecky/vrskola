// Odpověď psaná tužkou (nebo prstem) na jednu širokou plochu, víc číslic vedle sebe.
// Tahy se rozdělí na číslice podle toho, jak se překrývají vodorovně, a každá skupina se přečte
// sítí z Dukátů a dostihů (../dostihy/cislice.js). Nejisté čtení nabídne možnosti a nic se nepočítá jako chyba.
// Druhá možnost je číselná klávesnice. Klávesnice počítače funguje vždycky.
import { rozpoznej, ulozVzorek } from '../dostihy/cislice.js';

export const h = (tag, attrs = {}, ...deti) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const d of deti.flat()) if (d != null) e.append(d);
  return e;
};

// ---------- rozdělení tahů na číslice ----------
// tahy: [[ [x,y], … ], …] → skupiny tahů zleva doprava
export function rozdelNaCislice(tahy) {
  const info = tahy.filter((t) => t.length).map((t, i) => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of t) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return { t, i, x0, x1, y0, y1 };
  });
  if (!info.length) return [];
  const vyska = Math.max(...info.map((s) => s.y1)) - Math.min(...info.map((s) => s.y0)) || 1;
  const minSirka = Math.max(8, vyska * 0.12); // svislá čárka jedničky je skoro bez šířky
  const rozsah = (s) => { const c = (s.x0 + s.x1) / 2, w = Math.max(s.x1 - s.x0, minSirka); return [c - w / 2, c + w / 2]; };
  const skupiny = []; // { x0, x1, tahy: [info] }
  for (const s of [...info].sort((a, b) => a.x0 - b.x0)) {
    const [a, b] = rozsah(s);
    let nej = null, nejPrekryv = 0;
    for (const g of skupiny) {
      const prekryv = Math.min(b, g.x1) - Math.max(a, g.x0);
      const pomer = prekryv / Math.min(b - a, g.x1 - g.x0);
      if (pomer > 0.35 && pomer > nejPrekryv) { nej = g; nejPrekryv = pomer; }
    }
    if (nej) { nej.tahy.push(s); nej.x0 = Math.min(nej.x0, a); nej.x1 = Math.max(nej.x1, b); }
    else skupiny.push({ x0: a, x1: b, tahy: [s] });
  }
  return skupiny.sort((p, q) => p.x0 - q.x0).map((g) => g.tahy.sort((p, q) => p.i - q.i).map((s) => s.t));
}

// číslo z možností: každá číslice [{c, p}] → až `kolik` nejpravděpodobnějších čísel
export function moznaCisla(cteni, kolik = 4) {
  let kombinace = [{ s: '', p: 1 }];
  for (const c of cteni) {
    const moz = c.poradi.filter((x, i) => i === 0 || x.p >= 0.06).slice(0, 3);
    const dalsi = [];
    for (const k of kombinace) for (const m of moz) dalsi.push({ s: k.s + m.c, p: k.p * m.p });
    kombinace = dalsi.sort((a, b) => b.p - a.p).slice(0, 12);
  }
  return kombinace.filter((k) => !(k.s.length > 1 && k.s[0] === '0')).slice(0, kolik);
}

// ---------- psací plocha ----------
// naOdpoved({ cislo, cteni, konecPsani }) – konecPsani = performance.now() při posledním zvednutí tužky
let videnaTuzka = false;
export function psaciPlocha(naOdpoved, { cekani = 1000, zvukKlik = () => {} } = {}) {
  const obal = h('div', { class: 'psani' });
  const stav = h('div', { class: 'psani-stav' }, 'Napiš výsledek ✏️');
  const cv = h('canvas', { class: 'psaci-plocha' });
  const volby = h('div', { class: 'psani-volby' });
  volby.hidden = true;
  const tl = h('div', { class: 'psani-tlacitka' },
    h('button', { class: 'tl', onclick: () => { smaz(); stav.textContent = 'Napiš výsledek ✏️'; } }, '🧽 Smazat'),
    h('button', { class: 'tl ok', onclick: () => { if (tahy.length) { clearTimeout(casovac); vyhodnot(); } } }, 'Hotovo ✓'));
  obal.append(h('div', { class: 'psani-list' }, cv, volby), h('div', { class: 'psani-spodek' }, stav, tl));

  let tahy = [], tah = null, casovac = 0, dpr = 1, ukazujeVolby = false, konecPsani = 0, zamceno = false;
  const g = cv.getContext('2d');
  const prekresli = () => {
    const w = cv.clientWidth, v = cv.clientHeight;
    if (!w || !v) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(v * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(v * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, v);
    g.strokeStyle = '#cfe0f0'; g.lineWidth = 2; g.setLineDash([8, 8]);
    g.beginPath(); g.moveTo(14, v * 0.84); g.lineTo(w - 14, v * 0.84); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#1f3a93'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = Math.max(5, v / 26);
    for (const t of tahy) {
      g.beginPath(); t.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (t.length === 1) g.lineTo(t[0][0] + 0.1, t[0][1]);
      g.stroke();
    }
  };
  const smaz = () => { clearTimeout(casovac); tahy = []; tah = null; skryjVolby(); prekresli(); };
  const skryjVolby = () => { ukazujeVolby = false; volby.hidden = true; volby.innerHTML = ''; };
  const odevzdej = (cislo, cteni) => {
    zamceno = true;
    naOdpoved({ cislo, cteni, konecPsani });
  };
  const vyhodnot = () => {
    if (zamceno) return;
    const skupiny = rozdelNaCislice(tahy);
    const cteni = skupiny.map((s) => rozpoznej(s)).filter(Boolean);
    if (!cteni.length) { smaz(); return; }
    const cislo = cteni.map((c) => c.cislice).join('');
    if (cteni.every((c) => c.jistota >= 0.8) && !(cislo.length > 1 && cislo[0] === '0')) { odevzdej(cislo, cteni); return; }
    // nejisté čtení: nabídnout možnosti
    const moz = moznaCisla(cteni);
    ukazujeVolby = true;
    volby.innerHTML = '';
    volby.append(h('div', { class: 'psani-otazka' }, 'Co jsi napsal(a)?'));
    const rada = h('div', { class: 'psani-moznosti' });
    for (const m of moz) {
      rada.append(h('button', { class: 'tl moznost', onclick: () => {
        zvukKlik();
        m.s.split('').forEach((c, i) => { if (c !== cteni[i].cislice || cteni[i].jistota < 0.8) ulozVzorek(Number(c), cteni[i].rysy); });
        odevzdej(m.s, cteni);
      } }, m.s));
    }
    rada.append(h('button', { class: 'tl znovu', onclick: () => { smaz(); stav.textContent = 'Napiš to znovu, větší a s mezerou ✏️'; } }, '✏️ Znovu'));
    volby.append(rada);
    volby.hidden = false;
  };

  const bod = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', (e) => {
    if (zamceno) return;
    if (e.pointerType === 'pen') videnaTuzka = true;
    else if (e.pointerType === 'touch' && videnaTuzka) return; // dlaň položená na tabletu
    e.preventDefault();
    if (ukazujeVolby) { tahy = []; skryjVolby(); }
    clearTimeout(casovac);
    cv.setPointerCapture?.(e.pointerId);
    tah = { id: e.pointerId, body: [bod(e)] };
    tahy.push(tah.body);
    prekresli();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!tah || e.pointerId !== tah.id) return;
    const evs = e.getCoalescedEvents?.() || [e];
    for (const x of evs) tah.body.push(bod(x));
    prekresli();
  });
  const zvednuti = (e) => {
    if (!tah || e.pointerId !== tah.id) return;
    tah = null;
    konecPsani = performance.now();
    clearTimeout(casovac);
    casovac = setTimeout(vyhodnot, cekani);
  };
  cv.addEventListener('pointerup', zvednuti);
  cv.addEventListener('pointercancel', zvednuti);
  new ResizeObserver(() => prekresli()).observe(cv);
  obal._psani = { tahy: () => tahy, nastavTahy: (t) => { tahy = t; konecPsani = performance.now(); prekresli(); }, vyhodnot };
  obal.odemkni = () => { zamceno = false; smaz(); stav.textContent = 'Napiš výsledek ✏️'; };
  obal.zprava = (t) => { stav.innerHTML = t; };
  return obal;
}

// ---------- číselná klávesnice ----------
export function klavesnice(naOdpoved, { zvukKlik = () => {} } = {}) {
  const obal = h('div', { class: 'klav' });
  const displej = h('div', { class: 'klav-displej' }, '');
  const k = h('div', { class: 'klavesnice' });
  let text = '', zamceno = false;
  const ukaz = () => { displej.textContent = text || ' '; };
  const stisk = (c) => {
    if (zamceno) return;
    zvukKlik();
    if (c === '⌫') text = text.slice(0, -1);
    else if (c === 'OK') { if (text) { zamceno = true; naOdpoved({ cislo: text, cteni: null, konecPsani: performance.now() }); } return; }
    else if (text.length < 3) text += c;
    ukaz();
  };
  for (const c of ['7', '8', '9', '4', '5', '6', '1', '2', '3', '⌫', '0', 'OK']) {
    k.append(h('button', { class: 'tl klavesa' + (c === 'OK' ? ' ok' : ''), onclick: () => stisk(c) }, c));
  }
  obal.append(displej, k);
  obal.stisk = stisk;
  obal.odemkni = () => { zamceno = false; text = ''; ukaz(); };
  obal.zprava = () => {};
  ukaz();
  return obal;
}

// klávesnice počítače: číslice + Enter; funguje u obou vstupů (u psaní napíše číslo rovnou)
export function klavesyPocitace(prvek, naOdpoved) {
  let text = '';
  const kl = (e) => {
    if (!prvek.isConnected) { removeEventListener('keydown', kl); return; }
    if (prvek.stisk) { if (/^[0-9]$/.test(e.key)) prvek.stisk(e.key); else if (e.key === 'Enter') prvek.stisk('OK'); else if (e.key === 'Backspace') prvek.stisk('⌫'); return; }
    if (/^[0-9]$/.test(e.key) && text.length < 3) { text += e.key; prvek.zprava(`Píšeš: <b>${text}</b> (Enter)`); }
    else if (e.key === 'Backspace') { text = text.slice(0, -1); prvek.zprava(`Píšeš: <b>${text}</b>`); }
    else if (e.key === 'Enter' && text) { const t = text; text = ''; naOdpoved({ cislo: t, cteni: null, konecPsani: performance.now() }); }
  };
  addEventListener('keydown', kl);
}
