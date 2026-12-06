// Statek v Kounicích: kreslení (canvas, bez DOM) a efekty budov. Data: data/statek.json.
// stavStatku = { budovy: { dum: 0..3, staj: 0..3, jizdarna: 0..2 }, zvirata: [id], ozdoby: [id] }
import { nakresliKone } from './kun.js';

export const novyStatek = () => ({ budovy: { dum: 0, staj: 0, jizdarna: 0 }, zvirata: [], ozdoby: [] });
export const uroven = (s, id) => s?.budovy?.[id] || 0;
export const boxuNavic = (s) => uroven(s, 'staj');                 // každá úroveň stáje = +1 box
export const odpocinekMene = (s) => (uroven(s, 'jizdarna') >= 1 ? 1 : 0);
export const rustHribat = (s, zaklad) => (uroven(s, 'jizdarna') >= 2 ? Math.min(zaklad, 7) : zaklad);
// dohromady utraceno za statek (pro vizitku a statistiku)
export function hodnotaStatku(s, data) {
  let n = 0;
  for (const b of data.budovy) for (let i = 1; i <= uroven(s, b.id); i++) n += b.urovne[i]?.cena || 0;
  for (const z of data.zvirata) if (s.zvirata.includes(z.id)) n += z.cena;
  for (const o of data.ozdoby) if (s.ozdoby.includes(o.id)) n += o.cena;
  return n;
}

export const W = 720, H = 340;
const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
// kde se kdo prochází: [střed x, střed y, rozsah x, rozsah y]
const OBLASTI = { dvur: [175, 285, 115, 28], louka: [395, 290, 80, 22], rybnik: [360, 188, 34, 7] };

function strecha(c, x, y, w, h, barva) {
  c.fillStyle = barva; c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + w / 2, y - h); c.lineTo(x + w + 8, y); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 1;
  for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x - 8 + (i * (w / 2 + 8)) / 5, y - (i * h) / 5); c.lineTo(x + w + 8 - (i * (w / 2 + 8)) / 5, y - (i * h) / 5); c.stroke(); }
}
function okno(c, x, y, w = 16, h = 16) {
  c.fillStyle = '#fff'; c.fillRect(x - 2, y - 2, w + 4, h + 4);
  c.fillStyle = '#9fd3ec'; c.fillRect(x, y, w, h);
  c.fillStyle = '#fff'; c.fillRect(x + w / 2 - 1, y, 2, h); c.fillRect(x, y + h / 2 - 1, w, 2);
}
function dvere(c, x, y, w = 18, h = 30, barva = '#8a5a35') {
  c.fillStyle = barva; c.beginPath(); c.roundRect(x, y - h, w, h, [w / 2, w / 2, 0, 0]); c.fill();
  c.fillStyle = '#f1c40f'; c.beginPath(); c.arc(x + w - 5, y - h / 2, 1.8, 0, 7); c.fill();
}
function kour(c, x, y, t) {
  for (let i = 0; i < 4; i++) {
    const f = (t * 0.35 + i / 4) % 1;
    c.fillStyle = `rgba(240,240,240,${0.7 * (1 - f)})`;
    c.beginPath(); c.arc(x + Math.sin(f * 5 + i) * 6 + f * 14, y - f * 50, 5 + f * 9, 0, 7); c.fill();
  }
}
function praporek(c, x, y, t, barva) {
  c.strokeStyle = '#5d4037'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 22); c.stroke();
  c.fillStyle = barva; c.beginPath(); c.moveTo(x, y - 22);
  for (let i = 0; i <= 6; i++) c.lineTo(x + i * 3, y - 22 + Math.sin(t * 6 + i * 0.8) * 1.6 + (i / 6) * 4);
  c.lineTo(x, y - 12); c.closePath(); c.fill();
}

