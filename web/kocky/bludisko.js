// Bludiská v bani: vygenerované bludisko, ktoré rastie s úrovňou (1–8).
// Prvky: kľúče a dvere rovnakej farby, páka s mrežami, diamanty (východ sa otvorí až po všetkých),
// dvere s príkladom, tma (vidno len okolo lampáša). Hra pozná najkratšiu cestu, takže vie oceniť
// „ani jeden zbytočný krok“. Ovládanie: ťahať prstom po chodbe, šípky, alebo klávesnica.
import { h, zatras, kubkoSVG, cakaj, tukni, nahodne, cislo } from './stanice.js';
import { texturaURL } from './textury.js';
import { zvuk, povedz, pochvala } from './zvuk.js';
import { cislicovnica, vymyslitPriklad } from './hora.js';

export const BLUDISKO_UROVNE = {
  1: [['bludisko', { cw: 6, ch: 4 }]],
  2: [['bludisko', { cw: 7, ch: 5, kluce: 1 }]],
  3: [['bludisko', { cw: 8, ch: 5, diamanty: 3, slucky: 0.12 }]],
  4: [['bludisko', { cw: 9, ch: 6, kluce: 1, paka: true, slucky: 0.06 }]],
  5: [['bludisko', { cw: 10, ch: 6, priklad: 1, diamanty: 2, slucky: 0.1 }]],
  6: [['bludisko', { cw: 11, ch: 7, kluce: 2, paka: true, slucky: 0.06 }]],
  7: [['bludisko', { cw: 12, ch: 7, kluce: 1, diamanty: 2, tma: true, slucky: 0.08 }]],
  8: [['bludisko', { cw: 14, ch: 8, kluce: 2, priklad: 1, diamanty: 3, tma: true, slucky: 0.08 }]],
};

// polomer svetla v tme (lampáš z výbavy svieti ďalej)
let lampas = 0;
export function nastavLampas(t) { lampas = t || 0; }

