// Štyri stanice ostrova. Každé kolo má 5 úloh; úloha vráti počet chýb.
// Úroveň (1–5) volí hra podľa toho, ako sa dieťaťu darí (hra.js).
import { kockaURL, texturaURL } from './textury.js';
import { SLOVA, PODOBNE, FARBY } from './data.js';
import { zvuk, povedz, pochvala, skusZnova, prednacitaj } from './zvuk.js';

export const ULOH_V_KOLE = 5;

// ---------- pomocné ----------
export function h(tag, cls, attrs = {}, ...deti) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') for (const [sk, sv] of Object.entries(v)) e.style.setProperty(sk, sv);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const d of deti.flat()) if (d != null) e.append(d.nodeType ? d : document.createTextNode(d));
  return e;
}
const nahodne = (pole) => pole[Math.floor(Math.random() * pole.length)];
const cislo = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const zamiesaj = (pole) => { const p = [...pole]; for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; };
const cakaj = (ms) => new Promise((ok) => setTimeout(ok, ms));
const tukni = (el, fn) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(e); });
export function zatras(el) { el.classList.remove('tras'); void el.offsetWidth; el.classList.add('tras'); }
function blikaj(el) { el.classList.add('blika'); }

export function kubkoSVG(cls = 'kubko2d') {
  const s = `<svg class="${cls}" viewBox="0 0 16 22" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="7.5" y="0" width="1" height="3" fill="#3f9a35"/><rect x="4" y="0.5" width="3.5" height="1.5" fill="#4fb83a"/><rect x="8.5" y="0" width="3.5" height="1.5" fill="#4fb83a"/>
    <rect x="1" y="3" width="14" height="14" fill="#ffb43a"/><rect x="1" y="3" width="14" height="2" fill="#ffc04f"/><rect x="13" y="5" width="2" height="12" fill="#f29a1f"/>
    <rect x="3" y="7" width="4" height="4" fill="#fff"/><rect x="9" y="7" width="4" height="4" fill="#fff"/>
    <rect x="5" y="8" width="2" height="3" fill="#26324a"/><rect x="11" y="8" width="2" height="3" fill="#26324a"/>
    <rect x="2" y="12" width="2" height="1" fill="#ff7f6e"/><rect x="12" y="12" width="2" height="1" fill="#ff7f6e"/>
    <rect x="6" y="13" width="4" height="1" fill="#7a3b10"/><rect x="5" y="12" width="1" height="1" fill="#7a3b10"/><rect x="10" y="12" width="1" height="1" fill="#7a3b10"/>
    <rect x="4" y="17" width="3" height="5" fill="#3b6fd1"/><rect x="9" y="17" width="3" height="5" fill="#3b6fd1"/></svg>`;
  const t = document.createElement('template'); t.innerHTML = s; return t.content.firstChild;
}
function kocka(mat, cls = 'kocka') { return h('img', cls, { src: kockaURL(mat), alt: '', draggable: 'false' }); }
function stvorec(mat, cls = 'stvorec') { const e = h('div', cls); e.style.backgroundImage = `url(${texturaURL(mat)})`; e.dataset.mat = mat; return e; }

// Spoločné správanie úlohy: hlas, chyby, nápoveda po 2 chybách.
function uloha(api) {
  let chyby = 0;
  return {
    get chyby() { return chyby; },
    async dobre(kluce = []) { zvuk.dobre(); await povedz([...kluce, pochvala()]); },
    async zle(napoveda) { chyby++; zvuk.zle(); if (chyby >= 2 && napoveda) { napoveda(); await povedz(['napoveda']); } else await povedz(skusZnova()); },
  };
}

// ======================================================================
// STAVENISKO
// ======================================================================
const STAVBA_UROVNE = {
  1: [['veza', 1, 5]],
  2: [['veza', 3, 8], ['kopia', 3, 3]],
  3: [['veza', 5, 10], ['kopia', 3, 5], ['vzor', 1]],
  4: [['kopia', 4, 5], ['vzor', 2], ['obrazok', 3]],
  5: [['vzor', 2], ['obrazok', 3], ['obrazok', 4]],
};

