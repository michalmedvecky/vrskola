// Ďalšie poschodia Kockovej hory: Hodiny, Eurá a Tvary (učivo 1. triedy).
import { h, zatras, nahodne, cislo, zamiesaj, cakaj, tukni, blikaj, registruj } from './stanice.js';
import { zvuk, povedz, pochvala, skusZnova } from './zvuk.js';
import { cislicovnica } from './hora.js';

const n = (x) => 'n' + x;
// len pre automatické testy (window.__kockyTest): správna odpoveď aktuálnej úlohy
const T = (o) => { if (window.__kockyTest) window.__kockyTest.bonus = o; };
const svg = (sirka, vyska, obsah, cls) => { const t = document.createElement('template'); t.innerHTML = `<svg class="${cls}" viewBox="0 0 ${sirka} ${vyska}">${obsah}</svg>`; return t.content.firstChild; };

// ======================================================================
// HODINY
// ======================================================================
export const cas = (hod, min) => ({ hod, min });
const textCasu = ({ hod, min }) => `${hod}:${min ? '30' : '00'}`;
const hlasCasu = ({ hod, min }) => (min ? 'pol_' : 'hod_') + hod;
// ciferník: malá ručička ukazuje hodiny, veľká minúty
function cifernik(c, cls = 'cifernik') {
  const cisla = Array.from({ length: 12 }, (_, i) => {
    const u = ((i + 1) / 12) * Math.PI * 2;
    return `<text x="${50 + Math.sin(u) * 37}" y="${50 - Math.cos(u) * 37 + 4.5}" text-anchor="middle" font-size="12" font-weight="900" fill="#3a2a1a">${i + 1}</text>`;
  }).join('');
  const ciarky = Array.from({ length: 60 }, (_, i) => `<rect x="49.4" y="4" width="1.2" height="${i % 5 ? 2.5 : 4.5}" fill="#3a2a1a" transform="rotate(${i * 6} 50 50)"/>`).join('');
  const el = svg(100, 100, `<circle cx="50" cy="50" r="48" fill="#8a5a32"/><circle cx="50" cy="50" r="44" fill="#fff7e6"/>${ciarky}${cisla}
    <g class="rucicka-hod"><rect x="47" y="24" width="6" height="28" rx="3" fill="#2b3440"/></g>
    <g class="rucicka-min"><rect x="48.4" y="10" width="3.2" height="42" rx="1.6" fill="#e53935"/></g>
    <circle cx="50" cy="50" r="4" fill="#2b3440"/>`, cls);
  nastavCifernik(el, c);
  return el;
}
function nastavCifernik(el, { hod, min }) {
  el.querySelector('.rucicka-hod').setAttribute('transform', `rotate(${(hod % 12) * 30 + (min ? 15 : 0)} 50 50)`);
  el.querySelector('.rucicka-min').setAttribute('transform', `rotate(${min * 6} 50 50)`);
}
const nahodnyCas = (pol) => cas(cislo(1, 12), pol && Math.random() < 0.6 ? 30 : 0);
const rovnakyCas = (a, b) => a.hod === b.hod && a.min === b.min;