const FARBY_KLUCOV = ['#e53935', '#1e6fe0'];
const SMERY = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// ---------- generovanie ----------
// Políčka: '#' stena, '.' chodba, 'k0','k1' kľúč, 'd0','d1' dvere, 'L' páka, 'G' mreže, '*' diamant, 'M' dvere s príkladom, 'E' východ
export function vytvorBludisko(o, r = Math.random) {
  const W = o.cw * 2 + 1, H = o.ch * 2 + 1;
  const m = Array.from({ length: H }, () => Array(W).fill('#'));
  const nah = (n) => Math.floor(r() * n);
  // náhodné prehľadávanie do hĺbky → bludisko bez slučiek (strom)
  const navst = new Set(), zasob = [[0, 0]];
  navst.add('0,0'); m[1][1] = '.';
  while (zasob.length) {
    const [cx, cy] = zasob.at(-1);
    const sus = SMERY.map(([dx, dy]) => [cx + dx, cy + dy, dx, dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < o.cw && y < o.ch && !navst.has(x + ',' + y));
    if (!sus.length) { zasob.pop(); continue; }
    const [x, y, dx, dy] = sus[nah(sus.length)];
    m[cy * 2 + 1 + dy][cx * 2 + 1 + dx] = '.'; m[y * 2 + 1][x * 2 + 1] = '.';
    navst.add(x + ',' + y); zasob.push([x, y]);
  }
  const start = [1, 1];
  const bfs = (od, prechodne = (c) => c !== '#') => {
    const d = new Map([[od.join(','), 0]]), pred = new Map(), q = [od];
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of SMERY) {
        const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || d.has(k) || !prechodne(m[ny][nx])) continue;
        d.set(k, d.get(x + ',' + y) + 1); pred.set(k, x + ',' + y); q.push([nx, ny]);
      }
    }
    return { d, pred };
  };
  // východ = najvzdialenejšia bunka
  const { d: d0, pred } = bfs(start);
  let ciel = start, max = -1;
  for (const [k, v] of d0) { const [x, y] = k.split(',').map(Number); if (x % 2 && y % 2 && v > max) { max = v; ciel = [x, y]; } }
  const cesta = []; for (let k = ciel.join(','); k; k = pred.get(k)) cesta.unshift(k.split(',').map(Number));
  // prekážky na hlavnej ceste (v spojovacích políčkach medzi bunkami)
  const prekazky = [];
  for (let i = 0; i < (o.kluce || 0); i++) prekazky.push('d' + i);
  if (o.paka) prekazky.push('G');
  if (o.priklad) prekazky.push('M');
  const poradie = prekazky.length ? prekazky.sort(() => r() - 0.5) : [];
  const spojky = cesta.map((p, i) => [p, i]).filter(([[x, y]]) => (x + y) % 2 === 1);
  const miesta = poradie.map((_, i) => spojky[Math.min(spojky.length - 1, Math.floor(spojky.length * (i + 1) / (poradie.length + 1)))]);
  miesta.forEach(([[x, y]], i) => { m[y][x] = poradie[i]; });
  // oblasti medzi prekážkami
  const oblast = new Map();
  const jePrekazka = (c) => /^(d\d|G|M)$/.test(c);
  { let id = 0; const q = [];
    for (let y = 1; y < H; y += 2) for (let x = 1; x < W; x += 2) {
      if (oblast.has(x + ',' + y)) continue;
      const d = bfs([x, y], (c) => c !== '#' && !jePrekazka(c)).d;
      for (const k of d.keys()) oblast.set(k, id);
      id++; q.length = 0;
    } }
  const naCeste = new Set(cesta.map((p) => p.join(',')));
  const vzdialOdCesty = bfs(start, (c) => c !== '#').d;   // (len na porovnanie hĺbky)
  const slepe = (oid) => {
    const out = [];
    for (let y = 1; y < H; y += 2) for (let x = 1; x < W; x += 2) {
      const k = x + ',' + y;
      if (oblast.get(k) !== oid || naCeste.has(k) || m[y][x] !== '.') continue;
      const steny = SMERY.filter(([dx, dy]) => m[y + dy][x + dx] === '#').length;
      out.push({ x, y, slepa: steny >= 3, hlbka: vzdialOdCesty.get(k) || 0 });
    }
    return out.sort((a, b) => (b.slepa - a.slepa) || (b.hlbka - a.hlbka));
  };
  const poloz = (oid, znak, nahodne = false) => {
    let kandidati = slepe(oid);
    if (!kandidati.length) kandidati = [...oblast].filter(([k, v]) => v === oid).map(([k]) => { const [x, y] = k.split(',').map(Number); return { x, y }; })
      .filter(({ x, y }) => m[y][x] === '.' && (x !== start[0] || y !== start[1]) && (x !== ciel[0] || y !== ciel[1]) && x % 2 && y % 2);
    if (!kandidati.length) return false;
    const c = nahodne ? kandidati[nah(Math.min(kandidati.length, 4))] : kandidati[0];
    m[c.y][c.x] = znak; return true;
  };
  // kľúč / páka pre každú prekážku: v oblasti tesne pred ňou (alebo skôr)
  miesta.forEach(([[x, y]], i) => {
    const c = m[y][x];
    if (c === 'M') return;
    const znak = c === 'G' ? 'L' : 'k' + c.slice(1);
    for (let j = i; j >= 0; j--) {
      const pred = cesta[miesta[j][1] - 1];
      if (poloz(oblast.get(pred.join(',')), znak, true)) return;
    }
    m[y][x] = '.';   // nebolo kam dať kľúč – prekážka zmizne
  });
  // diamanty do rôznych oblastí
  for (let i = 0; i < (o.diamanty || 0); i++) {
    const oblasti = [...new Set(oblast.values())];
    for (let t = 0; t < 10; t++) if (poloz(oblasti[nah(oblasti.length)], '*', true)) break;
  }
  // slučky: zbúrať pár stien, ale len v rámci jednej oblasti (aby sa nedalo obísť dvere)
  if (o.slucky) {
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (m[y][x] !== '#' || (x + y) % 2 !== 1 || r() > o.slucky) continue;
      const [a, b] = x % 2 ? [[x, y - 1], [x, y + 1]] : [[x - 1, y], [x + 1, y]];
      const oa = oblast.get(a.join(',')), ob = oblast.get(b.join(','));
      if (oa != null && oa === ob) m[y][x] = '.';
    }
  }
  m[ciel[1]][ciel[0]] = 'E';
  return { m, W, H, start, ciel };
}