function dum(c, lvl, t) {
  const zaklad = 222;
  if (lvl === 0) {
    const x = 80, w = 86, h = 52;
    c.fillStyle = '#f3e3c3'; c.fillRect(x, zaklad - h, w, h);
    strecha(c, x, zaklad - h, w, 38, '#a0522d');
    okno(c, x + 14, zaklad - 38); dvere(c, x + 52, zaklad);
  } else if (lvl === 1) {
    const x = 60, w = 140, h = 62;
    c.fillStyle = '#4e342e'; c.fillRect(x + 100, zaklad - h - 52, 14, 36); kour(c, x + 107, zaklad - h - 54, t);
    c.fillStyle = '#fff3dc'; c.fillRect(x, zaklad - h, w, h);
    strecha(c, x, zaklad - h, w, 48, '#c0392b');
    okno(c, x + 16, zaklad - 44, 20, 18); okno(c, x + 100, zaklad - 44, 20, 18); dvere(c, x + 60, zaklad, 22, 36);
    c.fillStyle = '#e74c3c'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + 14 + i * 5, zaklad - 22, 2.5, 0, 7); c.fill(); }
  } else if (lvl === 2) {
    const x = 50, w = 160, h = 104;
    c.fillStyle = '#4e342e'; c.fillRect(x + 118, zaklad - h - 50, 14, 34); kour(c, x + 125, zaklad - h - 52, t);
    c.fillStyle = '#fff8e8'; c.fillRect(x, zaklad - h, w, h);
    c.fillStyle = '#e8d3a8'; c.fillRect(x, zaklad - 52, w, 4);
    strecha(c, x, zaklad - h, w, 52, '#b03a2e');
    for (const ox of [18, 70, 122]) okno(c, x + ox, zaklad - 92, 20, 20);
    okno(c, x + 18, zaklad - 40, 20, 18); okno(c, x + 122, zaklad - 40, 20, 18); dvere(c, x + 68, zaklad, 24, 38);
    // balkon s muškáty
    c.fillStyle = '#8a5a35'; c.fillRect(x + 56, zaklad - 66, 48, 5);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#e74c3c' : '#ff6fa8'; c.beginPath(); c.arc(x + 59 + i * 6, zaklad - 68, 3, 0, 7); c.fill(); }
    c.fillStyle = '#27ae60'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(x + 61 + i * 6, zaklad - 64, 2, 0, 7); c.fill(); }
  } else {
    const x = 60, w = 140, h = 98;
    const vez = (vx, vh) => {
      c.fillStyle = '#fdf6ea'; c.fillRect(vx, zaklad - vh, 34, vh);
      c.fillStyle = '#5b6fb0'; c.beginPath(); c.moveTo(vx - 6, zaklad - vh); c.lineTo(vx + 17, zaklad - vh - 46); c.lineTo(vx + 40, zaklad - vh); c.closePath(); c.fill();
      okno(c, vx + 9, zaklad - vh + 18, 16, 20);
      praporek(c, vx + 17, zaklad - vh - 44, t, '#ff6fa8');
    };
    vez(x - 28, 136); vez(x + w - 6, 136);
    c.fillStyle = '#fffaf0'; c.fillRect(x, zaklad - h, w, h);
    for (let i = 0; i < 7; i++) c.fillRect(x + i * 21, zaklad - h - 10, 12, 10); // cimbuří
    for (const ox of [16, 62, 108]) okno(c, x + ox, zaklad - 86, 16, 22);
    okno(c, x + 16, zaklad - 42, 16, 20); okno(c, x + 108, zaklad - 42, 16, 20);
    dvere(c, x + 56, zaklad, 28, 46, '#6d4c41');
    c.font = `22px ${EMOJI}`; c.textAlign = 'center'; c.fillText('👑', x + w / 2, zaklad - h - 14);
  }
}