function vezaUloha(el, api, od, do_) {
  return new Promise((hotovo) => {
    const n = cislo(od, do_), u = uloha(api);
    let pocet = 0;
    const bodky = h('div', 'bodky', {}, Array.from({ length: n }, () => h('i')));
    const karta = h('div', 'karta-cislo', {}, h('b', '', {}, String(n)), bodky);
    const veza = h('div', 'veza');
    const kopka = h('button', 'kopka', { 'aria-label': 'Pridaj kocku' }, kocka('tehla'), kocka('tehla'), kocka('tehla'));
    const fajka = h('button', 'fajka', { 'aria-label': 'Hotovo' }, '✔');
    el.append(h('div', 'stavba-plocha', {}, karta, h('div', 'veza-obal', {}, veza, h('div', 'zem-pas')), h('div', 'nastroje', {}, kopka, fajka)));
    api.opakuj(['veza' + n, 'vezaHotovo']);
    const prekresli = () => { veza.replaceChildren(...Array.from({ length: pocet }, (_, i) => { const k = kocka('tehla', 'kocka vo-veze'); tukni(k, () => uber()); return k; }).reverse()); };
    const uber = () => { if (!pocet) return; pocet--; zvuk.zober(); prekresli(); };
    tukni(kopka, () => {
      if (pocet >= 12) return;
      pocet++; zvuk.poloz(); prekresli(); veza.firstChild?.classList.add('pada');
      povedz('n' + pocet);
    });
    tukni(fajka, async () => {
      if (pocet === n) { fajka.disabled = true; bodky.classList.add('svieti'); await u.dobre(['n' + n]); hotovo(u.chyby); }
      else { zatras(veza); await u.zle(() => blikaj(karta)); povedz('veza' + n); }
    });
  });
}

function paleta(onVyber, vybrana = null) {
  const p = h('div', 'paleta');
  for (const f of FARBY) {
    const b = h('button', 'farba' + (f.mat === vybrana ? ' vybrana' : ''), { 'data-mat': f.mat, 'aria-label': f.nazov }, kocka(f.mat));
    tukni(b, () => { p.querySelectorAll('.farba').forEach((x) => x.classList.toggle('vybrana', x === b)); onVyber(f.mat, b); });
    p.append(b);
  }
  return p;
}

function kopiaUloha(el, api, od, do_) {
  return new Promise((hotovo) => {
    const n = cislo(od, do_), u = uloha(api);
    const farby = Array.from({ length: n }, () => nahodne(FARBY).mat);
    const predloha = h('div', 'veza predloha', {}, [...farby].reverse().map((m) => kocka(m, 'kocka vo-veze')));
    const veza = h('div', 'veza');
    let hotove = 0, pal;
    pal = paleta(async (mat, tlac) => {
      if (hotove >= n) return;
      const k = kocka(mat, 'kocka vo-veze pada');
      veza.prepend(k);
      if (mat === farby[hotove]) {
        hotove++; zvuk.poloz();
        if (hotove === n) { pal.classList.add('zamknute'); await u.dobre(); hotovo(u.chyby); }
      } else {
        zatras(k); setTimeout(() => k.remove(), 450);
        await u.zle(() => { pal.querySelector(`[data-mat="${farby[hotove]}"]`)?.classList.add('blika'); });
        pal.querySelectorAll('.blika').forEach((b) => b.dataset.mat === farby[hotove] || b.classList.remove('blika'));
      }
      pal.querySelectorAll('.farba').forEach((x) => x.classList.remove('vybrana'));
    });
    el.append(h('div', 'stavba-plocha', {},
      h('div', 'veza-obal tabula', {}, predloha, h('div', 'zem-pas')),
      h('div', 'veza-obal', {}, veza, h('div', 'zem-pas')),
      pal));
    api.opakuj(['vezaKopia']);
  });
}