// Najmenší počet krokov (stav: pozícia, kľúče, páka, pozbierané diamanty). Dvere s príkladom sú priechodné.
export function najkratsia(b) {
  const { m, W, H, start } = b;
  const diamanty = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y][x] === '*') diamanty.push(x + ',' + y);
  const vsetky = (1 << diamanty.length) - 1;
  const kod = (x, y, k, l, d) => (((y * W + x) * 4 + k) * 2 + l) * (vsetky + 1) + d;
  const videl = new Set([kod(start[0], start[1], 0, 0, 0)]);
  let vlna = [[start[0], start[1], 0, 0, 0]], kroky = 0;
  while (vlna.length) {
    const dalsia = [];
    for (const [x, y, k, l, d] of vlna) {
      if (m[y][x] === 'E' && d === vsetky) return kroky;
      for (const [dx, dy] of SMERY) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const c = m[ny][nx];
        if (c === '#') continue;
        if (c[0] === 'd' && !(k & (1 << Number(c[1])))) continue;
        if (c === 'G' && !l) continue;
        let nk = k, nl = l, nd = d;
        if (c[0] === 'k') nk |= 1 << Number(c[1]);
        if (c === 'L') nl = 1 - l;
        if (c === '*') nd |= 1 << diamanty.indexOf(nx + ',' + ny);
        const s = kod(nx, ny, nk, nl, nd);
        if (videl.has(s)) continue;
        videl.add(s); dalsia.push([nx, ny, nk, nl, nd]);
      }
    }
    vlna = dalsia; kroky++;
  }
  return Infinity;
}

// ---------- kreslenie ----------
const obrazky = {};
function obr(mat) { if (!obrazky[mat]) { const i = new Image(); i.src = texturaURL(mat); obrazky[mat] = i; } return obrazky[mat]; }
function px(g, t, x0, y0, rady, farby) {
  const s = t / rady[0].length;
  rady.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ' ') { g.fillStyle = farby[c]; g.fillRect(x0 + x * s, y0 + y * s, Math.ceil(s), Math.ceil(s)); } }));
}
const KLUC = ['        ', '  oo    ', ' o  o   ', ' o  oooo', '  oo  o ', '      o ', '        ', '        '];
const DIAMANT = ['        ', '   cc   ', '  cwcc  ', ' cwcccc ', '  cccc  ', '   cc   ', '        ', '        '];
const PAKA = ['        ', '      r ', '     r  ', '    r   ', '   r    ', ' gggggg ', ' gggggg ', '        '];
const PAKA2 = ['        ', ' r      ', '  r     ', '   r    ', '    r   ', ' gggggg ', ' gggggg ', '        '];