function staj(c, lvl) {
  const n = 3 + lvl, w = 34 * n + 20, x = 640 - w, zaklad = 214, h = 58;
  c.fillStyle = '#a1662f'; c.fillRect(x, zaklad - h, w, h);
  c.strokeStyle = 'rgba(0,0,0,0.15)'; c.lineWidth = 1;
  for (let yy = zaklad - h + 8; yy < zaklad; yy += 8) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
  strecha(c, x, zaklad - h, w, lvl >= 3 ? 46 : 32, '#6d4c41');
  if (lvl >= 3) { c.fillStyle = '#f4d03f'; c.fillRect(x + w / 2 - 16, zaklad - h - 26, 32, 18); c.fillStyle = '#e1b12c'; for (let i = 0; i < 5; i++) c.fillRect(x + w / 2 - 14 + i * 6, zaklad - h - 26, 2, 18); }
  for (let i = 0; i < n; i++) {
    const bx = x + 12 + i * 34;
    c.fillStyle = '#5d3b1c'; c.fillRect(bx, zaklad - 40, 26, 40);
    c.fillStyle = '#7b4f2b'; c.fillRect(bx + 2, zaklad - 20, 22, 18);
    c.strokeStyle = '#f5e6c8'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx + 2, zaklad - 20); c.lineTo(bx + 24, zaklad - 2); c.moveTo(bx + 24, zaklad - 20); c.lineTo(bx + 2, zaklad - 2); c.stroke();
  }
  c.strokeStyle = '#f1c40f'; c.lineWidth = 3; c.beginPath(); c.arc(x + w / 2, zaklad - h - 10, 6, Math.PI * 0.15, Math.PI * 0.85, true); c.stroke(); // podkova pro štěstí
}

function jizdarna(c, lvl) {
  const x = 500, y = 248, w = 200, h = 70;
  c.fillStyle = '#e3c493'; c.beginPath(); c.roundRect(x, y, w, h, 30); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.roundRect(x, y, w, h, 30); c.stroke();
  c.fillStyle = '#fff';
  for (let i = 0; i <= 10; i++) { const px = x + 20 + i * 16; c.fillRect(px, y - 6, 3, 10); c.fillRect(px, y + h - 4, 3, 10); }
  if (lvl >= 2) for (const px of [x + 60, x + 140]) {
    c.fillStyle = '#fff'; c.fillRect(px - 10, y + 22, 3, 18); c.fillRect(px + 9, y + 22, 3, 18);
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff' : '#e74c3c'; c.fillRect(px - 10 + i * 5.5, y + 26, 5.5, 4); }
  }
}