const VZORY = { 1: ['AB', 'AAB', 'ABB'], 2: ['ABC', 'AABB', 'ABBC', 'AB', 'AAB'] };
function vzorUloha(el, api, tazkost) {
  return new Promise((hotovo) => {
    const u = uloha(api);
    const vzor = nahodne(VZORY[tazkost]);
    const farby = zamiesaj(FARBY.map((f) => f.mat));
    const dlzka = vzor.length <= 2 ? 8 : vzor.length === 3 ? 9 : 8;
    const rad = Array.from({ length: dlzka }, (_, i) => farby[vzor.charCodeAt(i % vzor.length) - 65]);
    const ukazane = Math.max(vzor.length + 1, dlzka - (tazkost === 1 ? 3 : 4));
    let dalsie = ukazane;
    const policka = rad.map((m, i) => { const p = h('div', 'policko'); if (i < ukazane) p.append(kocka(m)); else p.append(h('span', 'otaznik', {}, '?')); return p; });
    const radEl = h('div', 'rad', {}, policka);
    const pal = paleta(async (mat) => {
      if (dalsie >= dlzka) return;
      const p = policka[dalsie];
      if (mat === rad[dalsie]) {
        p.replaceChildren(kocka(mat, 'kocka pada')); dalsie++; zvuk.poloz();
        pal.querySelectorAll('.blika').forEach((b) => b.classList.remove('blika'));
        if (dalsie === dlzka) { pal.classList.add('zamknute'); await u.dobre(); hotovo(u.chyby); }
      } else {
        zatras(p);
        await u.zle(() => pal.querySelector(`[data-mat="${rad[dalsie]}"]`)?.classList.add('blika'));
      }
      pal.querySelectorAll('.farba').forEach((x) => x.classList.remove('vybrana'));
    });
    el.append(h('div', 'stavba-plocha stlpec', {}, radEl, pal));
    api.opakuj(['vzorRad']);
  });
}

// Obrázky na prekreslenie (symetrické, nech sú pekné): '.' prázdne, 'a' prvá farba, 'b' druhá farba.
const OBRAZKY = {
  3: ['aba/bab/aba', '.a./aaa/.a.', 'a.a/.b./a.a', 'aaa/a.a/aaa', '.b./bab/.b.', 'bbb/.a./.a.', 'a../aa./aaa', '.a./aba/bbb'],
  4: ['.aa./abba/abba/.aa.', 'a..a/.bb./.bb./a..a', '.aa./aaaa/.bb./.bb.', 'abab/baba/abab/baba', 'a..a/aaaa/abba/aaaa', '..a./.aa./aaa./bbbb'],
};
function obrazokUloha(el, api, n) {
  return new Promise((hotovo) => {
    const u = uloha(api);
    const vzor = nahodne(OBRAZKY[n]).split('/');
    const [fa, fb] = zamiesaj(FARBY.map((f) => f.mat));
    const ciel = vzor.map((r) => [...r].map((c) => (c === 'a' ? fa : c === 'b' ? fb : null)));
    const treba = ciel.flat().filter(Boolean).length;
    let vybrana = null, spravne = 0;
    const mriezka = (klik) => h('div', 'mriezka', { style: { '--n': n } }, ciel.flatMap((r, y) => r.map((m, x) => {
      const p = h('div', 'bunka');
      if (!klik) { if (m) p.append(kocka(m)); }
      else tukni(p, () => klik(p, x, y));
      return p;
    })));
    const predloha = mriezka(null); predloha.classList.add('tabula');
    const moja = mriezka(async (p, x, y) => {
      if (p.dataset.ok) return;
      if (!vybrana) { zatras(pal); pal.classList.add('blika-cele'); setTimeout(() => pal.classList.remove('blika-cele'), 1200); return; }
      if (ciel[y][x] === vybrana) {
        p.replaceChildren(kocka(vybrana, 'kocka pada')); p.dataset.ok = '1'; spravne++; zvuk.poloz();
        if (spravne === treba) { pal.classList.add('zamknute'); await u.dobre(); hotovo(u.chyby); }
      } else {
        p.replaceChildren(kocka(vybrana)); zatras(p); setTimeout(() => p.dataset.ok || p.replaceChildren(), 450);
        await u.zle(() => {
          const i = ciel.flat().findIndex((m, i) => m && !moja.children[i].dataset.ok);
          if (i >= 0) moja.children[i].classList.add('blika');
        });
      }
    });
    const pal = paleta((m) => { vybrana = m; zvuk.klik(); }, null);
    pal.classList.add('stlpec-paleta');
    el.append(h('div', 'stavba-plocha', {}, predloha, moja, pal));
    api.opakuj(['obrazok']);
  });
}