// Koľko je hodín? (ciferník → vyber digitálny čas)
function citajUloha(el, api, { pol }) {
  return new Promise((hotovo) => {
    const c = nahodnyCas(pol);
    const moznosti = [c];
    while (moznosti.length < 3) {
      const z = Math.random() < 0.5 ? cas((c.hod % 12) + 1, c.min) : nahodnyCas(pol);
      if (!moznosti.some((m) => rovnakyCas(m, z))) moznosti.push(z);
    }
    let chyby = 0;
    const tl = h('div', 'cas-moznosti');
    for (const m of zamiesaj(moznosti)) {
      const b = h('button', 'cislo-tl cas-tl', { 'aria-label': textCasu(m) }, textCasu(m));
      b.dataset.ok = rovnakyCas(m, c) ? '1' : '';
      tukni(b, async () => {
        if (tl.classList.contains('zamknute') || b.classList.contains('vyrad')) return;
        tl.classList.add('zamknute');
        if (b.dataset.ok) {
          b.classList.add('spravne'); zvuk.dobre(); if (!chyby) api.vykon('hodiny_ok');
          await povedz([hlasCasu(c), pochvala()]); hotovo(chyby); return;
        }
        chyby++; zvuk.zle(); zatras(b); b.classList.add('vyrad');
        await povedz(['hodinyMala', ...(c.min ? ['hodinyPol'] : ['hodinyVelka'])]);
        if (chyby >= 2) tl.querySelector('[data-ok="1"]')?.classList.add('blika');
        tl.classList.remove('zamknute');
      });
      tl.append(b);
    }
    el.append(h('div', 'hodiny-plocha', {}, cifernik(c), tl));
    T({ typ: 'citaj' });
    api.opakuj(['hodinyKolko']);
  });
}

// Nastav hodiny (šípkami posúva ručičky)
function nastavUloha(el, api, { pol }) {
  return new Promise((hotovo) => {
    const c = nahodnyCas(pol);
    let t = cas(12, 0), chyby = 0;
    const cf = cifernik(t, 'cifernik velky');
    const posun = (o) => {
      let polhodiny = ((t.hod % 12) * 2 + (t.min ? 1 : 0) + o + 24) % 24;
      if (!pol) polhodiny = ((t.hod % 12) * 2 + o * 2 + 24) % 24;
      t = cas(Math.floor(polhodiny / 2) || 12, polhodiny % 2 ? 30 : 0);
      nastavCifernik(cf, t); zvuk.klik();
    };
    const vlavo = h('button', 'cislo-tl', { 'aria-label': 'Späť' }, '⟲'), vpravo = h('button', 'cislo-tl', { 'aria-label': 'Dopredu' }, '⟳');
    const ok = h('button', 'fajka', { 'aria-label': 'Hotovo' }, '✔');
    tukni(vlavo, () => posun(-1)); tukni(vpravo, () => posun(1));
    tukni(ok, async () => {
      if (ok.disabled) return;
      ok.disabled = true;
      if (rovnakyCas(t, c)) { zvuk.dobre(); if (!chyby) api.vykon('hodiny_ok'); await povedz([hlasCasu(c), pochvala()]); hotovo(chyby); return; }
      chyby++; zvuk.zle(); zatras(cf);
      if (chyby >= 2) { await povedz(['pozriPreco']); t = c; nastavCifernik(cf, c); await povedz([hlasCasu(c), c.min ? 'hodinyPol' : 'hodinyVelka']); hotovo(chyby); return; }
      await povedz(['zle1', 'hodinyMala']);
      ok.disabled = false;
    });
    el.append(h('div', 'hodiny-plocha', {}, h('div', 'cas-zadanie', {}, h('b', '', {}, textCasu(c))), cf, h('div', 'cas-ovladanie', {}, vlavo, vpravo, ok)));
    T({ typ: 'nastav', ciel: textCasu(c), teraz: () => textCasu(t) });
    api.opakuj(['hodinyNastav', hlasCasu(c)]);
  });
}

const HODINY_UROVNE = {
  1: [['citaj', { pol: false }]],
  2: [['citaj', { pol: false }], ['nastav', { pol: false }]],
  3: [['nastav', { pol: false }], ['citaj', { pol: true }]],
  4: [['citaj', { pol: true }], ['nastav', { pol: true }]],
  5: [['nastav', { pol: true }], ['citaj', { pol: true }]],
};

