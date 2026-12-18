// Vstupy: myš + klávesnice (PC), jeden prst (tablet), ovladače Questu (paprsek, spoušť, teleport, krokové otáčení).
// Zásah do světa se vyhodnocuje paprskem: první pevný objekt na paprsku musí být ten interaktivní (viditelnost)
// a musí být v dosahu. Vstup jen hlásí záměry; stav hry mění hra.js přes čisté akce.
import * as THREE from '/three.module.min.js';

const VYSKA_OCI = 1.45;        // dvanáctileté dítě
const VYSKA_SED = 1.2;
const RYCHLOST = 4.2;          // m/s chůze (pěší úseky jsou zkrácené)
const PRAH_TAHU = 8;           // px, než se stisk změní v rozhlížení

function interakceZ(obj) {
  for (let o = obj; o; o = o.parent) if (o.userData.interakce) return { i: o.userData.interakce, o };
  return null;
}
function viditelny(obj) {
  for (let o = obj; o; o = o.parent) if (!o.visible) return false;
  return true;
}

export class Vstup {
  constructor({ renderer, kamera, hrac, hra, panely, napoveda }) {
    this.r = renderer; this.kamera = kamera; this.hrac = hrac; this.hra = hra; this.panely = panely;
    this.napovedaEl = napoveda;
    this.ray = new THREE.Raycaster();
    this.ray.far = 60;
    this.pitch = 0; this.fov = 70;
    this.klavesy = new Set();
    this.cil = null;          // {x, z, potom}
    this.ukazatele = new Map();
    this.drzeni = null;       // id drženého objektu (myš/prst)
    this.sedi = false;
    this.sedimVR = false;
    this.ovladace = [];
    this.teleport = null;
    this.otocenoKrokem = [false, false];
    const el = renderer.domElement;
    el.addEventListener('pointerdown', (e) => this.dolu(e));
    el.addEventListener('pointermove', (e) => this.pohyb(e));
    el.addEventListener('pointerup', (e) => this.nahoru(e));
    el.addEventListener('pointercancel', (e) => this.zrus(e));
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') this.zrus(e); });
    el.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom(e.deltaY * 0.03); }, { passive: false });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('keydown', (e) => this.klavesa(e, true));
    addEventListener('keyup', (e) => this.klavesa(e, false));
    // ztráta vstupu ukončí foukání
    addEventListener('blur', () => this.ztrataVstupu());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.ztrataVstupu(); });
    this.pripravXR();
  }

  get veVR() { return this.r.xr.isPresenting; }

  ztrataVstupu() {
    this.klavesy.clear();
    if (this.drzeni) { this.hra.drz(this.drzeni, false); this.drzeni = null; }
    this.panely.pustVse();
    this.hra.ztrataVstupu();
  }

  zoom(d) {
    this.fov = THREE.MathUtils.clamp(this.fov + d, 28, 75);
    this.kamera.fov = this.fov; this.kamera.updateProjectionMatrix();
  }

  // ---------- raycast ----------
  /** Vrátí první pevný zásah: {inter, obj, bod, vzdalenost, podlaha, panel, uv}. */
  zasah(origin, smer) {
    this.ray.set(origin, smer);
    const cile = [];
    if (this.panely.mesh.visible) cile.push(this.panely.mesh);
    const lok = this.hra.lokace;
    if (lok) cile.push(lok.skupina);
    for (const x of this.hra.dalsiCile || []) cile.push(x);
    const hity = this.ray.intersectObjects(cile, true);
    for (const h of hity) {
      if (h.object === this.panely.mesh) return { panel: true, uv: h.uv, vzdalenost: h.distance };
      if (!viditelny(h.object)) continue;
      let nepevne = false;
      for (let o = h.object; o; o = o.parent) if (o.userData.nepevne) { nepevne = true; break; }
      if (nepevne || h.object.isSprite || h.object.isPoints) continue;
      const it = interakceZ(h.object);
      const podlaha = lok && lok.podlahy.includes(h.object);
      return { inter: it?.i, obj: it?.o, bod: h.point, vzdalenost: h.distance, podlaha };
    }
    return null;
  }

  zObrazovky(x, y) {
    const rect = this.r.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
    this.ray.setFromCamera(v, this.kamera);
    return this.zasah(this.ray.ray.origin.clone(), this.ray.ray.direction.clone());
  }

  // ---------- myš a dotyk ----------
  dolu(e) {
    this.hra.gesto();
    this.r.domElement.setPointerCapture?.(e.pointerId);
    this.ukazatele.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, tah: false, typ: e.pointerType });
    if (this.ukazatele.size === 2) { const [a, b] = [...this.ukazatele.values()]; this.pinch = Math.hypot(a.x - b.x, a.y - b.y); return; }
    const z = this.zObrazovky(e.clientX, e.clientY);
    if (z?.inter?.drz && z.vzdalenost <= z.inter.dosah && this.hra.muzeDrzet(z.inter.id)) {
      this.drzeni = z.inter.id;
      this.ukazatele.get(e.pointerId).drz = true;
      this.hra.drz(z.inter.id, true);
    }
  }

  pohyb(e) {
    const u = this.ukazatele.get(e.pointerId);
    if (!u) { if (e.pointerType === 'mouse') this.najeti(e.clientX, e.clientY); return; }
    if (this.ukazatele.size === 2) {
      u.x = e.clientX; u.y = e.clientY;
      const [a, b] = [...this.ukazatele.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      this.zoom((this.pinch - d) * 0.08); this.pinch = d;
      return;
    }
    if (u.drz) return;
    const dx = e.clientX - u.x, dy = e.clientY - u.y;
    u.x = e.clientX; u.y = e.clientY;
    if (!u.tah && Math.hypot(e.clientX - u.x0, e.clientY - u.y0) > PRAH_TAHU) u.tah = true;
    if (u.tah && !this.veVR) {
      const k = (this.fov / 70) * (u.typ === 'touch' ? 0.006 : 0.0045);
      this.hrac.rotation.y += dx * k;
      this.pitch = THREE.MathUtils.clamp(this.pitch + dy * k, -1.2, 1.1);
      this.kamera.rotation.x = this.pitch;
      this.cil = null;
    }
  }

  nahoru(e) {
    const u = this.ukazatele.get(e.pointerId);
    this.ukazatele.delete(e.pointerId);
    if (!u) return;
    if (u.drz) { if (this.drzeni) this.hra.drz(this.drzeni, false); this.drzeni = null; return; }
    if (u.tah || this.ukazatele.size) return;
    this.klepnuti(e.clientX, e.clientY);
  }

  zrus(e) {
    const u = this.ukazatele.get(e.pointerId);
    this.ukazatele.delete(e.pointerId);
    if (u?.drz && this.drzeni) { this.hra.drz(this.drzeni, false); this.drzeni = null; }
  }

  klepnuti(x, y) {
    const z = this.zObrazovky(x, y);
    if (!z) return;
    if (z.inter) {
      if (z.vzdalenost <= z.inter.dosah) { this.cil = null; this.hra.klik(z.inter, z.obj); return; }
      // daleko: dojdi blíž a pak klikni (zkrácené pěší úseky)
      this.jdiK(z.bod, () => {
        const p = new THREE.Vector3(); this.kamera.getWorldPosition(p);
        if (p.distanceTo(z.bod) <= z.inter.dosah + 0.3) this.hra.klik(z.inter, z.obj);
        else this.hra.napoveda('Sem se nedá dojít blíž. Zkus jinou cestu.');
      });
      return;
    }
    if (z.podlaha) this.jdiK(z.bod);
  }

  jdiK(bod, potom) {
    if (this.hra.lokace?.sedi && !this.hra.lokace.chuzeVeVoze) { potom?.(); return; }
    this.cil = { x: bod.x, z: bod.z, potom };
  }

  najeti(x, y) {
    const z = this.zObrazovky(x, y);
    const el = this.r.domElement;
    if (z?.inter) {
      el.style.cursor = 'pointer';
      this.ukazNapovedu(z.inter.popis + (z.vzdalenost > z.inter.dosah ? ' (dojdi blíž)' : ''), x, y);
    } else { el.style.cursor = z?.podlaha ? 'crosshair' : 'grab'; this.ukazNapovedu(null); }
  }

  ukazNapovedu(text, x, y) {
    const n = this.napovedaEl; if (!n) return;
    if (!text) { n.hidden = true; return; }
    n.hidden = false; n.textContent = text;
    n.style.left = x + 14 + 'px'; n.style.top = y + 14 + 'px';
  }

  klavesa(e, dolu) {
    if (e.target.closest?.('button, input')) return;
    const k = e.code;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) {
      if (dolu) this.klavesy.add(k); else this.klavesy.delete(k);
      if (dolu) this.cil = null;
      e.preventDefault();
      return;
    }
    if (e.repeat) return;
    if (dolu) this.hra.gesto();
    if (this.hra.klavesa(k, dolu)) e.preventDefault();
  }

  // ---------- pohyb ----------
  omez(x, z) {
    const obl = this.hra.lokace?.oblasti;
    if (!obl) return [x, z];
    let best = null, bd = Infinity;
    for (const [x0, x1, z0, z1] of obl) {
      const cx = THREE.MathUtils.clamp(x, x0, x1), cz = THREE.MathUtils.clamp(z, z0, z1);
      const d = (cx - x) ** 2 + (cz - z) ** 2;
      if (d < bd) { bd = d; best = [cx, cz]; }
      if (d === 0) break;
    }
    return best;
  }

  update(dt) {
    const h = this.hrac, lok = this.hra.lokace;
    if (!lok) return;
    let vx = 0, vz = 0;
    if (!this.veVR) {
      const f = (this.klavesy.has('KeyW') || this.klavesy.has('ArrowUp') ? 1 : 0) - (this.klavesy.has('KeyS') || this.klavesy.has('ArrowDown') ? 1 : 0);
      const s = (this.klavesy.has('KeyD') ? 1 : 0) - (this.klavesy.has('KeyA') ? 1 : 0);
      const t = (this.klavesy.has('ArrowLeft') ? 1 : 0) - (this.klavesy.has('ArrowRight') ? 1 : 0);
      h.rotation.y += t * dt * 1.8;
      if (f || s) {
        const yaw = h.rotation.y;
        vx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * RYCHLOST;
        vz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * RYCHLOST;
      }
    }
    if (this.cil && !lok.sedi) {
      const dx = this.cil.x - h.position.x, dz = this.cil.z - h.position.z, d = Math.hypot(dx, dz);
      const blizko = this.cil.potom ? 1.2 : 0.15;
      if (d < blizko || this.cil.uvizl > 0.4) { const p = this.cil.potom; this.cil = null; p?.(); }
      else {
        const v = Math.min(RYCHLOST * 1.2, d * 3);
        vx = (dx / d) * v; vz = (dz / d) * v;
      }
    } else if (this.cil && lok.sedi) { const p = this.cil.potom; this.cil = null; p?.(); }
    if (vx || vz) {
      const [nx, nz] = this.omez(h.position.x + vx * dt, h.position.z + vz * dt);
      const posun = Math.hypot(nx - h.position.x, nz - h.position.z);
      if (this.cil) this.cil.uvizl = posun < 0.002 ? (this.cil.uvizl || 0) + dt : 0;
      h.position.x = nx; h.position.z = nz;
    }
    const cilY = lok.vyskaPodlahy(h.position.x, h.position.z) + (this.veVR && this.sedimVR ? 0.38 : 0);
    h.position.y += (cilY - h.position.y) * Math.min(1, dt * 8);
    if (!this.veVR) {
      const oci = lok.sedi ? VYSKA_SED : VYSKA_OCI;
      this.kamera.position.y += (oci - this.kamera.position.y) * Math.min(1, dt * 6);
    }
    this.updateXR(dt);
  }

  /** Postaví hráče na místo (spawn lokace). */
  postav({ x, z, yaw }) {
    this.hrac.position.set(x, this.hra.lokace?.vyskaPodlahy(x, z) || 0, z);
    this.hrac.rotation.y = yaw;
    this.cil = null;
    if (!this.veVR) { this.pitch = -0.08; this.kamera.rotation.set(this.pitch, 0, 0); }
  }

  /** Natočí pohled na bod (PC/tablet; ve VR se otáčí jen celý hráč). */
  podivejSe(bod) {
    const p = new THREE.Vector3(); this.kamera.getWorldPosition(p);
    const dx = bod.x - p.x, dz = bod.z - p.z;
    this.hrac.rotation.y = Math.atan2(-dx, -dz);
    if (!this.veVR) { this.pitch = Math.atan2(bod.y - p.y, Math.hypot(dx, dz)); this.kamera.rotation.x = this.pitch; }
  }

  // ---------- VR ----------
  pripravXR() {
    const xr = this.r.xr;
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
    for (let i = 0; i < 2; i++) {
      const c = xr.getController(i);
      const paprsek = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }));
      paprsek.scale.z = 4; paprsek.userData.nepevne = true;
      c.add(paprsek);
      const tecka = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
      tecka.userData.nepevne = true; tecka.visible = false;
      this.hrac.add(c); this.hrac.add(xr.getControllerGrip(i));
      const o = { c, paprsek, tecka, gamepad: null, ruka: null, drz: null, tlacitka: [] };
      c.addEventListener('connected', (e) => { o.gamepad = e.data.gamepad; o.ruka = e.data.handedness; });
      c.addEventListener('disconnected', () => { this.pustOvladac(o); o.gamepad = null; });
      c.addEventListener('selectstart', () => this.xrStisk(o, true));
      c.addEventListener('selectend', () => this.xrStisk(o, false));
      c.addEventListener('squeezestart', () => { this.hra.gesto(); this.hra.klavesa('KeyF', true); });
      this.ovladace.push(o);
    }
    this.znacka = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 32), new THREE.MeshBasicMaterial({ color: '#7fd8ff', transparent: true, opacity: 0.85, depthTest: false }));
    this.znacka.rotation.x = -Math.PI / 2; this.znacka.visible = false; this.znacka.userData.nepevne = true;
    this.hra.scena.add(this.znacka);
  }

  paprsekOvladace(o) {
    const p = new THREE.Vector3(), q = new THREE.Quaternion();
    o.c.getWorldPosition(p); o.c.getWorldQuaternion(q);
    return [p, new THREE.Vector3(0, 0, -1).applyQuaternion(q)];
  }

  xrStisk(o, dolu) {
    this.hra.gesto();
    if (!dolu) { this.pustOvladac(o); return; }
    const [p, d] = this.paprsekOvladace(o);
    const z = this.zasah(p, d);
    if (!z) return;
    if (z.panel) { this.panely.stisk(z.uv, true); return; }
    if (z.inter) {
      if (z.vzdalenost > z.inter.dosah + 1) { this.hra.napoveda('Moc daleko – přenes se blíž (páčka dopředu).'); return; }
      if (z.inter.drz && this.hra.muzeDrzet(z.inter.id)) { o.drz = z.inter.id; this.hra.drz(z.inter.id, true); return; }
      this.hra.klik(z.inter, z.obj);
    }
  }

  pustOvladac(o) {
    if (o.drz) { this.hra.drz(o.drz, false); o.drz = null; }
    this.panely.pustVse();
  }

  updateXR(dt) {
    if (!this.veVR) { this.znacka.visible = false; return; }
    for (const o of this.ovladace) {
      if (!o.gamepad) continue;
      const [p, d] = this.paprsekOvladace(o);
      const z = this.zasah(p, d);
      o.paprsek.scale.z = z ? Math.min(z.vzdalenost, 6) : 4;
      o.paprsek.material.color.set(z?.inter || z?.panel ? '#ffd257' : '#ffffff');
      if (z?.panel) { const t = this.panely.tlacitkoNa(z.uv); this.panely.najed(t?.id || null); }
      const ax = o.gamepad.axes;
      const sx = ax[2] ?? ax[0] ?? 0, sy = ax[3] ?? ax[1] ?? 0;
      const idx = o.ruka === 'left' ? 0 : 1;
      // krokové otáčení po 30°
      if (Math.abs(sx) > 0.7 && !this.otocenoKrokem[idx]) { this.otocenoKrokem[idx] = true; this.otocKolemHlavy(sx > 0 ? -Math.PI / 6 : Math.PI / 6); }
      if (Math.abs(sx) < 0.3) this.otocenoKrokem[idx] = false;
      // teleport: páčka dopředu = míření, puštění = přesun
      if (sy < -0.6) {
        const lok = this.hra.lokace;
        this.ray.set(p, d);
        const h = lok ? this.ray.intersectObjects(lok.podlahy, false)[0] : null;
        if (h && !lok.sedi) {
          const [cx, cz] = this.omez(h.point.x, h.point.z);
          const ok = Math.hypot(cx - h.point.x, cz - h.point.z) < 0.6;
          this.teleport = ok ? { x: cx, z: cz } : null;
          this.znacka.visible = ok; this.znacka.position.set(cx, h.point.y + 0.03, cz);
        } else { this.teleport = null; this.znacka.visible = false; }
        o.miri = true;
      } else if (o.miri && Math.abs(sy) < 0.3) {
        o.miri = false; this.znacka.visible = false;
        if (this.teleport) {
          const hlava = new THREE.Vector3(); this.kamera.getWorldPosition(hlava);
          this.hrac.position.x += this.teleport.x - hlava.x; this.hrac.position.z += this.teleport.z - hlava.z;
          this.teleport = null;
        }
      }
      // tlačítka A/B/X/Y: menu
      const b = o.gamepad.buttons;
      const menu = !!(b[4]?.pressed || b[5]?.pressed);
      if (menu && !o.menu) this.hra.xrMenu();
      o.menu = menu;
    }
  }

  otocKolemHlavy(uhel) {
    const hlava = new THREE.Vector3(); this.kamera.getWorldPosition(hlava);
    const h = this.hrac;
    const dx = h.position.x - hlava.x, dz = h.position.z - hlava.z;
    const c = Math.cos(uhel), s = Math.sin(uhel);
    h.position.x = hlava.x + dx * c + dz * s; h.position.z = hlava.z - dx * s + dz * c;
    h.rotation.y += uhel;
  }

  poVR() {
    for (const o of this.ovladace) this.pustOvladac(o);
    this.kamera.position.set(0, VYSKA_OCI, 0);
    this.pitch = 0; this.kamera.rotation.set(0, 0, 0);
    this.kamera.fov = this.fov; this.kamera.updateProjectionMatrix();
  }
}