// ======================================================================
// BAŇA
// ======================================================================
const BANA_UROVNE = {
  1: [['kopanie', 1, 5]],
  2: [['kopanie', 3, 10], ['porovnaj', 1, 6]],
  3: [['porovnaj', 1, 10], ['spolu', 5], ['kopanie', 5, 10]],
  4: [['spolu', 10], ['zostalo', 5], ['porovnaj', 1, 10]],
  5: [['spolu', 10], ['zostalo', 10]],
};

// poklady v rámiku po 5 (ako desiatková tabuľka – pomáha počítať)
function poklady(n, mat = 'diamant', cls = '') {
  const v = h('div', 'vozik ' + cls);
  const r = h('div', 'ramik5');
  for (let i = 0; i < Math.max(5, Math.ceil(n / 5) * 5); i++) {
    const b = h('div', 'jamka'); if (i < n) b.append(h('div', 'poklad ' + mat)); r.append(b);
  }
  v.append(r, h('div', 'kolesa', {}, h('i'), h('i')));
  return v;
}
function moznostiCisel(spravne, max, pocet = 3) {
  const s = new Set([spravne]);
  while (s.size < pocet) { const c = spravne + nahodne([-2, -1, 1, 2, 3, -3]); if (c >= 0 && c <= max + 2) s.add(c); }
  return [...s].sort((a, b) => a - b);
}
function cislaTlacidla(spravne, max, u, api, kluceOk = []) {
  return new Promise((hotovo) => {
    const riadok = h('div', 'cisla');
    for (const c of moznostiCisel(spravne, max)) {
      const b = h('button', 'cislo-tl', { 'data-c': c }, String(c));
      tukni(b, async () => {
        povedz('n' + c);
        if (c === spravne) { riadok.classList.add('zamknute'); b.classList.add('spravne'); await cakaj(500); await u.dobre(['n' + c]); hotovo(); }
        else { zatras(b); b.classList.add('vyrad'); await cakaj(400); await u.zle(() => riadok.querySelector(`[data-c="${spravne}"]`).classList.add('blika')); }
      });
      riadok.append(b);
    }
    api.el.append(riadok);
  });
}

function kopanieUloha(el, api, od, do_) {
  return new Promise((hotovo) => {
    const u = uloha(api);
    const n = cislo(od, do_);
    const stlpcov = n > 6 ? 6 : 5, riadkov = 3;
    const pozicie = zamiesaj([...Array(stlpcov * riadkov).keys()]).slice(0, n);
    const typ = pozicie.map(() => nahodne(['diamant', 'zlato']));
    let vykopane = 0;
    const vozik = poklady(0, 'diamant', 'vozik-bana');
    const ramik = vozik.querySelector('.ramik5');
    const stena = h('div', 'stena', { style: { '--s': stlpcov } });
    for (let i = 0; i < stlpcov * riadkov; i++) {
      const j = pozicie.indexOf(i);
      const b = stvorec(j >= 0 ? typ[j] : 'kamen', 'blok' + (j >= 0 ? ' ruda' : ''));
      let udery = 0;
      tukni(b, async () => {
        if (b.classList.contains('prec')) return;
        if (j < 0) { zvuk.uder(); zatras(b); return; }
        udery++;
        if (udery === 1) { zvuk.uder(); b.classList.add('prask'); return; }
        zvuk.rozbi(); b.classList.add('prec'); setTimeout(() => zvuk.cink(), 150);
        if (ramik.children.length <= vykopane) for (let k = 0; k < 5; k++) ramik.append(h('div', 'jamka'));
        ramik.children[vykopane].append(h('div', 'poklad ' + typ[j] + ' prilet'));
        vykopane++;
        if (vykopane === n) {
          await cakaj(500);
          stena.classList.add('zamknute');
          api.opakuj(['kolkoPokladov']); povedz('kolkoPokladov');
          await cislaTlacidla(n, do_, u, api);
          hotovo(u.chyby);
        }
      });
      stena.append(b);
    }
    el.append(h('div', 'bana-plocha', {}, stena, vozik));
    api.opakuj(['vykop']);
  });
}