// ======================================================================
// EURÁ
// ======================================================================
const PENIAZE = {
  1: { druh: 'minca', farba: '#d8dde3', okraj: '#c9a227' },
  2: { druh: 'minca', farba: '#e9c94a', okraj: '#c9ccd2' },
  5: { druh: 'bankovka', farba: '#9aa7a0' },
  10: { druh: 'bankovka', farba: '#e57373' },
  20: { druh: 'bankovka', farba: '#64a0e8' },
};
export function peniaz(h2, cls = '') {
  const p = PENIAZE[h2];
  if (p.druh === 'minca') {
    return svg(60, 60, `<circle cx="30" cy="30" r="28" fill="${p.okraj}"/><circle cx="30" cy="30" r="20" fill="${p.farba}"/>
      <text x="30" y="37" text-anchor="middle" font-size="20" font-weight="900" fill="#3a2a1a">${h2}€</text>`, 'peniaz minca ' + cls);
  }
  return svg(110, 60, `<rect x="2" y="2" width="106" height="56" rx="6" fill="${p.farba}" stroke="rgba(0,0,0,.25)" stroke-width="3"/>
    <rect x="10" y="10" width="34" height="40" rx="4" fill="rgba(255,255,255,.35)"/>
    <text x="76" y="40" text-anchor="middle" font-size="26" font-weight="900" fill="#fff" stroke="rgba(0,0,0,.35)" stroke-width="1">${h2} €</text>`, 'peniaz bankovka ' + cls);
}
function nahodnaSuma(druhy, max) {
  const out = []; let s = 0;
  const pocet = cislo(2, Math.min(6, max));
  for (let i = 0; i < pocet; i++) { const m = druhy.filter((d) => s + d <= max); if (!m.length) break; const d = nahodne(m); out.push(d); s += d; }
  return out.sort((a, b) => b - a);
}
// nahlas spočíta peniaze jeden po druhom
async function spocitajNahlas(prvky, hodnoty) {
  let s = 0;
  for (let i = 0; i < prvky.length; i++) { s += hodnoty[i]; prvky[i].classList.add('svieti'); await povedz(n(s)); }
  await povedz(['spoluJe', n(s), 'eur']);
  prvky.forEach((p) => p.classList.remove('svieti'));
}

function spocitajEuraUloha(el, api, { druhy, max }) {
  return new Promise((hotovo) => {
    const hod = nahodnaSuma(druhy, max), suma = hod.reduce((a, b) => a + b, 0);
    let chyby = 0;
    const prvky = hod.map((v) => peniaz(v));
    const displej = h('div', 'displej');
    const klav = cislicovnica(displej, async (v) => {
      klav.el.classList.add('zamknute');
      if (v === suma) { displej.classList.add('spravne'); zvuk.dobre(); if (!chyby) api.vykon('eura_ok'); await povedz([pochvala()]); await spocitajNahlas(prvky, hod); hotovo(chyby); return; }
      chyby++; zvuk.zle(); zatras(displej);
      if (chyby >= 2) { await povedz('pozriPreco'); klav.ukaz(suma); displej.classList.add('ukazane'); await spocitajNahlas(prvky, hod); hotovo(chyby); return; }
      await povedz(skusZnova()); klav.vymaz(); klav.el.classList.remove('zamknute');
    });
    el.append(h('div', 'eura-plocha', {}, h('div', 'penazenka', {}, prvky), h('div', 'rovnica', {}, displej, h('span', 'znamienko', {}, '€')), klav.el));
    T({ typ: 'cislo', v: suma });
    api.opakuj(['euraKolko']);
  });
}

