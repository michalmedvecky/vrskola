// Kocková hora: poschodia s učivom prvej triedy (počítanie do 20, čítanie krátkych slov, rady, bludiská).
// Každé poschodie je „miesto“ ako stanica ostrova: kolo úloh, úrovne 1–5 (bludisko 1–8), odmena v kockách.
// Dieťa najprv samo vyrieši, až potom hra ukáže, prečo je to tak (desiatkové rámčeky, hláskovanie, opakujúci sa kúsok).
import { h, zatras, kubkoSVG, nahodne, cislo, zamiesaj, cakaj, tukni, blikaj, kocka, registruj } from './stanice.js';
import { texturaURL } from './textury.js';
import { zvuk, povedz, pochvala, skusZnova } from './zvuk.js';
import { CITANIE, FARBY, PODOBNE } from './data.js';
import { bludiskoUloha, BLUDISKO_UROVNE } from './bludisko.js';
import './bonus.js';

export const HORA = [
  { id: 'pocty', ikona: '🔢', nazov: 'Počítaj sám', popis: 'sčítanie a odčítanie do 20, chýbajúce číslo, porovnávanie' },
  { id: 'zila', ikona: '💎', nazov: 'Diamantová žila', popis: 'počet predmetov, dvojice do 10' },
  { id: 'slova', ikona: '🔤', nazov: 'Písmenková žila', popis: 'skladanie krátkych slov z písmen' },
  { id: 'rady', ikona: '🔷', nazov: 'Čo bude ďalej', popis: 'opakujúce sa a rastúce rady' },
  { id: 'hodiny', ikona: '⏰', nazov: 'Hodiny', popis: 'celé hodiny a pol, čítanie aj nastavenie ručičiek' },
  { id: 'eura', ikona: '💶', nazov: 'Eurá', popis: 'mince a bankovky do 20 €, zaplatiť presne, kde je viac' },
  { id: 'tvary', ikona: '🔺', nazov: 'Tvary', popis: 'kruh, štvorec, trojuholník, obdĺžnik, telesá, počet tvarov' },
  { id: 'bludisko', ikona: '🌀', nazov: 'Bludiská v bani', popis: 'kľúče, páky, diamanty, tma (úrovne 1–8)' },
];
const n = (x) => 'n' + x;

// ---------- baník: postavička s krumpáčom, ktorá dobehne ku kocke a vykope ju ----------
function banik(obal) {
  const el = h('div', 'banik', {}, kubkoSVG('banik-postava'), h('span', 'krumpac', {}, '⛏️'));
  obal.append(el);
  let x = 0, y = 0;
  const choď = (nx, ny, ms = 350) => { el.style.transition = `transform ${ms}ms ease-in-out`; el.style.transform = `translate(${nx}px, ${ny}px)`; x = nx; y = ny; return cakaj(ms); };
  return {
    el,
    domov() { const r = obal.getBoundingClientRect(); return choď(8, r.height - el.offsetHeight - 8, 10); },
    async kopni(ciel) {
      const r = obal.getBoundingClientRect(), c = ciel.getBoundingClientRect();
      const nx = c.left - r.left - el.offsetWidth * 0.55, ny = c.top - r.top + c.height - el.offsetHeight;
      el.classList.add('ide'); await choď(Math.max(0, nx), Math.max(0, ny), 260 + Math.min(500, Math.hypot(nx - x, ny - y))); el.classList.remove('ide');
      for (let i = 0; i < 2; i++) { el.classList.remove('udri'); void el.offsetWidth; el.classList.add('udri'); zvuk.uder(); ciel.classList.add('prask'); await cakaj(230); }
      el.classList.remove('udri'); zvuk.rozbi(); ciel.classList.add('prec');
      await cakaj(200);
    },
  };
}

// ======================================================================
// POČÍTAJ SÁM
// ======================================================================
// Tlačidlá 0–9: dieťa výsledok naťuká samo (1 alebo 2 cifry).
export function cislicovnica(displej, onOk, max = 2) {
  let txt = '';
  const kresli = () => { displej.textContent = txt || '?'; displej.classList.toggle('prazdny', !txt); };
  const klaves = h('div', 'klavesy');
  const tl = (t, cls, fn, label) => { const b = h('button', 'klaves ' + cls, { 'aria-label': label || t }, t); tukni(b, fn); klaves.append(b); return b; };
  const cifra = (d) => tl(String(d), '', () => {
    if (txt.length >= max) { zatras(displej); return; }
    txt = (txt === '0' ? '' : txt) + d; zvuk.klik(); kresli();
    const v = Number(txt); if (v <= 20) povedz(n(v));
  });
  [1, 2, 3, 4, 5].forEach(cifra);
  tl('⌫', 'zmaz', () => { txt = txt.slice(0, -1); zvuk.zober(); kresli(); }, 'Zmaž');
  [6, 7, 8, 9, 0].forEach(cifra);
  tl('✔', 'ok', () => { if (!txt) { zatras(displej); return; } onOk(Number(txt)); }, 'Hotovo');
  kresli();
  return { el: klaves, vymaz() { txt = ''; kresli(); }, ukaz(v) { txt = String(v); kresli(); } };
}