function porovnajUloha(el, api, od, do_) {
  return new Promise((hotovo) => {
    const u = uloha(api);
    let a = cislo(od, do_), b;
    do { b = cislo(od, do_); } while (b === a);
    const viac = Math.random() < 0.6;
    const spravny = viac ? (a > b ? 0 : 1) : (a < b ? 0 : 1);
    const voziky = [poklady(a, 'zlato'), poklady(b, 'diamant')].map((v, i) => {
      const t = h('button', 'vozik-tl', {}, v);
      tukni(t, async () => {
        if (obal.classList.contains('zamknute')) return;
        if (i === spravny) {
          obal.classList.add('zamknute'); t.classList.add('spravne');
          [a, b].forEach((c, k) => voziky[k].append(h('b', 'pocet', {}, String(c))));
          await u.dobre(); hotovo(u.chyby);
        } else { zatras(t); await u.zle(() => voziky[spravny].classList.add('blika')); }
      });
      return t;
    });
    const obal = h('div', 'bana-plocha dva', {}, voziky[0], h('div', 'otaznik-velky', {}, viac ? '⬆️' : '⬇️'), voziky[1]);
    el.append(obal);
    api.opakuj([viac ? 'kdeViac' : 'kdeMenej']);
  });
}

function spoluUloha(el, api, max) {
  return new Promise(async (hotovo) => {
    const u = uloha(api);
    const a = cislo(1, max - 1), b = cislo(1, max - a);
    el.append(h('div', 'bana-plocha dva', {},
      h('div', 'skupina', {}, poklady(a, 'diamant'), h('b', 'pocet', {}, String(a))),
      h('div', 'znak', {}, '+'),
      h('div', 'skupina', {}, poklady(b, 'zlato'), h('b', 'pocet', {}, String(b))),
      h('div', 'znak', {}, '='), h('div', 'znak otaz', {}, '?')));
    api.opakuj(['spolu']);
    await cislaTlacidla(a + b, max, u, api);
    hotovo(u.chyby);
  });
}

function zostaloUloha(el, api, max) {
  return new Promise(async (hotovo) => {
    const u = uloha(api);
    const a = cislo(2, max), b = cislo(1, a - 1);
    const v = poklady(a, 'diamant');
    el.append(h('div', 'bana-plocha dva', {},
      h('div', 'skupina', {}, v, h('b', 'pocet', {}, `${a} − ${b} = ?`))));
    const jamky = [...v.querySelectorAll('.poklad')];
    jamky.slice(a - b).forEach((p, i) => setTimeout(() => { p.classList.add('odkotula'); zvuk.krok(); }, 900 + i * 250));
    api.opakuj(['zostalo']);
    await cislaTlacidla(a - b, max, u, api);
    hotovo(u.chyby);
  });
}

// ======================================================================
// PÍSMENKÁ
// ======================================================================
const PISMENKA_UROVNE = {
  1: [['pismeno', 2, false]],
  2: [['pismeno', 3, false]],
  3: [['pismeno', 3, true], ['obrazok', 3]],
  4: [['pismeno', 4, true], ['obrazok', 3]],
  5: [['pismeno', 4, true], ['obrazok', 4]],
};
const vsetkyPismena = [...new Set(SLOVA.map((w) => w.p))];
function moznostiPismen(spravne, pocet, podobne) {
  const s = new Set([spravne]);
  if (podobne && PODOBNE[spravne]) s.add(PODOBNE[spravne]);
  while (s.size < pocet) s.add(nahodne(vsetkyPismena));
  return zamiesaj([...s]);
}
let posledneSlova = [];
function vyberSlovo() {
  let w; do { w = nahodne(SLOVA); } while (posledneSlova.includes(w.id));
  posledneSlova = [...posledneSlova.slice(-12), w.id];
  return w;
}

function pismenoUloha(el, api, pocet, podobne) {
  return new Promise((hotovo) => {
    const u = uloha(api);
    const w = vyberSlovo();
    const obr = h('button', 'obrazok-karta', { 'aria-label': w.slovo }, h('span', '', {}, w.obr));
    tukni(obr, () => povedz('q_' + w.id));
    const rad = h('div', 'pismena');
    for (const p of moznostiPismen(w.p, pocet, podobne)) {
      const b = h('button', 'pismeno-kocka', { 'data-p': p }, h('span', '', {}, p));
      b.style.backgroundImage = `url(${texturaURL('dosky')})`;
      tukni(b, async () => {
        if (rad.classList.contains('zamknute')) return;
        if (p === w.p) {
          rad.classList.add('zamknute'); b.classList.add('spravne'); zvuk.dobre();
          await povedz(['a_' + w.id, pochvala()]);
          await api.mostik(p);
          hotovo(u.chyby);
        } else {
          zatras(b); b.classList.add('vyrad');
          await povedz('p_' + p);
          await u.zle(() => rad.querySelector(`[data-p="${w.p}"]`).classList.add('blika'));
        }
      });
      rad.append(b);
    }
    el.append(h('div', 'pismenka-plocha', {}, obr, rad));
    api.opakuj(['q_' + w.id]);
  });
}