function zaplatUloha(el, api, { druhy, max }) {
  return new Promise((hotovo) => {
    const N = cislo(Math.min(3, max), max);
    let chyby = 0;
    const pult = h('div', 'pult');
    const vybrane = [];
    const ok = h('button', 'fajka', { 'aria-label': 'Hotovo' }, '✔');
    const pokladna = h('div', 'pokladna');
    for (const d of druhy) {
      const b = h('button', 'peniaz-tl', { 'aria-label': d + ' eur' }, peniaz(d));
      tukni(b, () => {
        if (vybrane.reduce((a, x) => a + x.v, 0) >= 40) { zatras(pult); return; }
        const p = peniaz(d, 'pada'); const z = { v: d, el: p }; vybrane.push(z); zvuk.cink();
        tukni(p, () => { vybrane.splice(vybrane.indexOf(z), 1); p.remove(); zvuk.zober(); });
        pult.append(p);
      });
      pokladna.append(b);
    }
    tukni(ok, async () => {
      if (ok.disabled) return;
      const s = vybrane.reduce((a, x) => a + x.v, 0);
      if (!vybrane.length) { zatras(pult); return; }
      ok.disabled = true;
      if (s === N) { zvuk.dobre(); if (!chyby) api.vykon('eura_ok'); await spocitajNahlas(vybrane.map((x) => x.el), vybrane.map((x) => x.v)); await povedz(pochvala()); hotovo(chyby); return; }
      chyby++; zvuk.zle(); zatras(pult);
      await spocitajNahlas(vybrane.map((x) => x.el), vybrane.map((x) => x.v));
      await povedz(['potrebujeme', n(N), 'eur']);
      ok.disabled = false;
    });
    el.append(h('div', 'eura-plocha', {},
      h('div', 'cena', {}, h('span', 'cena-vec', {}, nahodne(['🍦', '🧸', '🎈', '🍎', '📘', '🚗', '⚽', '🧁'])), h('b', '', {}, `${N} €`)),
      h('div', 'pult-obal', {}, pult, ok), pokladna));
    T({ typ: 'zaplat', N, druhy });
    api.opakuj(['euraZaplat', n(N), 'eur']);
  });
}

function viacEurUloha(el, api, { druhy, max }) {
  return new Promise((hotovo) => {
    let a, b2;
    do { a = nahodnaSuma(druhy, max); b2 = nahodnaSuma(druhy, max); } while (a.reduce((x, y) => x + y, 0) === b2.reduce((x, y) => x + y, 0));
    const sumy = [a, b2].map((x) => x.reduce((p, q) => p + q, 0));
    const viac = sumy[0] > sumy[1] ? 0 : 1;
    let chyby = 0;
    const penazenky = [a, b2].map((hod, i) => {
      const prvky = hod.map((v) => peniaz(v));
      const b = h('button', 'penazenka penazenka-tl', { 'aria-label': 'peňaženka ' + (i + 1) }, prvky);
      tukni(b, async () => {
        if (obal.classList.contains('zamknute')) return;
        obal.classList.add('zamknute');
        if (i === viac) { b.classList.add('spravne'); zvuk.dobre(); if (!chyby) api.vykon('eura_ok'); }
        else { chyby++; zvuk.zle(); zatras(b); }
        for (const [j, p] of penazenky.entries()) await spocitajNahlas(p.prvky, [a, b2][j]);
        await povedz(i === viac ? pochvala() : skusZnova());
        if (i === viac || chyby >= 2) { hotovo(chyby); return; }
        obal.classList.remove('zamknute');
      });
      return { b, prvky };
    });
    const obal = h('div', 'penazenky', {}, penazenky.map((p) => p.b));
    el.append(h('div', 'eura-plocha', {}, obal));
    T({ typ: 'viac', i: viac });
    api.opakuj(['euraViac']);
  });
}

const EURA_UROVNE = {
  1: [['spocitaj', { druhy: [1], max: 6 }]],
  2: [['spocitaj', { druhy: [1, 2], max: 10 }], ['zaplat', { druhy: [1, 2], max: 6 }]],
  3: [['zaplat', { druhy: [1, 2], max: 10 }], ['spocitaj', { druhy: [1, 2, 5], max: 15 }], ['viac', { druhy: [1, 2], max: 10 }]],
  4: [['spocitaj', { druhy: [1, 2, 5, 10], max: 20 }], ['zaplat', { druhy: [1, 2, 5], max: 15 }], ['viac', { druhy: [1, 2, 5], max: 20 }]],
  5: [['zaplat', { druhy: [1, 2, 5, 10], max: 20 }], ['spocitaj', { druhy: [1, 2, 5, 10, 20], max: 20 }], ['viac', { druhy: [1, 2, 5, 10], max: 20 }]],
};

