// Grafy a přehledy pro domovskou obrazovku: čárový graf po dnech (s bublinou po klepnutí), kalendář řady,
// tabulka násobilky obarvená podle stavu příkladů a prstenec denního cíle. Vše čisté SVG/HTML, bez knihoven.
import * as T from './trenink.js';
import { h } from './psani.js';

const NS = 'http://www.w3.org/2000/svg';
const s = (tag, attrs = {}, text) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  return e;
};
const pekne = (v) => { // hezké horní číslo osy
  if (v <= 0) return 1;
  const r = 10 ** Math.floor(Math.log10(v)), n = v / r;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * r;
};
const cislo = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');

// data: pole bodů; hodnota(x) → číslo; cil: vodorovná čárkovaná čára; max: pevný vrch osy
export function kreslicart(data, { hodnota, cil = null, max = null, jednotka = '', plocha = false, popis, datum }) {
  const obal = h('div', { class: 'graf' });
  if (!data.length) { obal.append(h('p', { class: 'male' }, 'Zatím žádná data.')); return obal; }
  const W = 600, H = 190, L = 34, R = 14, Tp = 14, B = 26;
  const hodnoty = data.map(hodnota);
  const surovy = max ?? Math.max(...hodnoty, cil ?? 0) * 1.12;
  const krokOsy = pekne(surovy / 4);
  const vrch = Math.max(krokOsy, Math.ceil(surovy / krokOsy - 1e-9) * krokOsy);
  const x = (i) => (data.length === 1 ? L + (W - L - R) / 2 : L + (i * (W - L - R)) / (data.length - 1));
  const y = (v) => Tp + (1 - v / vrch) * (H - Tp - B);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'graf-svg', role: 'img' });
  // mřížka
  for (let v = 0; v <= vrch + 1e-9; v += krokOsy) {
    const yy = y(v);
    svg.append(s('line', { x1: L, x2: W - R, y1: yy, y2: yy, class: 'mrizka' }));
    svg.append(s('text', { x: L - 6, y: yy + 4, class: 'osa', 'text-anchor': 'end' }, cislo(v)));
  }
  // popisky dnů: první, poslední a pár mezi
  const krok = Math.max(1, Math.ceil(data.length / 6));
  data.forEach((d, i) => {
    if (i % krok && i !== data.length - 1) return;
    if (i !== data.length - 1 && data.length - 1 - i < krok / 2) return;
    const okraj = data.length > 1 && i === data.length - 1 ? 'end' : data.length > 1 && i === 0 ? 'start' : 'middle';
    svg.append(s('text', { x: x(i) + (okraj === 'end' ? 4 : okraj === 'start' ? -4 : 0), y: H - 6, class: 'osa', 'text-anchor': okraj }, datum(d.den)));
  });
  if (cil != null) {
    svg.append(s('line', { x1: L, x2: W - R, y1: y(cil), y2: y(cil), class: 'cil-cara' }));
    svg.append(s('text', { x: W - R, y: y(cil) - 5, class: 'osa cil-text', 'text-anchor': 'end' }, `cíl ${cislo(cil)}${jednotka}`));
  }
  const body = hodnoty.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  if (plocha && data.length > 1) svg.append(s('polygon', { points: `${x(0)},${y(0)} ${body} ${x(data.length - 1)},${y(0)}`, class: 'plocha' }));
  if (data.length > 1) svg.append(s('polyline', { points: body, class: 'cara' }));
  hodnoty.forEach((v, i) => svg.append(s('circle', { cx: x(i), cy: y(v), r: 4.5, class: 'bod' + (i === data.length - 1 ? ' posledni' : '') })));
  // přímý popisek jen u posledního dne
  const pv = hodnoty[hodnoty.length - 1];
  svg.append(s('text', { x: Math.min(x(data.length - 1), W - R - 4), y: y(pv) - 10, class: 'popisek', 'text-anchor': data.length > 1 ? 'end' : 'middle' }, cislo(pv) + jednotka));
  // bublina při najetí / klepnutí
  const zamer = s('line', { y1: Tp, y2: H - B, class: 'zamer', visibility: 'hidden' });
  const zvyrazni = s('circle', { r: 7, class: 'bod-vybrany', visibility: 'hidden' });
  svg.append(zamer, zvyrazni);
  const vrstva = s('rect', { x: 0, y: 0, width: W, height: H, fill: 'transparent' });
  svg.append(vrstva);
  const bublina = h('div', { class: 'graf-bublina', hidden: '' });
  const ukaz = (e) => {
    const r = svg.getBoundingClientRect();
    const vx = ((e.clientX - r.left) / r.width) * W;
    let i = 0, nej = Infinity;
    data.forEach((_, k) => { const d = Math.abs(x(k) - vx); if (d < nej) { nej = d; i = k; } });
    zamer.setAttribute('x1', x(i)); zamer.setAttribute('x2', x(i)); zamer.setAttribute('visibility', 'visible');
    zvyrazni.setAttribute('cx', x(i)); zvyrazni.setAttribute('cy', y(hodnoty[i])); zvyrazni.setAttribute('visibility', 'visible');
    bublina.textContent = popis(data[i]);
    bublina.hidden = false;
    const px = (x(i) / W) * 100;
    bublina.style.left = `clamp(0px, calc(${px}% - 110px), calc(100% - 220px))`;
    bublina.style.top = `${Math.max(0, (y(hodnoty[i]) / H) * r.height - 58)}px`;
  };
  const skryj = () => { bublina.hidden = true; zamer.setAttribute('visibility', 'hidden'); zvyrazni.setAttribute('visibility', 'hidden'); };
  vrstva.addEventListener('pointermove', ukaz);
  vrstva.addEventListener('pointerdown', ukaz);
  vrstva.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') skryj(); });
  obal.append(svg, bublina);
  return obal;
}