function obrazokPismenoUloha(el, api, pocet) {
  return new Promise((hotovo) => {
    const u = uloha(api);
    const w = vyberSlovo();
    const ine = zamiesaj(SLOVA.filter((x) => x.p !== w.p)).filter((x, i, a) => a.findIndex((y) => y.p === x.p) === i).slice(0, pocet - 1);
    const pismeno = h('div', 'pismeno-kocka velke', {}, h('span', '', {}, w.p));
    pismeno.style.backgroundImage = `url(${texturaURL('dosky')})`;
    tukni(pismeno, () => povedz('k_' + w.p));
    const rad = h('div', 'obrazky');
    for (const x of zamiesaj([w, ...ine])) {
      const b = h('button', 'obrazok-karta male', { 'data-id': x.id, 'aria-label': x.slovo }, h('span', '', {}, x.obr));
      tukni(b, async () => {
        if (rad.classList.contains('zamknute')) return;
        if (x === w) {
          rad.classList.add('zamknute'); b.classList.add('spravne'); zvuk.dobre();
          await povedz(['a_' + w.id, pochvala()]);
          await api.mostik(w.p);
          hotovo(u.chyby);
        } else {
          zatras(b); b.classList.add('vyrad');
          await povedz('w_' + x.id);
          await u.zle(() => rad.querySelector(`[data-id="${w.id}"]`).classList.add('blika'));
        }
      });
      rad.append(b);
    }
    el.append(h('div', 'pismenka-plocha', {}, pismeno, rad));
    api.opakuj(['k_' + w.p]);
  });
}

// ======================================================================
// CESTIČKA (šípky)
// ======================================================================
const CESTA_UROVNE = {
  1: [['krok', 4, 0, 2, 4]],
  2: [['krok', 5, 4, 3, 6]],
  3: [['plan', 4, 0, 2, 4], ['krok', 5, 5, 4, 7]],
  4: [['plan', 5, 4, 3, 6]],
  5: [['plan', 6, 7, 5, 8]],
};
const SMERY = { hore: [0, -1], dole: [0, 1], vlavo: [-1, 0], vpravo: [1, 0] };
const SIPKY = { hore: '⬆', dole: '⬇', vlavo: '⬅', vpravo: '➡' };

function vytvorMapu(n, prekazok, minD, maxD) {
  for (let pokus = 0; pokus < 500; pokus++) {
    const bunky = n * n;
    const s = cislo(0, bunky - 1), c = cislo(0, bunky - 1);
    if (s === c) continue;
    const prek = new Set(zamiesaj([...Array(bunky).keys()].filter((i) => i !== s && i !== c)).slice(0, prekazok));
    // BFS
    const dist = new Map([[s, 0]]), fr = [s];
    while (fr.length) { const v = fr.shift(); const x = v % n, y = Math.floor(v / n);
      for (const [dx, dy] of Object.values(SMERY)) { const nx = x + dx, ny = y + dy, w = ny * n + nx;
        if (nx < 0 || ny < 0 || nx >= n || ny >= n || prek.has(w) || dist.has(w)) continue; dist.set(w, dist.get(v) + 1); fr.push(w); } }
    const d = dist.get(c);
    if (d != null && d >= minD && d <= maxD) return { n, start: s, ciel: c, prek, dlzka: d };
  }
  return { n, start: 0, ciel: n * n - 1, prek: new Set(), dlzka: 2 * (n - 1) };
}