// ======================================================================
// TVARY
// ======================================================================
const FARBY_T = ['#e53935', '#1e6fe0', '#fdd835', '#43b02a', '#9b59d6', '#ff8f1f'];
const ROVINNE = {
  kruh: () => '<circle cx="50" cy="50" r="40"/>',
  stvorec: () => '<rect x="14" y="14" width="72" height="72"/>',
  trojuholnik: () => (Math.random() < 0.5 ? '<polygon points="50,8 94,88 6,88"/>' : '<polygon points="12,12 90,50 12,88"/>'),
  obdlznik: () => (Math.random() < 0.5 ? '<rect x="6" y="28" width="88" height="44"/>' : '<rect x="28" y="6" width="44" height="88"/>'),
};
const TELESA = {
  kocka: (f) => `<polygon points="20,35 50,20 80,35 50,50" fill="${f}" opacity=".75"/><polygon points="20,35 50,50 50,88 20,73" fill="${f}"/><polygon points="50,50 80,35 80,73 50,88" fill="${f}" opacity=".6"/>`,
  gula: (f) => `<circle cx="50" cy="52" r="36" fill="${f}"/><ellipse cx="38" cy="38" rx="11" ry="8" fill="#fff" opacity=".55"/>`,
  valec: (f) => `<rect x="22" y="22" width="56" height="58" fill="${f}" opacity=".85"/><ellipse cx="50" cy="80" rx="28" ry="10" fill="${f}" opacity=".85"/><ellipse cx="50" cy="22" rx="28" ry="10" fill="${f}" opacity=".55" stroke="rgba(0,0,0,.3)" stroke-width="2"/>`,
  kvader: (f) => `<polygon points="10,40 60,26 90,36 40,50" fill="${f}" opacity=".75"/><polygon points="10,40 40,50 40,82 10,72" fill="${f}"/><polygon points="40,50 90,36 90,68 40,82" fill="${f}" opacity=".6"/>`,
};
function tvarSvg(typ, f, otoc = 0) {
  if (TELESA[typ]) return svg(100, 100, TELESA[typ](f), 'tvar-obr');
  const skala = 0.65 + Math.random() * 0.35;
  return svg(100, 100, `<g fill="${f}" stroke="rgba(0,0,0,.35)" stroke-width="4" transform="rotate(${otoc} 50 50) translate(${50 - 50 * skala} ${50 - 50 * skala}) scale(${skala})">${ROVINNE[typ]()}</g>`, 'tvar-obr');
}

function najdiTvarUloha(el, api, { typy, otocene }) {
  return new Promise((hotovo) => {
    const ciel = nahodne(typy), kolko = cislo(3, 4);
    const ine = typy.filter((t) => t !== ciel);
    const zoznam = zamiesaj([...Array(kolko).fill(ciel), ...Array.from({ length: 12 - kolko }, () => nahodne(ine))]);
    let najdene = 0, chyby = 0;
    const mriezka = h('div', 'tvary-mriezka');
    for (const t of zoznam) {
      const b = h('button', 'tvar-karta', { 'aria-label': t }, tvarSvg(t, nahodne(FARBY_T), otocene && !TELESA[t] ? nahodne([0, 20, 45, 70, 110]) : 0));
      b.dataset.t = t;
      tukni(b, async () => {
        if (b.classList.contains('najdeny')) return;
        if (t === ciel) {
          b.classList.add('najdeny'); zvuk.cink();
          sloty.children[najdene]?.classList.add('plny');
          if (++najdene === kolko) { zvuk.dobre(); if (!chyby) api.vykon('tvary_ok'); await povedz(pochvala()); hotovo(chyby); }
          return;
        }
        chyby++; zvuk.zle(); zatras(b);
        await povedz(['toJe', 't_' + t]);
        if (chyby >= 2) mriezka.querySelectorAll(`.tvar-karta:not(.najdeny)[data-t="${ciel}"]`).forEach((x) => blikaj(x));
      });
      mriezka.append(b);
    }
    // čo hľadáme: sivý vzor + toľko prázdnych políčok, koľko ich treba nájsť
    const sloty = h('div', 'tvar-sloty', {}, Array.from({ length: kolko }, () => h('span', 'tvar-slot')));
    const vzor = h('div', 'tvar-hladam', {}, h('div', 'tvar-ciel', {}, tvarSvg(ciel, '#d9d9d9')), sloty);
    el.append(h('div', 'tvary-plocha', {}, vzor, mriezka));
    T({ typ: 'najdi', ciel });
    api.opakuj(['najdi_' + ciel]);
  });
}