// Desiatkové rámčeky: 10 jamiek v rade, pod sebou toľko radov, koľko treba.
function desiatky(radov) {
  const jamky = [];
  const el = h('div', 'desiatky', {}, Array.from({ length: radov }, () => h('div', 'desiatka', {}, Array.from({ length: 10 }, () => { const j = h('div', 'jamka'); jamky.push(j); return j; }))));
  return {
    el,
    daj(i, druh = 'zlato') { const p = h('div', 'poklad ' + druh + ' prilet'); jamky[i]?.replaceChildren(p); return p; },
    zober(i) { const p = jamky[i]?.firstChild; if (p) { p.classList.remove('prilet'); p.classList.add('odpad'); } },
  };
}

// Vysvetlenie príkladu nahlas aj obrázkom. Dieťa vidí, prečo je výsledok taký.
async function vysvetliPriklad(kam, p) {
  const { a, b, c, op, typ } = p;
  const najviac = Math.max(a, b, c, op === '+' ? c : a);
  const d = desiatky(najviac > 10 ? 2 : 1);
  const box = h('div', 'vysvetlenie', {}, h('div', 'rovnica-vys', {}, p.text), d.el);
  kam.replaceChildren(box);
  const rychlo = async (od, po, druh) => { for (let i = od; i < po; i++) { d.daj(i, druh); await cakaj(70); } };
  if (typ === 'chyba') {
    const z = p.znamy;
    await rychlo(0, z, 'zlato');
    await povedz(['kolkoChyba', n(z), 'do', n(c)]);
    for (let i = z; i < c; i++) { d.daj(i, 'diamant'); zvuk.cink(); await povedz(n(i + 1)); }
    await povedz(['chyba', n(c - z)]);
  } else if (op === '+') {
    await rychlo(0, a, 'zlato');
    await povedz(['mame', n(a)]);
    if (a < 10 && c > 10) {
      await povedz('doDesat');
      for (let i = a; i < 10; i++) { d.daj(i, 'diamant'); zvuk.poloz(); await cakaj(160); }
      await povedz([n(a), 'a', n(10 - a), 'je', n(10)]);
      await povedz(['zostaneEste', n(c - 10)]);
      for (let i = 10; i < c; i++) { d.daj(i, 'diamant'); zvuk.poloz(); await cakaj(160); }
      await povedz([n(10), 'a', n(c - 10), 'je', n(c)]);
    } else {
      await povedz(['pridame', n(b)]);
      for (let i = a; i < c; i++) { d.daj(i, 'diamant'); zvuk.cink(); await povedz(n(i + 1)); }
      await povedz(['spoluJe', n(c)]);
    }
  } else {
    await rychlo(0, a, 'zlato');
    await povedz(['mame', n(a)]);
    if (a > 10 && c < 10) {
      await povedz('najprvDoDesat');
      for (let i = a - 1; i >= 10; i--) { d.zober(i); zvuk.zober(); await cakaj(180); }
      await povedz([n(a), 'minus', n(a - 10), 'je', n(10)]);
      const zvysok = b - (a - 10);
      await povedz(['potomEste', n(zvysok)]);
      for (let i = 9; i >= c; i--) { d.zober(i); zvuk.zober(); await cakaj(180); }
      await povedz([n(10), 'minus', n(zvysok), 'je', n(c)]);
    } else {
      await povedz(['zoberieme', n(b)]);
      for (let i = a - 1; i >= c; i--) { d.zober(i); zvuk.zober(); await povedz(n(i)); }
      await povedz(['zostane', n(c)]);
    }
  }
  await cakaj(500);
}

export function vymyslitPriklad({ max, ops, prechod }) {
  const op = nahodne([...ops]);
  let a, b;
  if (max <= 10) {
    if (op === '+') { a = cislo(1, 9); b = cislo(1, 10 - a); } else { a = cislo(2, 10); b = cislo(1, a - 1); }
  } else if (!prechod) {
    if (op === '+') { if (Math.random() < 0.25) { a = 10; b = cislo(1, 9); } else { a = cislo(11, 18); b = cislo(1, 9 - (a % 10)); } }
    else { a = cislo(11, 19); b = cislo(1, a % 10); }
  } else {
    if (op === '+') { a = cislo(2, 9); b = cislo(11 - a, 9); } else { a = cislo(11, 18); b = cislo((a % 10) + 1, 9); }
  }
  const c = op === '+' ? a + b : a - b;
  return { a, b, c, op, text: `${a} ${op === '+' ? '+' : '−'} ${b} = ${c}` };
}

// pár diamantov ako pomôcka na 1. úrovni
const pokladyRad = (k, druh) => h('div', 'pomocka', {}, Array.from({ length: k }, () => h('i', 'poklad ' + druh)));