// kalendář posledních 5 týdnů (pondělí první), dny se splněným cílem hoří
export function kalendar(stav, dnes) {
  const [y, m, d] = dnes.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12);
  const odPondeli = (dt.getDay() + 6) % 7;
  const start = T.posunDen(dnes, -odPondeli - 28);
  const mrizka = h('div', { class: 'kalendar' });
  for (const n of ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne']) mrizka.append(h('div', { class: 'kal-hlava' }, n));
  for (let i = 0; i < 35; i++) {
    const k = T.posunDen(start, i);
    const z = stav.dny[k];
    const budouci = k > dnes;
    const tr = z && z.ms > 0;
    const cls = budouci ? 'budouci' : T.splneno(stav, k) ? 'splneno' : tr ? 'trochu' : '';
    const min = tr ? Math.round(z.ms / 60000) : 0;
    mrizka.append(h('div', { class: `kal-den ${cls}${k === dnes ? ' dnes' : ''}`, title: budouci ? '' : tr ? `${min} min, ${z.n} příkladů` : 'bez tréninku' },
      h('span', { class: 'kal-cislo' }, String(Number(k.slice(8)))),
      cls === 'splneno' ? h('span', { class: 'kal-plamen' }, '🔥') : tr ? h('span', { class: 'kal-min' }, `${min}′`) : null));
  }
  return mrizka;
}

// tabulka 10×10: násobení řádek a × sloupec b; dělení (a·b) : b na stejném místě
export function tabulka(stav, op) {
  const cil = stav.nast.cilRychlost * 1000;
  const aktivni = new Set(T.aktivniFakta(stav.nast));
  const obal = h('div', { class: 'tabulka-obal' });
  const g = h('div', { class: 'tabulka' });
  const info = h('div', { class: 'tabulka-info' }, 'Klepni na políčko.');
  g.append(h('div', { class: 'tab-roh' }, op === 'x' ? '·' : ':'));
  for (let b = 1; b <= 10; b++) g.append(h('div', { class: 'tab-hlava' }, String(b)));
  for (let a = 1; a <= 10; a++) {
    g.append(h('div', { class: 'tab-hlava' }, op === 'x' ? String(a) : `${a}·`));
    for (let b = 1; b <= 10; b++) {
      const klic = op === 'x' ? `${a}x${b}` : `${a * b}:${b}`;
      const z = stav.fakta[klic];
      const st = T.stavFaktu(z, cil);
      const m = T.medianFaktu(z);
      const f = T.rozlozFakt(klic);
      const nazev = { novy: 'zatím nebylo', slaby: 'chyba nebo pomalu', ucim: 'učím se', zvladnuty: 'zvládnuto' }[st];
      const popis = `${f.text} = ${f.vysledek} · ${nazev}` + (m ? ` · ${cislo(m / 1000)} s` : '') + (z?.n ? ` · ${z.ok}/${z.n} správně` : '');
      const c = h('button', { class: `tab-bunka st-${st}${aktivni.has(klic) ? '' : ' vypnuto'}`, title: popis, 'aria-label': popis }, m ? cislo(m / 1000) : '');
      c.onclick = () => { info.textContent = popis; };
      g.append(c);
    }
  }
  obal.append(g, info);
  return obal;
}

// prstenec denního cíle
export function prstenec(podil, velky, maly) {
  const r = 52, o = 2 * Math.PI * r, p = Math.max(0, Math.min(1, podil));
  const svg = s('svg', { viewBox: '0 0 130 130', class: 'prstenec' + (p >= 1 ? ' hotovo' : '') });
  svg.append(s('circle', { cx: 65, cy: 65, r, class: 'prst-stopa' }));
  svg.append(s('circle', { cx: 65, cy: 65, r, class: 'prst-plneni', 'stroke-dasharray': `${o * p} ${o}`, transform: 'rotate(-90 65 65)' }));
  svg.append(s('text', { x: 65, y: 66, class: 'prst-velky', 'text-anchor': 'middle' }, velky));
  svg.append(s('text', { x: 65, y: 88, class: 'prst-maly', 'text-anchor': 'middle' }, maly));
  return svg;
}
