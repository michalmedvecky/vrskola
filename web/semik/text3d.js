// Text na dřevěné ceduli / pergamenu: canvas → textura na obdélníku. Používá se pro titulky ve VR,
// cedule s odpověďmi a nápisy ve světě.
import * as THREE from '../three.module.min.js';

export function cedule({ w = 1, h = 0.3, px = 768, styl = 'pergamen', vzdy = false } = {}) {
  const c = document.createElement('canvas');
  c.width = px; c.height = Math.round(px * h / w);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: !vzdy, depthWrite: !vzdy, toneMapped: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  if (vzdy) m.renderOrder = 50;
  m.userData.nastav = (o) => { kresli(ctx, c.width, c.height, styl, o); tex.needsUpdate = true; };
  m.userData.ctx = ctx;
  return m;
}

const BARVY = {
  pergamen: { bg: '#f7ecd2', bg2: '#ead6ad', okraj: '#7a4a1c', text: '#3a2410', nadpis: '#9a3412', pokyn: '#7a5a2a' },
  drevo: { bg: '#8b5a2b', bg2: '#6e4420', okraj: '#3e2410', text: '#fff6e0', nadpis: '#ffd27a', pokyn: '#ffe9b8' },
  dobre: { bg: '#d8f5c8', bg2: '#b8e6a0', okraj: '#2e7d32', text: '#1b4d1e', nadpis: '#2e7d32', pokyn: '#2e7d32' },
  spatne: { bg: '#f9d6cf', bg2: '#f0b8ad', okraj: '#b03a2e', text: '#5a1a12', nadpis: '#b03a2e', pokyn: '#b03a2e' },
  noc: { bg: 'rgba(20,24,40,0.88)', bg2: 'rgba(10,12,24,0.88)', okraj: '#ffd27a', text: '#fff6e0', nadpis: '#ffd27a', pokyn: '#ffe9b8' },
};

function zaobleny(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function zalom(ctx, text, maxW) {
  const radky = [];
  for (const odst of String(text).split('\n')) {
    let r = '';
    for (const slovo of odst.split(' ')) {
      const zk = r ? r + ' ' + slovo : slovo;
      if (ctx.measureText(zk).width > maxW && r) { radky.push(r); r = slovo; } else r = zk;
    }
    radky.push(r);
  }
  return radky;
}

// o: { nadpis, text, pokyn, ikona, styl, zarovnani }
function kresli(ctx, W, H, stylVychozi, o) {
  const b = BARVY[o.styl || stylVychozi] || BARVY.pergamen;
  ctx.clearRect(0, 0, W, H);
  const pad = Math.round(H * 0.08), r = Math.min(W, H) * 0.12;
  const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, b.bg); gr.addColorStop(1, b.bg2);
  zaobleny(ctx, 3, 3, W - 6, H - 6, r); ctx.fillStyle = gr; ctx.fill();
  ctx.lineWidth = Math.max(4, H * 0.025); ctx.strokeStyle = b.okraj; ctx.stroke();
  if ((o.styl || stylVychozi) === 'drevo') {
    ctx.globalAlpha = 0.18; ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 2;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); const y = (H * i) / 6 + Math.sin(i * 3) * 4; ctx.moveTo(pad, y); ctx.bezierCurveTo(W * 0.3, y + 6, W * 0.7, y - 6, W - pad, y); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  let x0 = pad * 1.4, w = W - pad * 2.8;
  if (o.ikona) {
    const iv = Math.min(H * 0.62, W * 0.22);
    ctx.font = `${iv}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(o.ikona, x0 + iv * 0.55, H / 2 + iv * 0.04);
    x0 += iv * 1.2; w -= iv * 1.2;
  }
  const fontRod = '"Nunito","Trebuchet MS","Segoe UI",system-ui,sans-serif';
  let y = pad;
  const maxH = H - pad * 2;
  const nadpisV = o.nadpis ? Math.round(H * (o.text ? 0.17 : 0.3)) : 0;
  const pokynV = o.pokyn ? Math.round(H * 0.12) : 0;
  const prostor = maxH - (nadpisV ? nadpisV * 1.15 : 0) - (pokynV ? pokynV * 1.4 : 0);
  // velikost písma hlavního textu: co největší, co se vejde
  let vel = Math.round(H * (o.velikost || 0.24)), radky = [];
  if (o.text) {
    for (; vel > 10; vel -= 2) {
      ctx.font = `700 ${vel}px ${fontRod}`;
      radky = zalom(ctx, o.text, w);
      if (radky.length * vel * 1.22 <= prostor) break;
    }
  }
  const celkem = (nadpisV ? nadpisV * 1.15 : 0) + radky.length * vel * 1.22;
  y = pad + Math.max(0, (maxH - (pokynV ? pokynV * 1.4 : 0) - celkem) / 2);
  const zar = o.zarovnani || (o.ikona ? 'left' : 'center');
  const tx = zar === 'center' ? x0 + w / 2 : x0;
  ctx.textAlign = zar; ctx.textBaseline = 'top';
  if (nadpisV) {
    ctx.font = `900 ${nadpisV}px ${fontRod}`; ctx.fillStyle = b.nadpis;
    ctx.fillText(o.nadpis, tx, y); y += nadpisV * 1.15;
  }
  ctx.font = `700 ${vel}px ${fontRod}`; ctx.fillStyle = b.text;
  for (const r of radky) { ctx.fillText(r, tx, y); y += vel * 1.22; }
  if (pokynV) {
    ctx.font = `800 ${pokynV}px ${fontRod}`; ctx.fillStyle = b.pokyn; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillText(o.pokyn, W - pad * 1.4, H - pad * 0.7);
  }
}