function prikladUloha(el, api, nastav) {
  return new Promise((hotovo) => {
    const p = vymyslitPriklad(nastav);
    let chyby = 0;
    const displej = h('div', 'displej');
    const karta = (t, pom) => h('div', 'karta-priklad', {}, h('b', '', {}, String(t)), pom || null);
    const rovnica = h('div', 'rovnica', {},
      karta(p.a, nastav.obrazky ? pokladyRad(p.a, 'zlato') : null), h('span', 'znamienko', {}, p.op === '+' ? '+' : '−'),
      karta(p.b, nastav.obrazky ? pokladyRad(p.b, 'diamant') : null), h('span', 'znamienko', {}, '='), displej);
    const vys = h('div', 'vys-miesto');
    const klav = cislicovnica(displej, async (v) => {
      klav.el.classList.add('zamknute');
      if (v === p.c) {
        displej.classList.add('spravne'); zvuk.dobre();
        if (!chyby) api.vykon('pocty_ok'); else api.vykon('pocty_zle');
        await povedz(pochvala());
        await vysvetliPriklad(vys, p);
        hotovo(chyby);
        return;
      }
      chyby++; zvuk.zle(); zatras(displej); displej.classList.add('zle');
      api.vykon('pocty_zle');
      if (chyby === 1) {
        await povedz(skusZnova());
        displej.classList.remove('zle'); klav.vymaz(); klav.el.classList.remove('zamknute');
        return;
      }
      // druhá chyba: ukáž riešenie a choď ďalej
      await povedz('pozriPreco');
      displej.classList.remove('zle'); klav.ukaz(p.c); displej.classList.add('ukazane');
      await vysvetliPriklad(vys, p);
      hotovo(chyby);
    });
    el.append(h('div', 'pocty-plocha', {}, rovnica, vys, klav.el));
    api.opakuj([n(p.a), p.op === '+' ? 'plus' : 'minus', n(p.b), ...(api.prvy ? ['napisVysledok'] : [])]);
    api.prvy = false;
  });
}

// a + ? = c  alebo  ? + b = c
function chybaUloha(el, api) {
  return new Promise((hotovo) => {
    const z = cislo(1, 9), d = cislo(1, 9), c = z + d, vlavo = Math.random() < 0.5;
    let chyby = 0;
    const displej = h('div', 'displej');
    const karta = (t) => h('div', 'karta-priklad', {}, h('b', '', {}, String(t)));
    const rovnica = h('div', 'rovnica', {}, vlavo ? displej : karta(z), h('span', 'znamienko', {}, '+'), vlavo ? karta(z) : displej, h('span', 'znamienko', {}, '='), karta(c));
    const vys = h('div', 'vys-miesto');
    const p = { typ: 'chyba', znamy: z, a: z, b: d, c, op: '+', text: vlavo ? `${d} + ${z} = ${c}` : `${z} + ${d} = ${c}` };
    const klav = cislicovnica(displej, async (v) => {
      klav.el.classList.add('zamknute');
      if (v === d) {
        displej.classList.add('spravne'); zvuk.dobre(); api.vykon(chyby ? 'pocty_zle' : 'pocty_ok');
        await povedz(pochvala()); await vysvetliPriklad(vys, p); hotovo(chyby); return;
      }
      chyby++; zvuk.zle(); zatras(displej); api.vykon('pocty_zle');
      if (chyby === 1) { await povedz(skusZnova()); klav.vymaz(); klav.el.classList.remove('zamknute'); return; }
      await povedz('pozriPreco'); klav.ukaz(d); displej.classList.add('ukazane');
      await vysvetliPriklad(vys, p); hotovo(chyby);
    });
    el.append(h('div', 'pocty-plocha', {}, rovnica, vys, klav.el));
    api.opakuj(vlavo ? ['kolko', 'plus', n(z), 'je', n(c)] : [n(z), 'plus', 'kolko', 'je', n(c)]);
  });
}

// porovnávanie: <, =, >
function porovnajUloha2(el, api) {
  return new Promise((hotovo) => {
    let a = cislo(0, 20), b = Math.random() < 0.2 ? a : cislo(0, 20);
    if (a === b && Math.random() < 0.5) b = Math.min(20, b + 1);
    const spravne = a > b ? '>' : a < b ? '<' : '=';
    let chyby = 0;
    const okienko = h('div', 'displej znak-okno', {}, '?');
    const karta = (t, druh) => h('div', 'karta-priklad', {}, h('b', '', {}, String(t)), pokladyRad(t, druh));
    const rovnica = h('div', 'rovnica', {}, karta(a, 'zlato'), okienko, karta(b, 'diamant'));
    const moznosti = h('div', 'znaky');
    const vyhodnot = async (z, btn) => {
      moznosti.classList.add('zamknute');
      if (z === spravne) {
        okienko.textContent = z; okienko.classList.add('spravne'); btn.classList.add('spravne'); zvuk.dobre();
        api.vykon(chyby ? 'pocty_zle' : 'pocty_ok');
        await povedz([n(a), z === '>' ? 'jeViacAko' : z === '<' ? 'jeMenejAko' : 'jeRovnako', n(b), pochvala()]);
        hotovo(chyby); return;
      }
      chyby++; zvuk.zle(); zatras(btn); btn.classList.add('vyrad'); api.vykon('pocty_zle');
      await povedz(skusZnova());
      if (chyby >= 2) moznosti.querySelector(`[data-z="${spravne}"]`)?.classList.add('blika');
      moznosti.classList.remove('zamknute');
    };
    for (const z of ['<', '=', '>']) { const b2 = h('button', 'cislo-tl znak-tl', { 'data-z': z, 'aria-label': z }, z); tukni(b2, () => vyhodnot(z, b2)); moznosti.append(b2); }
    el.append(h('div', 'pocty-plocha', {}, rovnica, moznosti));
    api.opakuj(['porovnaj']);
  });
}

