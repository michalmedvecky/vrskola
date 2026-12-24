// Procedurální materiály (vše se kreslí v prohlížeči, žádné cizí textury). Sdílené mezi lokacemi.
import * as THREE from '/three.module.min.js';
import { canvasTex, sdilenyMat, nahoda } from './pomoc.js';

function sum(ctx, w, h, n, alfa, r) {
  for (let i = 0; i < n; i++) {
    const v = Math.floor(r() * 255);
    ctx.fillStyle = `rgba(${v},${v},${v},${alfa})`;
    ctx.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
}

export function dlazba() {
  return sdilenyMat('dlazba', () => {
    const r = nahoda(7);
    const t = canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#3d3a36'; ctx.fillRect(0, 0, w, h);
      // řádky kostek, každý druhý posunutý (žulová dlažba)
      const vel = 32;
      for (let y = 0; y < h; y += vel) {
        const off = ((y / vel) % 2) * vel / 2;
        for (let x = -vel; x < w + vel; x += vel) {
          const g = 95 + r() * 55, b = g - 6 + r() * 10;
          ctx.fillStyle = `rgb(${g},${g - 4},${b - 8})`;
          const px = x + off + 2, py = y + 2;
          ctx.beginPath();
          ctx.roundRect(px, py, vel - 4 - r() * 2, vel - 4 - r() * 2, 6);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.07)';
          ctx.fillRect(px + 3, py + 3, vel - 14, 4);
        }
      }
      sum(ctx, w, h, 5000, 0.08, r);
    }, { opak: [6, 6] });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, color: '#ffffff' });
  });
}

export function kamen(barva = '#b9ad98', klic = 'kamen') {
  return sdilenyMat(klic + barva, () => {
    const r = nahoda(11);
    const t = canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#6d665a'; ctx.fillRect(0, 0, w, h);
      let y = 0;
      while (y < h) {
        const vy = 34 + r() * 26;
        let x = -r() * 60;
        while (x < w) {
          const vx = 50 + r() * 70;
          const c = new THREE.Color(barva).offsetHSL(0, (r() - 0.5) * 0.05, (r() - 0.5) * 0.12);
          ctx.fillStyle = '#' + c.getHexString();
          ctx.beginPath(); ctx.roundRect(x + 2, y + 2, vx - 4, vy - 4, 5); ctx.fill();
          ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x + 2, y + vy - 8, vx - 4, 5);
          x += vx;
        }
        y += vy;
      }
      sum(ctx, w, h, 9000, 0.1, r);
    }, { opak: [1, 1] });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 });
  });
}

export function omitka(barva) {
  return sdilenyMat('omitka' + barva, () => {
    const r = nahoda(3);
    const t = canvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = barva; ctx.fillRect(0, 0, w, h);
      sum(ctx, w, h, 6000, 0.06, r);
      const g = ctx.createLinearGradient(0, h * 0.8, 0, h);
      g.addColorStop(0, 'rgba(60,50,40,0)'); g.addColorStop(1, 'rgba(60,50,40,0.25)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
  });
}

/** Fasáda měšťanského domu s okny (opakuje se po patrech). Okna ráno trochu svítí. */
export function fasada(barva, seed = 1) {
  return sdilenyMat('fasada' + barva + seed, () => {
    const r = nahoda(seed * 31);
    const t = canvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = barva; ctx.fillRect(0, 0, w, h);
      sum(ctx, w, h, 3000, 0.06, r);
      // římsa
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, 0, w, 10);
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(0, 10, w, 4);
      for (const x of [40, 152]) {
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x - 8, 66, 80, 120);
        const sviti = r() < 0.3;
        ctx.fillStyle = sviti ? '#f3c97a' : '#2c3a4a'; ctx.fillRect(x, 74, 64, 104);
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(x + 30, 74, 4, 104); ctx.fillRect(x, 120, 64, 4);
        if (!sviti) { ctx.fillStyle = 'rgba(160,190,220,0.25)'; ctx.fillRect(x + 4, 78, 22, 38); }
      }
    });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  });
}

