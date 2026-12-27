// Panely (dialogy, tabule, jízdenky, ovládání dílny). Jeden popis → dvě podoby:
// HTML vrstva na PC/tabletu (tlačítka ≥ 48 CSS px) a prostorový panel z canvasu ve VR (paprsek + spoušť).
import * as THREE from '/three.module.min.js';

const SIRKA_PX = 1024;

function zalom(ctx, text, max) {
  const out = [];
  for (const odst of String(text).split('\n')) {
    let radek = '';
    for (const slovo of odst.split(' ')) {
      const zkus = radek ? radek + ' ' + slovo : slovo;
      if (ctx.measureText(zkus).width > max && radek) { out.push(radek); radek = slovo; } else radek = zkus;
    }
    out.push(radek);
  }
  return out;
}

export class Panely {
  constructor(koren) {
    this.koren = koren;           // HTML prvek #panel
    this.model = null;
    this.obsluha = null;
    this.xr = false;
    // prostorová podoba
    this.canvas = document.createElement('canvas');
    this.canvas.width = SIRKA_PX; this.canvas.height = 640;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, toneMapped: false, depthTest: false }));
    this.mesh.renderOrder = 50;
    this.mesh.visible = false;
    this.mesh.userData.panel = this;
    this.obdelniky = [];
    this.drzene = new Set();
    this.najeto = null;
  }

  get otevreny() { return !!this.model; }

  ukaz(model, obsluha) {
    this.model = model; this.obsluha = obsluha || {};
    this.vykresli();
  }

  /** Překreslí aktuální panel (např. po změně náhledu jízdenky). */
  obnov(model) { if (model) this.model = model; this.vykresli(); }

  skryj() {
    this.pustVse();
    this.model = null; this.obsluha = null;
    this.koren.hidden = true; this.koren.innerHTML = '';
    this.mesh.visible = false;
    document.body.classList.remove('panel-maly');
  }

  pustVse() {
    for (const id of this.drzene) this.obsluha?.naDrz?.(id, false);
    this.drzene.clear();
  }

  nastavXR(xr) { this.xr = xr; this.vykresli(); }

  vykresli() {
    const m = this.model;
    if (!m) return;
    if (this.xr) { this.koren.hidden = true; this.kresliCanvas(); this.mesh.visible = true; return; }
    this.mesh.visible = false;
    this.kresliHTML();
  }

  // ---------- HTML ----------
  kresliHTML() {
    const m = this.model, k = this.koren;
    k.innerHTML = '';
    k.hidden = false;
    k.className = 'panel' + (m.styl ? ' ' + m.styl : '');
    document.body.classList.toggle('panel-maly', m.styl === 'maly');
    if (m.zavrit !== false) {
      const x = document.createElement('button');
      x.className = 'zavrit'; x.textContent = '✕'; x.setAttribute('aria-label', 'Zavřít');
      x.addEventListener('click', () => this.obsluha?.naKlik?.('zavrit'));
      k.append(x);
    }
    if (m.titul) { const h = document.createElement('h2'); h.textContent = m.titul; k.append(h); }
    for (const t of [].concat(m.text || [])) { const p = document.createElement('p'); p.textContent = t; k.append(p); }
    if (m.obrazek) {
      const c = document.createElement('canvas');
      c.width = m.obrazek.sirka; c.height = m.obrazek.vyska; c.className = 'obrazek';
      m.obrazek.kresli(c.getContext('2d'), c.width, c.height);
      k.append(c);
    }
    if (m.poznamka) { const p = document.createElement('p'); p.className = 'poznamka'; p.textContent = m.poznamka; k.append(p); }
    const radaEl = document.createElement('div'); radaEl.className = 'tlacitka';
    for (const t of m.tlacitka || []) {
      const b = document.createElement('button');
      b.textContent = t.text; b.dataset.id = t.id;
      b.className = (t.styl || 'vedlejsi') + (t.vybrano ? ' vybrano' : '') + (t.sirka === 'cela' ? ' cela' : '');
      if (t.zakazano) b.disabled = true;
      if (t.drz) {
        const stop = () => { if (this.drzene.delete(t.id)) this.obsluha?.naDrz?.(t.id, false); };
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); this.drzene.add(t.id); this.obsluha?.naDrz?.(t.id, true); });
        b.addEventListener('pointerup', stop); b.addEventListener('pointercancel', stop); b.addEventListener('lostpointercapture', stop);
        b.addEventListener('contextmenu', (e) => e.preventDefault());
      } else b.addEventListener('click', () => this.obsluha?.naKlik?.(t.id));
      radaEl.append(b);
    }
    k.append(radaEl);
  }

  // ---------- VR canvas ----------
  kresliCanvas() {
    const m = this.model, c = this.canvas, ctx = c.getContext('2d');
    const W = SIRKA_PX, P = 36;
    ctx.font = '34px system-ui, sans-serif';
    const radky = [];
    for (const t of [].concat(m.text || [])) radky.push(...zalom(ctx, t, W - 2 * P));
    let y = P;
    const titulH = m.titul ? 60 : 0;
    const textH = radky.length * 44;
    const obrH = m.obrazek ? Math.round(m.obrazek.vyska * ((W - 2 * P) / m.obrazek.sirka)) + 16 : 0;
    const tl = m.tlacitka || [];
    const naRadek = tl.length > 4 ? 3 : Math.max(1, Math.min(2, tl.length));
    const tlH = Math.ceil(tl.filter((t) => t.sirka !== 'cela').length / naRadek) * 104 + tl.filter((t) => t.sirka === 'cela').length * 104;
    const H = Math.min(2048, P + titulH + textH + obrH + (m.poznamka ? 44 : 0) + tlH + P);
    if (c.height !== H) { c.height = H; this.tex.dispose(); this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace; this.mesh.material.map = this.tex; }
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(16,22,32,0.94)'; ctx.beginPath(); ctx.roundRect(0, 0, W, H, 28); ctx.fill();
    ctx.strokeStyle = '#ffb648'; ctx.lineWidth = 4; ctx.stroke();
    ctx.textBaseline = 'top';
    if (m.titul) { ctx.fillStyle = '#ffd38a'; ctx.font = 'bold 44px system-ui, sans-serif'; ctx.fillText(m.titul, P, y); y += titulH; }
    ctx.fillStyle = '#eef3f8'; ctx.font = '34px system-ui, sans-serif';
    for (const r of radky) { ctx.fillText(r, P, y); y += 44; }
    if (m.obrazek) {
      const tmp = document.createElement('canvas'); tmp.width = m.obrazek.sirka; tmp.height = m.obrazek.vyska;
      m.obrazek.kresli(tmp.getContext('2d'), tmp.width, tmp.height);
      ctx.drawImage(tmp, P, y + 8, W - 2 * P, obrH - 16); y += obrH;
    }
    if (m.poznamka) { ctx.fillStyle = '#9fb3c8'; ctx.font = 'italic 28px system-ui'; ctx.fillText(m.poznamka, P, y + 6); y += 44; }
    this.obdelniky = [];
    let col = 0;
    const bw = (W - 2 * P - (naRadek - 1) * 16) / naRadek;
    for (const t of tl) {
      const cela = t.sirka === 'cela';
      if (cela && col) { col = 0; y += 104; }
      const x = cela ? P : P + col * (bw + 16), w = cela ? W - 2 * P : bw;
      const najeto = this.najeto === t.id;
      ctx.fillStyle = t.zakazano ? '#3a4048' : t.vybrano ? '#2a8a4a' : t.styl === 'hlavni' ? (najeto ? '#ffc56a' : '#ffb648') : (najeto ? '#4b6a8f' : '#2e4560');
      ctx.beginPath(); ctx.roundRect(x, y, w, 88, 16); ctx.fill();
      ctx.fillStyle = t.styl === 'hlavni' && !t.zakazano && !t.vybrano ? '#1a1206' : '#ffffff';
      ctx.font = 'bold 32px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(t.text, x + w / 2, y + 44, w - 20); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      this.obdelniky.push({ id: t.id, x, y, w, h: 88, drz: !!t.drz, zakazano: !!t.zakazano });
      if (cela) { y += 104; col = 0; } else if (++col >= naRadek) { col = 0; y += 104; }
    }
    if (m.zavrit !== false) {
      ctx.fillStyle = '#8a3030'; ctx.beginPath(); ctx.roundRect(W - 96, 12, 80, 64, 14); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 40px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✕', W - 56, 44); ctx.textAlign = 'left';
      this.obdelniky.push({ id: 'zavrit', x: W - 96, y: 12, w: 80, h: 64 });
    }
    this.tex.needsUpdate = true;
    const sirkaM = 0.9;
    this.mesh.scale.set(sirkaM, sirkaM * H / W, 1);
  }

  /** Umístí VR panel před hlavu hráče (volá se při otevření panelu ve VR). */
  umisti(kamera, vzdalenost = 0.9) {
    const p = new THREE.Vector3(), q = new THREE.Quaternion();
    kamera.getWorldPosition(p); kamera.getWorldQuaternion(q);
    const smer = new THREE.Vector3(0, 0, -1).applyQuaternion(q); smer.y = 0; smer.normalize();
    this.mesh.position.copy(p).addScaledVector(smer, vzdalenost); this.mesh.position.y = p.y - 0.15;
    this.mesh.lookAt(p.x, this.mesh.position.y, p.z);
  }

  /** Tlačítko pod bodem zásahu (uv z raycastu). */
  tlacitkoNa(uv) {
    const x = uv.x * SIRKA_PX, y = (1 - uv.y) * this.canvas.height;
    return this.obdelniky.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h && !r.zakazano) || null;
  }

  najed(id) { if (this.najeto !== id) { this.najeto = id; if (this.xr && this.model) this.kresliCanvas(); } }

  /** Stisk ve VR. Vrací true, když šlo o tlačítko panelu. */
  stisk(uv, dolu) {
    const t = this.tlacitkoNa(uv);
    if (!t) return false;
    if (t.drz) {
      if (dolu) { this.drzene.add(t.id); this.obsluha?.naDrz?.(t.id, true); }
      return true;
    }
    if (dolu) this.obsluha?.naKlik?.(t.id);
    return true;
  }
}