const POCTY_UROVNE = {
  1: [['priklad', { max: 10, ops: '+', obrazky: true }]],
  2: [['priklad', { max: 10, ops: '+-' }]],
  3: [['priklad', { max: 20, ops: '+-', prechod: false }]],
  4: [['priklad', { max: 20, ops: '+-', prechod: true }]],
  5: [['priklad', { max: 20, ops: '+-', prechod: true }], ['chyba'], ['porovnaj'], ['priklad', { max: 20, ops: '+-', prechod: false }]],
};

// ======================================================================
// DIAMANTOVÁ ŽILA
// ======================================================================
// rozloženie bodiek ako na kocke (mriežka 3×3)
const KOCKA_VZOR = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8], 7: [0, 2, 3, 4, 5, 6, 8], 8: [0, 1, 2, 3, 5, 6, 7, 8], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
function hruda(pocet, vzor) {
  const b = h('button', 'hruda', { 'aria-label': String(pocet) });
  b.style.backgroundImage = `url(${texturaURL('kamen')})`;
  b.dataset.n = pocet;
  const cifrou = vzor === 'mix' && Math.random() < 0.4;
  if (cifrou) { b.append(h('span', 'hruda-cislo', {}, String(pocet))); return b; }
  const mriezka = pocet > 9 ? 12 : 9;
  const miesta = vzor === 'kocka' && pocet <= 9 ? KOCKA_VZOR[pocet] : zamiesaj([...Array(mriezka).keys()]).slice(0, pocet).sort((x, y) => x - y);
  const g = h('div', 'hruda-mriezka' + (mriezka === 12 ? ' m12' : ''));
  for (let i = 0; i < mriezka; i++) g.append(h('i', miesta.includes(i) ? 'diamant-bod' : ''));
  b.append(g);
  return b;
}
// zvýrazní a nahlas spočíta diamanty v hrude
async function spocitaj(hr) {
  const body = [...hr.querySelectorAll('.diamant-bod')];
  if (!body.length) { await povedz(n(Number(hr.dataset.n))); return; }
  for (let i = 0; i < body.length; i++) { body[i].classList.add('svieti'); await povedz(n(i + 1)); }
  await cakaj(200);
  body.forEach((b) => b.classList.remove('svieti'));
}

function zilaPlocha(el, znacka) {
  const stena = h('div', 'zila-stena');
  const vozik = h('div', 'zila-vozik', {}, h('span', 'vozik-poklad', {}, '💎'), h('b', '', {}, '0'));
  const obal = h('div', 'zila-obal', {}, stena);
  el.append(h('div', 'zila-plocha', {}, h('div', 'zila-bok', {}, znacka, vozik), obal));
  const ban = banik(obal);
  requestAnimationFrame(() => ban.domov());
  return { stena, vozik, ban, pridaj(k) { const b = vozik.querySelector('b'); b.textContent = Number(b.textContent) + k; vozik.classList.remove('hop'); void vozik.offsetWidth; vozik.classList.add('hop'); } };
}

function pocetUloha(el, api, { max, hrud, vzor }) {
  return new Promise((hotovo) => {
    const N = cislo(1, max);
    const kolko = cislo(2, Math.min(4, Math.floor(hrud / 3)));
    const ine = [...Array(Math.max(max, 4) + 1).keys()].slice(1).filter((x) => x !== N);
    const hodnoty = zamiesaj([...Array(kolko).fill(N), ...Array.from({ length: hrud - kolko }, () => nahodne(ine))]);
    const znacka = h('div', 'zila-znacka', {}, h('b', '', {}, String(N)), max <= 6 ? pokladyRad(N, 'diamant') : null);
    const z = zilaPlocha(el, znacka);
    z.stena.style.setProperty('--s', hrud === 10 ? 5 : hrud === 8 ? 4 : 4);
    let chyby = 0, najdene = 0, zaneprazdneny = false;
    for (const v of hodnoty) {
      const hr = hruda(v, vzor);
      tukni(hr, async () => {
        if (zaneprazdneny || hr.classList.contains('prec')) return;
        zaneprazdneny = true;
        if (v === N) {
          await z.ban.kopni(hr); z.pridaj(v); zvuk.cink();
          najdene++;
          if (najdene === kolko) {
            zvuk.dobre();
            if (!chyby) api.vykon('zila_ok');
            await povedz(pochvala()); hotovo(chyby); return;
          }
          z.stena.querySelectorAll('.blika').forEach((x) => x.classList.remove('blika'));
        } else {
          chyby++; zvuk.zle(); zatras(hr);
          await spocitaj(hr);
          await povedz(['zilaHladame', n(N)]);
          if (chyby >= 2) z.stena.querySelectorAll('.hruda:not(.prec)').forEach((x) => Number(x.dataset.n) === N && blikaj(x));
        }
        zaneprazdneny = false;
      });
      z.stena.append(hr);
    }
    api.opakuj(['zilaPocet', n(N)]);
  });
}