function strom(c, x, y, s = 1, jablka = false) {
  c.fillStyle = '#6d4c41'; c.fillRect(x - 5 * s, y - 40 * s, 10 * s, 40 * s);
  c.fillStyle = '#3e8e41';
  for (const [dx, dy, r] of [[0, -62, 26], [-20, -48, 20], [20, -48, 20], [0, -40, 18]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill(); }
  if (jablka) { c.fillStyle = '#e74c3c'; for (const [dx, dy] of [[-14, -54], [10, -66], [18, -44], [-4, -40], [-22, -40], [4, -78]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, 3.4 * s, 0, 7); c.fill(); } }
}
function mlyn(c, x, y, t) {
  c.fillStyle = '#efe3cf'; c.beginPath(); c.moveTo(x - 16, y); c.lineTo(x - 10, y - 56); c.lineTo(x + 10, y - 56); c.lineTo(x + 16, y); c.closePath(); c.fill();
  c.fillStyle = '#8d6e63'; c.beginPath(); c.moveTo(x - 14, y - 56); c.lineTo(x, y - 72); c.lineTo(x + 14, y - 56); c.closePath(); c.fill();
  dvere(c, x - 5, y, 10, 16);
  c.save(); c.translate(x, y - 58); c.rotate(t * 0.9);
  for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillStyle = '#795548'; c.fillRect(-1.5, 0, 3, 40); c.fillStyle = 'rgba(255,255,255,0.9)'; c.fillRect(2, 10, 9, 28); }
  c.restore();
  c.fillStyle = '#5d4037'; c.beginPath(); c.arc(x, y - 58, 3, 0, 7); c.fill();
}
function studna(c, x, y) {
  c.fillStyle = '#9e9e9e'; c.beginPath(); c.ellipse(x, y, 16, 6, 0, 0, 7); c.fill(); c.fillRect(x - 16, y - 16, 32, 16);
  c.fillStyle = '#bdbdbd'; c.beginPath(); c.ellipse(x, y - 16, 16, 6, 0, 0, 7); c.fill();
  c.fillStyle = '#2c3e50'; c.beginPath(); c.ellipse(x, y - 16, 12, 4, 0, 0, 7); c.fill();
  c.fillStyle = '#6d4c41'; c.fillRect(x - 15, y - 44, 3, 28); c.fillRect(x + 12, y - 44, 3, 28);
  c.fillStyle = '#a0522d'; c.beginPath(); c.moveTo(x - 22, y - 40); c.lineTo(x, y - 54); c.lineTo(x + 22, y - 40); c.closePath(); c.fill();
}
function rybnik(c, x, y, t) {
  c.fillStyle = '#5dade2'; c.beginPath(); c.ellipse(x, y, 52, 16, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) { const f = (t * 0.4 + i / 3) % 1; c.beginPath(); c.ellipse(x - 20 + i * 18, y + 2, 6 + f * 10, 2 + f * 3, 0, 0, 7); c.globalAlpha = 1 - f; c.stroke(); c.globalAlpha = 1; }
  c.fillStyle = '#3e8e41'; for (const dx of [-50, -44, 46, 52]) { c.fillRect(x + dx, y - 14, 2, 14); }
}
function houpacka(c, x, y, t) {
  strom(c, x, y, 1.15);
  const a = Math.sin(t * 1.6) * 0.35;
  c.save(); c.translate(x + 14, y - 52); c.rotate(a);
  c.strokeStyle = '#5d4037'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-8, 34); c.moveTo(8, 0); c.lineTo(8, 34); c.stroke();
  c.fillStyle = '#8a5a35'; c.fillRect(-11, 33, 22, 4);
  c.restore();
}
function emoji(c, znak, x, y, px, otoc = false) {
  c.save(); c.translate(x, y); if (otoc) c.scale(-1, 1);
  c.font = `${px}px ${EMOJI}`; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillText(znak, 0, 0);
  c.restore();
}