function cestaUloha(el, api, rezim, n, prekazok, minD, maxD) {
  return new Promise((hotovo) => {
    const u = uloha(api);
    const m = vytvorMapu(n, prekazok, minD, maxD);
    let poz = m.start, beziProgram = false;
    const plocha = h('div', 'cesta-mapa', { style: { '--n': n } });
    const druhy = ['strom', 'kamen', 'voda'];
    for (let i = 0; i < n * n; i++) {
      const b = stvorec(m.prek.has(i) ? (i % 3 === 2 ? 'voda' : i % 3 === 1 ? 'kamen' : 'trava') : 'trava', 'pole');
      if (m.prek.has(i)) { b.classList.add('prekazka', druhy[i % 3]); if (i % 3 === 0) b.append(h('span', 'stromcek', {}, '🌳')); if (i % 3 === 1) b.append(h('span', 'stromcek', {}, '🪨')); }
      plocha.append(b);
    }
    const ovca = h('div', 'figurka ovca2d', {}, '🐑');
    const kubo = h('div', 'figurka', {}, kubkoSVG());
    plocha.append(ovca, kubo);
    const umiest = (f, i) => { f.style.setProperty('--x', i % n); f.style.setProperty('--y', Math.floor(i / n)); };
    umiest(ovca, m.ciel); umiest(kubo, poz);

    const krok = (smer) => {
      const [dx, dy] = SMERY[smer]; const x = poz % n + dx, y = Math.floor(poz / n) + dy, w = y * n + x;
      if (x < 0 || y < 0 || x >= n || y >= n || m.prek.has(w)) return false;
      poz = w; umiest(kubo, poz); zvuk.krok(); return true;
    };
    const vyhra = async () => {
      sipky.classList.add('zamknute'); zvuk.bee(); ovca.classList.add('skace'); kubo.classList.add('skace');
      await cakaj(600); await u.dobre(); hotovo(u.chyby);
    };
    const program = [];
    const pas = h('div', 'program');
    const kreslPas = () => pas.replaceChildren(...program.map((s, i) => { const b = h('button', 'prog-sipka', {}, SIPKY[s]); tukni(b, () => { if (beziProgram) return; program.splice(i, 1); zvuk.zober(); kreslPas(); }); return b; }),
      ...Array.from({ length: Math.max(0, Math.min(10, m.dlzka + 2) - program.length) }, () => h('span', 'prog-prazdne')));
    const sipky = h('div', 'sipky');
    for (const s of ['hore', 'vlavo', 'vpravo', 'dole']) {
      const b = h('button', 'sipka ' + s, { 'aria-label': s }, SIPKY[s]);
      tukni(b, async () => {
        if (beziProgram || sipky.classList.contains('zamknute')) return;
        if (rezim === 'krok') {
          povedz(s);
          if (!krok(s)) { zvuk.bum(); zatras(kubo); await cakaj(150); await povedz('narazil'); await u.zle(null); return; }
          if (poz === m.ciel) vyhra();
        } else {
          if (program.length >= Math.min(10, m.dlzka + 2)) { zatras(pas); return; }
          program.push(s); zvuk.klik(); povedz(s); kreslPas();
        }
      });
      sipky.append(b);
    }
    const spusti = h('button', 'spusti', { 'aria-label': 'Choď' }, '▶');
    tukni(spusti, async () => {
      if (beziProgram || !program.length) { if (!program.length) zatras(pas); return; }
      beziProgram = true;
      for (let i = 0; i < program.length; i++) {
        pas.children[i].classList.add('aktivna');
        povedz(program[i]);
        await cakaj(350);
        if (!krok(program[i])) { zvuk.bum(); zatras(kubo); break; }
        await cakaj(350);
        pas.children[i].classList.remove('aktivna');
        if (poz === m.ciel) break;
      }
      if (poz === m.ciel) { beziProgram = false; vyhra(); return; }
      await cakaj(400);
      await povedz('nedosiel');
      poz = m.start; umiest(kubo, poz);
      pas.querySelectorAll('.aktivna').forEach((x) => x.classList.remove('aktivna'));
      beziProgram = false;
      await u.zle(null);
    });
    const ovladanie = h('div', 'cesta-ovladanie', {}, sipky);
    if (rezim === 'plan') { kreslPas(); ovladanie.append(h('div', 'plan-riadok', {}, pas, spusti)); }
    el.append(h('div', 'cesta-plocha' + (rezim === 'plan' ? ' plan' : ''), {}, plocha, ovladanie));
    api.opakuj([rezim === 'krok' ? 'cestaKrok' : 'cestaPlan']);
  });
}