function desatUloha(el, api) {
  return new Promise((hotovo) => {
    const pary = Array.from({ length: 3 }, () => { const a = cislo(1, 9); return [a, 10 - a]; });
    const hodnoty = zamiesaj([...pary.flat(), ...Array.from({ length: 6 }, () => cislo(1, 9))]);
    const znacka = h('div', 'zila-znacka desat', {}, h('b', '', {}, '10'), h('span', '', {}, '= ? + ?'));
    const z = zilaPlocha(el, znacka);
    z.stena.style.setProperty('--s', 4);
    let chyby = 0, hotovych = 0, vybrata = null, zaneprazdneny = false;
    for (const v of hodnoty) {
      const hr = hruda(v, 'kocka');
      tukni(hr, async () => {
        if (zaneprazdneny || hr.classList.contains('prec')) return;
        if (!vybrata) {
          vybrata = hr; hr.classList.add('vybrata'); zvuk.klik(); povedz(n(v));
          if (chyby >= 2) z.stena.querySelectorAll('.hruda:not(.prec)').forEach((x) => x !== hr && Number(x.dataset.n) === 10 - v && blikaj(x));
          return;
        }
        if (vybrata === hr) { hr.classList.remove('vybrata'); vybrata = null; return; }
        zaneprazdneny = true;
        const prva = vybrata, a = Number(prva.dataset.n);
        vybrata = null; hr.classList.add('vybrata');
        z.stena.querySelectorAll('.blika').forEach((x) => x.classList.remove('blika'));
        if (a + v === 10) {
          await z.ban.kopni(prva); await z.ban.kopni(hr); z.pridaj(10); zvuk.dobre();
          await povedz([n(a), 'a', n(v), 'je', n(10)]);
          if (++hotovych === 3) { if (!chyby) api.vykon('zila_ok'); await povedz(pochvala()); hotovo(chyby); return; }
        } else {
          chyby++; zvuk.zle(); zatras(prva); zatras(hr);
          await povedz([n(a), 'a', n(v), 'je', n(a + v), 'nieJeDesat']);
          prva.classList.remove('vybrata'); hr.classList.remove('vybrata');
        }
        zaneprazdneny = false;
      });
      z.stena.append(hr);
    }
    api.opakuj(['zilaDesat']);
  });
}

const ZILA_UROVNE = {
  1: [['pocet', { max: 4, hrud: 8, vzor: 'kocka' }]],
  2: [['pocet', { max: 6, hrud: 10, vzor: 'kocka' }]],
  3: [['pocet', { max: 9, hrud: 12, vzor: 'rozhadzane' }]],
  4: [['pocet', { max: 9, hrud: 12, vzor: 'rozhadzane' }], ['desat']],
  5: [['desat'], ['pocet', { max: 10, hrud: 12, vzor: 'mix' }]],
};

// ======================================================================
// PÍSMENKOVÁ ŽILA
// ======================================================================
const naposledySlova = [];
function vyberSlovo([od, po]) {
  const moznosti = CITANIE.filter((w) => w.slovo.length >= od && w.slovo.length <= po && !naposledySlova.includes(w.id));
  const w = nahodne(moznosti.length ? moznosti : CITANIE);
  naposledySlova.push(w.id); if (naposledySlova.length > 8) naposledySlova.shift();
  return w;
}
const VSETKY_PISMENA = [...new Set(CITANIE.flatMap((w) => [...w.slovo]))];