// kone = [{ vzhled, st }] (nejvýš 6), data = statek.json
export function nakresliStatek(c, s, data, t, kone = []) {
  // nebe, kopce, louka
  const g = c.createLinearGradient(0, 0, 0, 150);
  g.addColorStop(0, '#86cbe8'); g.addColorStop(1, '#dff3fb');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 3; i++) { const x = ((t * 6 + i * 260) % (W + 120)) - 60, y = 30 + i * 18; c.beginPath(); c.arc(x, y, 14, 0, 7); c.arc(x + 16, y - 6, 16, 0, 7); c.arc(x + 34, y, 13, 0, 7); c.fill(); }
  c.fillStyle = '#a9d98a'; c.beginPath(); c.moveTo(0, 150);
  for (let x = 0; x <= W; x += 30) c.lineTo(x, 128 - Math.sin(x * 0.012) * 18 - Math.sin(x * 0.031) * 6);
  c.lineTo(W, 170); c.lineTo(0, 170); c.closePath(); c.fill();
  c.fillStyle = '#7fbf5a'; c.fillRect(0, 160, W, H - 160);
  // cestička k domu
  c.fillStyle = '#d8b98a'; c.beginPath(); c.moveTo(118, 222); c.quadraticCurveTo(150, 280, 110, H); c.lineTo(160, H); c.quadraticCurveTo(190, 280, 140, 222); c.closePath(); c.fill();

  const ma = (id) => s.ozdoby.includes(id);
  const veci = [];
  const pridej = (y, f) => veci.push({ y, f });
  if (ma('mlyn')) pridej(120, () => mlyn(c, 410, 132, t));
  if (ma('houpacka')) pridej(205, () => houpacka(c, 26, 205, t));
  if (ma('rybnik')) pridej(190, () => rybnik(c, 360, 192, t));
  pridej(222, () => dum(c, uroven(s, 'dum'), t));
  pridej(214, () => staj(c, uroven(s, 'staj')));
  if (uroven(s, 'jizdarna')) pridej(248, () => jizdarna(c, uroven(s, 'jizdarna')));
  if (ma('jablon')) pridej(214, () => strom(c, 262, 214, 0.95, true));
  if (ma('studna')) pridej(258, () => studna(c, 300, 258));
  if (ma('tulipany')) pridej(236, () => { for (let i = 0; i < 6; i++) emoji(c, '🌷', 60 + i * 12, 238 + (i % 2) * 3, 15); });
  if (ma('slunecnice')) pridej(230, () => { for (let i = 0; i < 3; i++) emoji(c, '🌻', 222 + i * 14, 232, 22); });
  if (ma('dymne')) pridej(318, () => { emoji(c, '🎃', 40, 322, 22); emoji(c, '🎃', 62, 326, 18); });
  if (ma('ul')) pridej(250, () => emoji(c, '🐝', 24 + Math.sin(t * 3) * 8, 248 + Math.cos(t * 4) * 5, 16));
  // plot mezi dvorem a loukou
  pridej(236, () => {
    c.fillStyle = '#fff';
    for (let x = 300; x < W; x += 18) c.fillRect(x, 220, 3, 18);
    c.fillRect(300, 224, W - 300, 3); c.fillRect(300, 232, W - 300, 3);
  });
  // koně na louce (a jeden v jízdárně, když je)
  kone.slice(0, 6).forEach((k, i) => {
    const vJizdarne = i === 0 && uroven(s, 'jizdarna') > 0;
    const sp = vJizdarne ? 0.45 : 0.08 + (i % 3) * 0.03, ph = i * 2.1;
    const cx = vJizdarne ? 600 : 300 + ((i * 70) % 190) + 40, rx = vJizdarne ? 70 : 30 + (i % 2) * 20;
    const x = cx + Math.sin(t * sp + ph) * rx, y = (vJizdarne ? 290 : 262 + (i % 3) * 18) + (vJizdarne ? Math.cos(t * sp + ph) * 14 : 0);
    const smer = Math.cos(t * sp + ph) >= 0;
    const jde = vJizdarne || Math.abs(Math.cos(t * sp + ph)) > 0.25;
    pridej(y, () => {
      c.save(); c.translate(x, y); c.scale(smer ? 0.42 : -0.42, 0.42);
      nakresliKone(c, k, { t, faze: jde ? t * (vJizdarne ? 9 : 4) : 0, beh: vJizdarne ? 0.8 : jde ? 0.15 : 0 });
      c.restore();
    });
  });
  // zvířátka
  data.zvirata.filter((z) => s.zvirata.includes(z.id)).forEach((z, i) => {
    const o = OBLASTI[z.kde === 'rybnik' && !ma('rybnik') ? 'dvur' : z.kde] || OBLASTI.dvur;
    const sp = z.rychlost * 0.5, ph = i * 1.7 + z.cena;
    const x = o[0] + Math.sin(t * sp + ph) * o[2], y = o[1] + Math.sin(t * sp * 0.63 + ph * 2) * o[3];
    const otoc = Math.cos(t * sp + ph) > 0; // emoji koukají doleva, doprava se otočí
    const hop = z.kde === 'rybnik' ? 0 : Math.abs(Math.sin(t * 7 * z.rychlost + ph)) * 2;
    pridej(y, () => emoji(c, z.ikona, x, y - hop, z.id === 'krava' ? 34 : z.id === 'pav' ? 32 : 26, otoc));
  });
  veci.sort((a, b) => a.y - b.y).forEach((v) => v.f());
}