// ======================================================================
// spustenie kola
// ======================================================================
const STANICE_DEF = {
  stavba: { uroven: STAVBA_UROVNE, intro: 'stavbaIntro', ulohy: { veza: vezaUloha, kopia: kopiaUloha, vzor: vzorUloha, obrazok: obrazokUloha } },
  bana: { uroven: BANA_UROVNE, intro: 'banaIntro', ulohy: { kopanie: kopanieUloha, porovnaj: porovnajUloha, spolu: spoluUloha, zostalo: zostaloUloha } },
  pismenka: { uroven: PISMENKA_UROVNE, intro: 'pismenkaIntro', ulohy: { pismeno: pismenoUloha, obrazok: obrazokPismenoUloha } },
  cesta: { uroven: CESTA_UROVNE, intro: 'cestaIntro', ulohy: { krok: (el, api, ...a) => cestaUloha(el, api, 'krok', ...a), plan: (el, api, ...a) => cestaUloha(el, api, 'plan', ...a) } },
};
export const MAX_UROVEN = 5;

// Odohrá kolo v elemente `koren`. Vráti počet chýb, alebo null, keď dieťa odíde na ostrov.
export function hrajKolo(id, uroven, koren, { naOdchod, prvyRaz }) {
  const def = STANICE_DEF[id];
  return new Promise(async (koniec) => {
    let odisiel = false;
    const spat = h('button', 'tl-spat', { 'aria-label': 'Späť na ostrov' }, '🏝️');
    const opakujTl = h('button', 'tl-opakuj', { 'aria-label': 'Zopakuj' }, '🔊');
    const postup = h('div', 'postup', {}, Array.from({ length: ULOH_V_KOLE }, () => h('i')));
    const plocha = h('div', 'plocha');
    let most = null;
    if (id === 'pismenka') {
      most = h('div', 'most', {}, h('div', 'breh'), ...Array.from({ length: ULOH_V_KOLE }, () => h('div', 'medzera')), h('div', 'breh ciel', {}, h('span', 'truhla', {}, '🎁')));
      most.style.setProperty('--lava', `url(${texturaURL('lava')})`);
    }
    koren.replaceChildren(h('div', 'stanica ' + id, {}, h('div', 'horna-lista', {}, spat, postup, opakujTl), plocha, most));
    let opakovat = [];
    tukni(opakujTl, () => povedz(opakovat));
    tukni(spat, () => { odisiel = true; povedz([]); naOdchod?.(); koniec(null); });
    let chyby = 0, mostikIdx = 0;
    const api = {
      el: plocha,
      opakuj(kluce) { opakovat = kluce; prednacitaj(kluce); povedz(kluce); },
      async mostik(p) {
        const m = most?.querySelectorAll('.medzera')[mostikIdx++]; if (!m) return;
        const k = h('div', 'pismeno-kocka mala pada', {}, h('span', '', {}, p)); k.style.backgroundImage = `url(${texturaURL('dosky')})`;
        m.append(k); zvuk.poloz(); await cakaj(300);
      },
    };
    if (prvyRaz) await povedz(def.intro);
    const typy = def.uroven[uroven] || def.uroven[1];
    for (let i = 0; i < ULOH_V_KOLE; i++) {
      if (odisiel) return;
      plocha.replaceChildren();
      const [typ, ...arg] = i === 0 || typy.length === 1 ? typy[0] : nahodne(typy);
      const c = await def.ulohy[typ](plocha, api, ...arg);
      if (odisiel) return;
      chyby += c;
      postup.children[i].classList.add('hotovo');
      postup.children[i].style.backgroundImage = `url(${kockaURL(nahodne(['tehla', 'zlato', 'diamant', 'dosky']))})`;
      await cakaj(400);
    }
    if (most) {
      const kb = h('div', 'kubko-most', {}, kubkoSVG()); most.append(kb);
      await cakaj(50); kb.classList.add('ide'); await cakaj(1800); zvuk.fanfara(); most.querySelector('.truhla').classList.add('otvorena');
      await cakaj(700);
    }
    koniec(chyby);
  });
}