function slovoUloha(el, api, { dlzka, rezim, navod, navyse, prve, podobne }) {
  return new Promise(async (hotovo) => {
    const w = vyberSlovo(dlzka), pis = [...w.slovo];
    let idx = 0, chyby = 0, chybyTu = 0, zaneprazdneny = true;
    const obrazok = h('div', 'slovo-obrazok', {}, w.obr);
    const sloty = pis.map((p) => h('div', 'slot-pismeno' + (rezim === 'ukaz' ? ' tien' : ''), {}, h('span', '', {}, rezim === 'ukaz' ? p : '')));
    const radSlov = h('div', 'slovo-sloty', {}, sloty);
    const extra = [];
    const pool = VSETKY_PISMENA.filter((p) => !pis.includes(p));
    if (podobne) for (const p of pis) if (PODOBNE[p] && !pis.includes(PODOBNE[p]) && !extra.includes(PODOBNE[p])) extra.push(PODOBNE[p]);
    while (extra.length < navyse) { const p = nahodne(pool); if (!extra.includes(p)) extra.push(p); }
    const stena = h('div', 'pismena-stena');
    const obal = h('div', 'zila-obal pismena-obal', {}, stena);
    el.append(h('div', 'slova-plocha', {}, h('div', 'slovo-hore', {}, obrazok, radSlov), obal));
    const ban = banik(obal);
    requestAnimationFrame(() => ban.domov());
    const ukazAktualny = () => { sloty.forEach((s, i) => s.classList.toggle('aktualny', i === idx && (navod || rezim !== 'ukaz'))); };
    const odhal = (i) => { sloty[i].firstChild.textContent = pis[i]; sloty[i].classList.remove('tien'); sloty[i].classList.add('hotovy', 'pada'); };
    for (const p of zamiesaj([...pis, ...extra.slice(0, navyse)])) {
      const b = h('button', 'pismeno-blok', { 'aria-label': p }, h('span', '', {}, p));
      b.style.backgroundImage = `url(${texturaURL('kamen')})`;
      b.dataset.p = p;
      tukni(b, async () => {
        if (zaneprazdneny || b.classList.contains('prec')) return;
        zaneprazdneny = true;
        if (p === pis[idx]) {
          await ban.kopni(b); odhal(idx); zvuk.poloz();
          stena.querySelectorAll('.blika').forEach((x) => x.classList.remove('blika'));
          await povedz('l_' + p);
          idx++; chybyTu = 0;
          if (idx === pis.length) {
            sloty.forEach((s) => s.classList.remove('aktualny'));
            // na záver slovo prečíta a vyhláskuje
            await povedz(['w_' + w.id, 'saPise']);
            for (let i = 0; i < pis.length; i++) { sloty[i].classList.add('svieti'); await povedz('l_' + pis[i]); sloty[i].classList.remove('svieti'); }
            zvuk.dobre();
            if (!chyby) api.vykon('slova_ok');
            await povedz(['w_' + w.id, pochvala()]);
            hotovo(chyby); return;
          }
          ukazAktualny();
        } else {
          chyby++; chybyTu++; zvuk.zle(); zatras(b);
          await povedz(['l_' + p, skusZnova()]);
          if (chybyTu >= 2) { const sp = [...stena.children].find((x) => x.dataset.p === pis[idx] && !x.classList.contains('prec')); if (sp) blikaj(sp); povedz(['hladame', 'l_' + pis[idx]]); }
        }
        zaneprazdneny = false;
      });
      stena.append(b);
    }
    stena.style.setProperty('--s', Math.ceil(stena.children.length / 2));
    if (rezim === 'zapamataj') {
      api.opakuj(['slovaZapamataj', 'w_' + w.id]);
      await cakaj(2600);
      for (let i = 0; i < pis.length; i++) { sloty[i].firstChild.textContent = pis[i]; sloty[i].classList.add('pada', 'tien'); await povedz('l_' + pis[i]); }
      await povedz('w_' + w.id);
      await cakaj(900);
      sloty.forEach((s) => { s.firstChild.textContent = ''; s.classList.remove('pada', 'tien'); });
      api.opakuj(['w_' + w.id]);
    } else if (rezim === 'pocuj') {
      api.opakuj(['slovaPocuj', 'w_' + w.id]);
      if (prve) { await cakaj(400); }
    } else api.opakuj([...(api.prvy ? ['slovaUkaz'] : []), 'w_' + w.id]);
    api.prvy = false;
    if (prve && rezim === 'pocuj') {
      // prvé písmeno ukáže hra sama
      const b = [...stena.children].find((x) => x.dataset.p === pis[0]);
      b?.classList.add('prec'); odhal(0); idx = 1;
    }
    ukazAktualny();
    zaneprazdneny = false;
  });
}

const SLOVA_UROVNE = {
  1: [['slovo', { dlzka: [3, 3], rezim: 'ukaz', navod: true, navyse: 3 }]],
  2: [['slovo', { dlzka: [3, 4], rezim: 'ukaz', navod: false, navyse: 4 }]],
  3: [['slovo', { dlzka: [3, 4], rezim: 'zapamataj', navyse: 4 }]],
  4: [['slovo', { dlzka: [3, 4], rezim: 'pocuj', prve: true, navyse: 4 }]],
  5: [['slovo', { dlzka: [4, 5], rezim: 'pocuj', navyse: 5, podobne: true }]],
};

// ======================================================================
// ČO BUDE ĎALEJ
// ======================================================================
const FARBY_R = ['#e53935', '#1e6fe0', '#fdd835', '#43b02a', '#9b59d6'];
const TVARY = {
  stvorec: '<rect x="14" y="14" width="72" height="72" rx="6"/>',
  kruh: '<circle cx="50" cy="50" r="38"/>',
  trojuholnik: '<polygon points="50,10 92,88 8,88"/>',
  hviezda: '<polygon points="50,6 62,38 96,38 68,58 79,92 50,72 21,92 32,58 4,38 38,38"/>',
  srdce: '<path d="M50 88 L14 52 A20 20 0 0 1 50 22 A20 20 0 0 1 86 52 Z"/>',
};
const TVARY_ID = Object.keys(TVARY);
// prvok radu: { f: index farby, t: tvar } alebo { m: materiál kocky }
function prvokEl(p) {
  if (p.m) return kocka(p.m);
  const t = document.createElement('template');
  t.innerHTML = `<svg class="tvar" viewBox="0 0 100 100" fill="${FARBY_R[p.f]}" stroke="rgba(0,0,0,.35)" stroke-width="4">${TVARY[p.t]}</svg>`;
  return t.content.firstChild;
}
const rovnake = (a, b) => a.m === b.m && a.f === b.f && a.t === b.t;