function kolkoTvarovUloha(el, api) {
  return new Promise((hotovo) => {
    const typy = ['kruh', 'stvorec', 'trojuholnik', 'obdlznik'];
    const ciel = nahodne(typy), kolko = cislo(2, 7);
    const zoznam = zamiesaj([...Array(kolko).fill(ciel), ...Array.from({ length: cislo(5, 8) }, () => nahodne(typy.filter((t) => t !== ciel)))]);
    let chyby = 0;
    const obr = h('div', 'tvary-obraz', {}, zoznam.map((t) => { const e = h('div', 'tvar-maly', {}, tvarSvg(t, nahodne(FARBY_T), nahodne([0, 15, 30, 60]))); e.dataset.t = t; return e; }));
    const displej = h('div', 'displej');
    const spocitaj = async () => { let i = 0; for (const e of obr.querySelectorAll(`[data-t="${ciel}"]`)) { e.classList.add('svieti'); await povedz(n(++i)); } };
    const klav = cislicovnica(displej, async (v) => {
      klav.el.classList.add('zamknute');
      if (v === kolko) { displej.classList.add('spravne'); zvuk.dobre(); if (!chyby) api.vykon('tvary_ok'); await spocitaj(); await povedz(pochvala()); hotovo(chyby); return; }
      chyby++; zvuk.zle(); zatras(displej);
      if (chyby >= 2) { klav.ukaz(kolko); displej.classList.add('ukazane'); await spocitaj(); hotovo(chyby); return; }
      await povedz(skusZnova()); klav.vymaz(); klav.el.classList.remove('zamknute');
    }, 1);
    el.append(h('div', 'tvary-plocha', {}, obr, h('div', 'rovnica', {}, h('div', 'tvar-ciel', {}, tvarSvg(ciel, '#ffd23f')), h('span', 'znamienko', {}, '='), displej), klav.el));
    T({ typ: 'cislo', v: kolko });
    api.opakuj(['kolkoTvarov', 't_' + ciel]);
  });
}

const TVARY_UROVNE = {
  1: [['najdi', { typy: ['kruh', 'stvorec', 'trojuholnik'] }]],
  2: [['najdi', { typy: ['kruh', 'stvorec', 'trojuholnik', 'obdlznik'] }]],
  3: [['najdi', { typy: ['kruh', 'stvorec', 'trojuholnik', 'obdlznik'], otocene: true }], ['kolko']],
  4: [['najdi', { typy: ['kocka', 'gula', 'valec', 'kvader'] }], ['najdi', { typy: ['stvorec', 'obdlznik', 'trojuholnik'], otocene: true }], ['kolko']],
  5: [['kolko'], ['najdi', { typy: ['kocka', 'gula', 'valec', 'kvader'] }], ['najdi', { typy: ['kruh', 'stvorec', 'trojuholnik', 'obdlznik'], otocene: true }]],
};

registruj('hodiny', { uroven: HODINY_UROVNE, intro: 'hodinyIntro', ulohy: { citaj: citajUloha, nastav: nastavUloha } });
registruj('eura', { uroven: EURA_UROVNE, intro: 'euraIntro', ulohy: { spocitaj: spocitajEuraUloha, zaplat: zaplatUloha, viac: viacEurUloha } });
registruj('tvary', { uroven: TVARY_UROVNE, intro: 'tvaryIntro', ulohy: { najdi: najdiTvarUloha, kolko: kolkoTvarovUloha } });