function kresli(g, b, t, stav) {
  const { m, W, H } = b;
  g.clearRect(0, 0, W * t, H * t);
  const kamen = obr('kamen');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = m[y][x], X = x * t, Y = y * t;
    if (c === '#') { if (kamen.complete) g.drawImage(kamen, X, Y, t, t); else { g.fillStyle = '#7f838a'; g.fillRect(X, Y, t, t); } continue; }
    g.fillStyle = (x + y) % 2 ? '#3a3340' : '#352f3b'; g.fillRect(X, Y, t, t);
    if (c[0] === 'k' && !stav.kluce.has(c[1])) px(g, t, X, Y, KLUC, { o: FARBY_KLUCOV[c[1]] });
    else if (c[0] === 'd' && !stav.otvorene.has(x + ',' + y)) {
      g.fillStyle = '#8a5a32'; g.fillRect(X + 1, Y + 1, t - 2, t - 2);
      g.fillStyle = FARBY_KLUCOV[c[1]]; g.fillRect(X + t * 0.15, Y + t * 0.4, t * 0.7, t * 0.2);
      g.fillStyle = '#ffd23f'; g.fillRect(X + t * 0.62, Y + t * 0.45, t * 0.12, t * 0.12);
    } else if (c === 'G' && !stav.paka) {
      g.fillStyle = '#9aa3ad'; for (let i = 1; i < 5; i++) g.fillRect(X + i * t / 5 - t * 0.05, Y, t * 0.1, t);
      g.fillRect(X, Y + t * 0.2, t, t * 0.1); g.fillRect(X, Y + t * 0.7, t, t * 0.1);
    } else if (c === 'L') px(g, t, X, Y, stav.paka ? PAKA2 : PAKA, { r: '#c0392b', g: '#7f838a' });
    else if (c === '*' && !stav.diamanty.has(x + ',' + y)) px(g, t, X, Y, DIAMANT, { c: '#5ff3f0', w: '#ffffff' });
    else if (c === 'M' && !stav.otvorene.has(x + ',' + y)) {
      g.fillStyle = '#6f7379'; g.fillRect(X + 1, Y + 1, t - 2, t - 2);
      g.fillStyle = '#ffd23f'; g.font = `900 ${Math.floor(t * 0.7)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', X + t / 2, Y + t / 2 + 1);
    } else if (c === 'E') {
      const otvoreny = stav.diamanty.size >= stav.diamantovSpolu;
      g.fillStyle = '#5dbb3f'; g.fillRect(X + 2, Y + 2, t - 4, t - 4);
      g.fillStyle = otvoreny ? '#c8f5b5' : '#2a2430'; g.fillRect(X + t * 0.25, Y + t * 0.15, t * 0.5, t * 0.75);
      if (!otvoreny) px(g, t * 0.6, X + t * 0.2, Y + t * 0.22, DIAMANT, { c: '#5ff3f0', w: '#ffffff' });
    }
  }
  // tma: vidno len okolo postavičky a to, kde už bol (tlmene)
  if (stav.tma) {
    const R = 2.6 + lampas;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - stav.poz[0], y - stav.poz[1]);
      if (d <= R) { stav.videne.add(x + ',' + y); continue; }
      g.fillStyle = stav.videne.has(x + ',' + y) ? 'rgba(10,8,14,.62)' : '#0a080e';
      g.fillRect(x * t, y * t, t + 0.5, t + 0.5);
    }
  }
}

// ---------- úloha ----------
export function bludiskoUloha(el, api, o) {
  return new Promise((hotovo) => {
    let b, opt;
    for (let pokus = 0; pokus < 20; pokus++) { b = vytvorBludisko(o); opt = najkratsia(b); if (opt < Infinity) break; }
    const stav = { poz: [...b.start], kluce: new Set(), otvorene: new Set(), diamanty: new Set(), paka: false, tma: !!o.tma, videne: new Set(),
      diamantovSpolu: b.m.flat().filter((c) => c === '*').length };
    let kroky = 0, chyby = 0, hotove = false, zaneprazdneny = false;
    const platno = h('canvas', 'bludisko-platno');
    const g = platno.getContext('2d');
    const hrac = h('div', 'bludisko-hrac', {}, kubkoSVG('bludisko-postava'));
    const obal = h('div', 'bludisko-obal', {}, platno, hrac);
    const inventar = h('div', 'bludisko-inventar');
    const krokyEl = h('b', 'bludisko-kroky', {}, '0');
    const sipky = h('div', 'sipky bludisko-sipky');
    const panel = h('div', 'bludisko-panel', {}, inventar, h('div', 'bludisko-pocet', {}, '👣 ', krokyEl), sipky);
    const plocha = h('div', 'bludisko-plocha', {}, obal, panel);
    el.append(plocha);
    let t = 20;
    const rozmer = () => {
      const r = obal.parentElement.getBoundingClientRect();
      const nasirku = r.width > r.height * 1.1;
      const sir = nasirku ? r.width - panel.offsetWidth - 24 : r.width - 8;
      const vys = nasirku ? r.height - 8 : r.height - panel.offsetHeight - 16;
      t = Math.max(10, Math.floor(Math.min(sir / b.W, vys / b.H)));
      platno.width = b.W * t; platno.height = b.H * t;
      platno.style.width = b.W * t + 'px'; platno.style.height = b.H * t + 'px';
      hrac.style.width = hrac.style.height = t + 'px';
      prekresli(true);
    };
    const kreslInventar = () => {
      inventar.replaceChildren(...[
        ...[...stav.kluce].map((k) => { const s = h('span', 'inv-kluc'); s.style.color = FARBY_KLUCOV[k]; s.textContent = '🗝'; return s; }),
        stav.diamantovSpolu ? h('span', 'inv-diamanty', {}, `💎 ${stav.diamanty.size}/${stav.diamantovSpolu}`) : null].filter(Boolean));
    };
    function prekresli(hned = false) {
      kresli(g, b, t, stav);
      hrac.style.transition = hned ? 'none' : 'transform .12s linear';
      hrac.style.transform = `translate(${stav.poz[0] * t}px, ${stav.poz[1] * t}px)`;
      krokyEl.textContent = kroky;
      kreslInventar();
    }

    async function priklad(x, y) {
      zaneprazdneny = true;
      const p = vymyslitPriklad({ max: 20, ops: '+-', prechod: api.uroven >= 8 });
      const displej = h('div', 'displej');
      const okno = h('div', 'bludisko-priklad', {}, h('div', 'rovnica', {}, h('b', '', {}, `${p.a} ${p.op === '+' ? '+' : '−'} ${p.b} =`), displej));
      const klav = cislicovnica(displej, async (v) => {
        if (v === p.c) { zvuk.dobre(); stav.otvorene.add(x + ',' + y); okno.remove(); zaneprazdneny = false; povedz(pochvala()); krok(x - stav.poz[0], y - stav.poz[1]); return; }
        chyby++; zvuk.zle(); zatras(displej); klav.vymaz();
      });
      okno.append(klav.el);
      const zrus = h('button', 'tl-text bludisko-zrus', {}, '✖');
      tukni(zrus, () => { okno.remove(); zaneprazdneny = false; });
      okno.append(zrus);
      obal.append(okno);
      povedz(['bludiskoPriklad', 'n' + p.a, p.op === '+' ? 'plus' : 'minus', 'n' + p.b]);
    }

    function krok(dx, dy) {
      if (hotove || zaneprazdneny) return false;
      const nx = stav.poz[0] + dx, ny = stav.poz[1] + dy;
      if (nx < 0 || ny < 0 || nx >= b.W || ny >= b.H) return false;
      const c = b.m[ny][nx];
      if (c === '#') return false;
      if (c[0] === 'd' && !stav.otvorene.has(nx + ',' + ny)) {
        if (!stav.kluce.has(c[1])) { zvuk.bum(); zatras(hrac); povedz('bludiskoKluc'); return false; }
        stav.otvorene.add(nx + ',' + ny); zvuk.cink();
      }
      if (c === 'G' && !stav.paka) { zvuk.bum(); povedz('bludiskoPaka'); return false; }
      if (c === 'M' && !stav.otvorene.has(nx + ',' + ny)) { priklad(nx, ny); return false; }
      stav.poz = [nx, ny]; kroky++; zvuk.krok();
      if (c[0] === 'k' && !stav.kluce.has(c[1])) { stav.kluce.add(c[1]); zvuk.cink(); }
      if (c === 'L') { stav.paka = !stav.paka; zvuk.uder(); }
      if (c === '*' && !stav.diamanty.has(nx + ',' + ny)) { stav.diamanty.add(nx + ',' + ny); zvuk.cink(); }
      prekresli();
      if (c === 'E') {
        if (stav.diamanty.size < stav.diamantovSpolu) { povedz('bludiskoDiamanty'); return true; }
        koniec();
      }
      return true;
    }

    async function koniec() {
      hotove = true;
      hrac.classList.add('skace'); zvuk.fanfara();
      const presne = kroky <= opt;
      if (kroky > opt * 1.6 + 4) chyby++;
      if (presne) { api.vykon('bludisko_presne'); await povedz('bludiskoPresne'); }
      else await povedz(pochvala());
      off();
      hotovo(chyby);
    }

    // ťahanie prstom: postavička ide za prstom po chodbe
    let tahom = false;
    const policko = (e) => { const r = platno.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / t), Math.floor((e.clientY - r.top) / t)]; };
    const nasleduj = (e) => {
      for (let i = 0; i < 6; i++) {
        const [fx, fy] = policko(e), dx = fx - stav.poz[0], dy = fy - stav.poz[1];
        if (!dx && !dy) return;
        if (Math.abs(dx) + Math.abs(dy) > 3) return;
        const prvy = Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
        const druhy = Math.abs(dx) >= Math.abs(dy) ? [0, Math.sign(dy)] : [Math.sign(dx), 0];
        if (!krok(...prvy) && !(druhy[0] || druhy[1] ? krok(...druhy) : false)) return;
      }
    };
    platno.addEventListener('pointerdown', (e) => { e.preventDefault(); platno.setPointerCapture(e.pointerId); tahom = true; nasleduj(e); });
    platno.addEventListener('pointermove', (e) => { if (tahom) nasleduj(e); });
    for (const ev of ['pointerup', 'pointercancel']) platno.addEventListener(ev, () => { tahom = false; });
    // šípky (podržať = ide ďalej)
    const SIPKY = { hore: ['⬆', 0, -1], vlavo: ['⬅', -1, 0], dole: ['⬇', 0, 1], vpravo: ['➡', 1, 0] };
    for (const [id, [znak, dx, dy]] of Object.entries(SIPKY)) {
      const s = h('button', 'sipka ' + id, { 'aria-label': id }, znak);
      let opak = null;
      s.addEventListener('pointerdown', (e) => { e.preventDefault(); krok(dx, dy); clearInterval(opak); opak = setInterval(() => krok(dx, dy), 170); });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) s.addEventListener(ev, () => clearInterval(opak));
      sipky.append(s);
    }
    const klavesy = (e) => { const s = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (s && el.isConnected) { e.preventDefault(); krok(...s); } };
    window.addEventListener('keydown', klavesy);
    const ro = new ResizeObserver(() => rozmer());
    ro.observe(el);
    const off = () => { window.removeEventListener('keydown', klavesy); ro.disconnect(); };
    // keď dieťa odíde z kola, upraceme
    const sleduj = new MutationObserver(() => { if (!el.isConnected || !plocha.isConnected) { off(); sleduj.disconnect(); } });
    sleduj.observe(document.body, { childList: true, subtree: true });
    obr('kamen').onload = () => prekresli(true); obr('tma');
    requestAnimationFrame(rozmer);
    if (window.__kockyTest) window.__kockyTest.bludisko = { b, stav, krok, opt };
    const kluce = ['bludiskoVon'];
    if (o.kluce) kluce.push('bludiskoKluc');
    if (o.paka) kluce.push('bludiskoPaka');
    if (o.diamanty) kluce.push('bludiskoDiamanty');
    if (o.priklad) kluce.push('bludiskoPriklad');
    if (o.tma) kluce.push('bludiskoTma');
    api.opakuj(api.prvy ? kluce : ['bludiskoVon']);
    api.prvy = false;
  });
}