function vzorRadUloha(el, api, { vzory, doplnit, druh }) {
  return new Promise((hotovo) => {
    const vzor = nahodne(vzory), L = vzor.length;
    const pismena = [...new Set(vzor)];
    let prvky;
    if (druh === 'farba') { const f = zamiesaj(FARBY.map((x) => x.mat)); prvky = pismena.map((_, i) => ({ m: f[i] })); }
    else if (druh === 'tvar') { const t = zamiesaj(TVARY_ID), f = cislo(0, FARBY_R.length - 1); prvky = pismena.map((_, i) => ({ f, t: t[i] })); }
    else { const t = zamiesaj(TVARY_ID), f = zamiesaj([0, 1, 2, 3, 4]); prvky = pismena.map((_, i) => ({ f: f[i], t: t[(i + (i === 2 ? 1 : 0)) % t.length] })); }
    const mapa = Object.fromEntries(pismena.map((p, i) => [p, prvky[i]]));
    const dlzka = Math.min(11, Math.max(L * 2 + doplnit, 7));
    const rad = Array.from({ length: dlzka }, (_, i) => mapa[vzor[i % L]]);
    const ukazane = dlzka - doplnit;
    // ponuka: použité prvky + zavádzajúce
    const ponuka = [...prvky];
    if (druh === 'farba') { const ine = FARBY.map((x) => x.mat).filter((m) => !prvky.some((p) => p.m === m)); if (ine.length) ponuka.push({ m: nahodne(ine) }); }
    else if (druh === 'tvar') { const ine = TVARY_ID.filter((t) => !prvky.some((p) => p.t === t)); ponuka.push({ f: prvky[0].f, t: nahodne(ine) }); }
    else { for (const p of prvky.slice(0, 2)) { const z = { f: prvky[(prvky.indexOf(p) + 1) % prvky.length].f, t: p.t }; if (!ponuka.some((q) => rovnake(q, z))) ponuka.push(z); } }
    let dalsie = ukazane, chyby = 0;
    const policka = rad.map((p, i) => h('div', 'policko' + (i >= ukazane ? ' prazdne' : ''), {}, i < ukazane ? prvokEl(p) : h('span', 'otaznik', {}, '?')));
    const radEl = h('div', 'rad rad-hora', {}, policka);
    const pal = h('div', 'paleta');
    const vysvetli = async () => {
      policka.forEach((p, i) => p.classList.add('kusok' + (Math.floor(i / L) % 2)));
      await povedz('opakujeSa');
    };
    for (const p of zamiesaj(ponuka)) {
      const b = h('button', 'farba tvar-tl', { 'aria-label': 'možnosť' }, prvokEl(p));
      b._p = p;
      tukni(b, async () => {
        if (dalsie >= dlzka || pal.classList.contains('zamknute')) return;
        if (rovnake(p, rad[dalsie])) {
          policka[dalsie].replaceChildren(prvokEl(p)); policka[dalsie].classList.remove('prazdne'); policka[dalsie].firstChild.classList.add('pada');
          dalsie++; zvuk.poloz();
          pal.querySelectorAll('.blika').forEach((x) => x.classList.remove('blika'));
          if (dalsie === dlzka) {
            pal.classList.add('zamknute'); zvuk.dobre();
            if (!chyby) api.vykon('rady_ok');
            await vysvetli(); await povedz(pochvala()); hotovo(chyby);
          }
        } else {
          chyby++; zvuk.zle(); zatras(b); zatras(policka[dalsie]);
          await povedz(skusZnova());
          if (chyby >= 2) [...pal.children].find((x) => rovnake(x._p, rad[dalsie]))?.classList.add('blika');
        }
      });
      pal.append(b);
    }
    el.append(h('div', 'rady-plocha', {}, radEl, pal));
    api.opakuj(['vzorRad']);
  });
}