export function strecha(barva = '#8a3b26') {
  return sdilenyMat('strecha' + barva, () => {
    const r = nahoda(5);
    const t = canvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = barva; ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 * 10; x < w; x += 20) {
        const c = new THREE.Color(barva).offsetHSL(0, 0, (r() - 0.5) * 0.1);
        ctx.fillStyle = '#' + c.getHexString();
        ctx.beginPath(); ctx.arc(x + 10, y + 4, 10, 0, Math.PI); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x, y + 13, 20, 3);
      }
    }, { opak: [3, 3] });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide });
  });
}

export function cihly() {
  return sdilenyMat('cihly', () => {
    const r = nahoda(17);
    const t = canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#b8a99a'; ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 24) for (let x = ((y / 24) % 2) * -32; x < w; x += 64) {
        const g = 120 + r() * 50;
        ctx.fillStyle = `rgb(${g + 40},${g * 0.55},${g * 0.4})`;
        ctx.fillRect(x + 2, y + 2, 60, 20);
      }
      sum(ctx, w, h, 8000, 0.08, r);
    }, { opak: [2, 2] });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  });
}

export function drevo(barva = '#8b5a2b') {
  return sdilenyMat('drevo' + barva, () => {
    const r = nahoda(23);
    const t = canvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = barva; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) {
        ctx.strokeStyle = `rgba(40,20,5,${0.08 + r() * 0.12})`; ctx.lineWidth = 1 + r() * 2;
        const y = r() * h;
        ctx.beginPath(); ctx.moveTo(0, y);
        for (let x = 0; x <= w; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.03 + i) * 3);
        ctx.stroke();
      }
    });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 });
  });
}

export function trava() {
  return sdilenyMat('trava', () => {
    const r = nahoda(29);
    const t = canvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#4f6b35'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 4000; i++) {
        const g = 70 + r() * 70;
        ctx.fillStyle = `rgba(${g * 0.7},${g + 20},${g * 0.4},0.6)`;
        ctx.fillRect(r() * w, r() * h, 1, 3 + r() * 4);
      }
    }, { opak: [20, 20] });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
  });
}

export function sterk() {
  return sdilenyMat('sterk', () => {
    const r = nahoda(31);
    const t = canvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#6b655d'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 3000; i++) {
        const g = 70 + r() * 90;
        ctx.fillStyle = `rgb(${g},${g - 5},${g - 12})`;
        ctx.beginPath(); ctx.arc(r() * w, r() * h, 1 + r() * 3, 0, 7); ctx.fill();
      }
    }, { opak: [4, 30] });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
  });
}

export function beton() {
  return sdilenyMat('beton', () => {
    const r = nahoda(37);
    const t = canvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#9a978f'; ctx.fillRect(0, 0, w, h);
      sum(ctx, w, h, 8000, 0.1, r);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, w, h);
    }, { opak: [8, 1] });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
  });
}

export const kov = (barva = '#6d747c', klic = '') => sdilenyMat('kov' + barva + klic, () => new THREE.MeshStandardMaterial({ color: barva, roughness: 0.4, metalness: 0.7 }));
export const barvaMat = (barva, rough = 0.8) => sdilenyMat('b' + barva + rough, () => new THREE.MeshStandardMaterial({ color: barva, roughness: rough }));
export const svitici = (barva, sila = 1) => sdilenyMat('s' + barva + sila, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(barva).multiplyScalar(sila), toneMapped: false }));

/** Kolej: dvě kolejnice + pražce (instancované) na štěrkovém loži, délka podél osy x. */
export function kolej(delka, x0 = 0) {
  const g = new THREE.Group();
  const loze = new THREE.Mesh(new THREE.BoxGeometry(delka, 0.3, 3.2), sterk());
  loze.position.set(x0 + delka / 2, 0.15, 0); g.add(loze);
  const n = Math.floor(delka / 0.6);
  const prazce = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.12, 2.5), barvaMat('#5a4636', 0.9), n);
  const m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { m.makeTranslation(x0 + i * 0.6 + 0.3, 0.33, 0); prazce.setMatrixAt(i, m); }
  g.add(prazce);
  for (const z of [-0.72, 0.72]) {
    const k = new THREE.Mesh(new THREE.BoxGeometry(delka, 0.14, 0.08), kov('#8d8f92', 'kolej'));
    k.position.set(x0 + delka / 2, 0.45, z); g.add(k);
  }
  return g;
}