// rastúce veže: 1, 2, 3, ? alebo 1, 3, 5, ?
function rastUloha(el, api) {
  return new Promise((hotovo) => {
    const d = Math.random() < 0.6 ? 1 : 2, start = d === 1 ? cislo(1, 2) : 1, ukaz = d === 1 ? 4 : 3;
    const vysky = Array.from({ length: ukaz + 1 }, (_, i) => start + i * d);
    const spravna = vysky[ukaz];
    const mat = nahodne(FARBY).mat;
    const veza = (v, cls = '') => h('div', 'veza-mala ' + cls, {}, Array.from({ length: v }, () => kocka(mat)));
    let chyby = 0;
    const rad = h('div', 'rast-rad', {}, vysky.slice(0, ukaz).map((v) => veza(v)), h('div', 'veza-mala prazdna', {}, h('span', 'otaznik', {}, '?')));
    const ponuka = zamiesaj([...new Set([spravna, spravna - d + (d === 2 ? 1 : 0), spravna + 1, Math.max(1, spravna - 2)])].filter((v) => v > 0)).slice(0, 3);
    if (!ponuka.includes(spravna)) ponuka[0] = spravna;
    const pal = h('div', 'paleta rast-ponuka');
    for (const v of zamiesaj(ponuka)) {
      const b = h('button', 'farba rast-tl', { 'aria-label': String(v), 'data-v': v }, veza(v));
      tukni(b, async () => {
        if (pal.classList.contains('zamknute')) return;
        if (v === spravna) {
          pal.classList.add('zamknute'); rad.lastChild.replaceWith(veza(v, 'pada')); zvuk.dobre();
          if (!chyby) api.vykon('rady_ok');
          await povedz([d === 1 ? 'pribudneJedna' : 'pribudnuDve', pochvala()]); hotovo(chyby); return;
        }
        chyby++; zvuk.zle(); zatras(b); b.classList.add('vyrad'); await povedz(skusZnova());
        if (chyby >= 2) pal.querySelector(`[data-v="${spravna}"]`)?.classList.add('blika');
      });
      pal.append(b);
    }
    el.append(h('div', 'rady-plocha', {}, rad, pal));
    api.opakuj(['kolkoDalej']);
  });
}

// otáčajúca sa šípka
function otocUloha(el, api) {
  return new Promise((hotovo) => {
    const SMER = ['⬆', '➡', '⬇', '⬅'];
    const krok = Math.random() < 0.7 ? 1 : 2, zac = cislo(0, 3), dlzka = 5;
    const rad = Array.from({ length: dlzka + 1 }, (_, i) => (zac + i * krok) % 4);
    let chyby = 0;
    const policka = rad.map((s, i) => h('div', 'policko sipka-pol', {}, i < dlzka ? SMER[s] : h('span', 'otaznik', {}, '?')));
    const pal = h('div', 'paleta');
    for (let s = 0; s < 4; s++) {
      const b = h('button', 'farba sipka-tl', { 'aria-label': SMER[s], 'data-s': s }, SMER[s]);
      tukni(b, async () => {
        if (pal.classList.contains('zamknute')) return;
        if (s === rad[dlzka]) {
          pal.classList.add('zamknute'); policka[dlzka].replaceChildren(SMER[s]); policka[dlzka].classList.add('pada'); zvuk.dobre();
          if (!chyby) api.vykon('rady_ok');
          await povedz(['otacaSa', pochvala()]); hotovo(chyby); return;
        }
        chyby++; zvuk.zle(); zatras(b); b.classList.add('vyrad'); await povedz(skusZnova());
        if (chyby >= 2) pal.querySelector(`[data-s="${rad[dlzka]}"]`)?.classList.add('blika');
      });
      pal.append(b);
    }
    el.append(h('div', 'rady-plocha', {}, h('div', 'rad rad-hora', {}, policka), pal));
    api.opakuj(['otocDalej']);
  });
}

const RADY_UROVNE = {
  1: [['vzor', { vzory: ['AB', 'AAB', 'ABB'], doplnit: 2, druh: 'farba' }]],
  2: [['vzor', { vzory: ['ABC', 'AABB', 'ABBC', 'AAB'], doplnit: 3, druh: 'farba' }], ['rast']],
  3: [['vzor', { vzory: ['AB', 'ABC', 'AAB', 'ABB'], doplnit: 3, druh: 'tvar' }], ['rast']],
  4: [['vzor', { vzory: ['AB', 'ABC', 'AAB'], doplnit: 3, druh: 'oboje' }], ['vzor', { vzory: ['ABC', 'AABB', 'ABCD'], doplnit: 3, druh: 'tvar' }], ['otoc']],
  5: [['vzor', { vzory: ['ABC', 'ABCD', 'AABC', 'ABBC'], doplnit: 3, druh: 'oboje' }], ['rast'], ['otoc']],
};

// ======================================================================
registruj('pocty', { uroven: POCTY_UROVNE, intro: 'poctyIntro', ulohy: { priklad: prikladUloha, chyba: chybaUloha, porovnaj: porovnajUloha2 } });
registruj('zila', { uroven: ZILA_UROVNE, intro: 'zilaIntro', ulohy: { pocet: pocetUloha, desat: desatUloha } });
registruj('slova', { uroven: SLOVA_UROVNE, intro: 'slovaIntro', ulohy: { slovo: slovoUloha } });
registruj('rady', { uroven: RADY_UROVNE, intro: 'radyIntro', ulohy: { vzor: vzorRadUloha, rast: rastUloha, otoc: otocUloha } });
registruj('bludisko', { uroven: BLUDISKO_UROVNE, intro: 'bludiskoIntro', ulohy: { bludisko: bludiskoUloha }, pocet: 3, max: 8 });
