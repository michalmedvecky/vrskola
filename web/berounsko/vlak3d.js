// Motorový vůz regionální linky (vlastní stylizovaný model, žádná skutečná značka) – zvenku na nástupišti.
import * as THREE from '/three.module.min.js';
import { canvasTex, sdilenyMat, napis, interaktivni, umisti } from './pomoc.js';
import { kov, barvaMat } from './materialy.js';

const DELKA = 24, SIRKA = 2.9, VYSKA = 2.9, PODLAHA = 1.1;

function bokTex() {
  return sdilenyMat('vlak-bok', () => {
    const t = canvasTex(1024, 128, (ctx, w, h) => {
      ctx.fillStyle = '#f2f3ef'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1f7a45'; ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillStyle = '#f2c230'; ctx.fillRect(0, h * 0.74, w, h * 0.04);
      // okna
      for (let x = 40; x < w - 60; x += 72) {
        if (Math.abs(x - w / 2) < 60 || Math.abs(x - w * 0.18) < 50 || Math.abs(x - w * 0.82) < 50) continue;
        ctx.fillStyle = '#26323d'; ctx.beginPath(); ctx.roundRect(x, h * 0.18, 60, h * 0.42, 8); ctx.fill();
        ctx.fillStyle = 'rgba(170,200,230,0.35)'; ctx.fillRect(x + 6, h * 0.2, 20, h * 0.18);
      }
    });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.45, metalness: 0.15 });
  });
}

/** Vůz stojící podél osy x; dveře na straně +z. Vrátí {skupina, dvere[]} (dveře jsou klikací objekty). */
export function vlakVenku({ cislo = 'Os', dvereKlik } = {}) {
  const g = new THREE.Group();
  const tvar = new THREE.Shape();
  const r = 0.45;
  tvar.moveTo(-SIRKA / 2, 0); tvar.lineTo(SIRKA / 2, 0);
  tvar.lineTo(SIRKA / 2, VYSKA - r); tvar.quadraticCurveTo(SIRKA / 2, VYSKA, SIRKA / 2 - r, VYSKA);
  tvar.lineTo(-SIRKA / 2 + r, VYSKA); tvar.quadraticCurveTo(-SIRKA / 2, VYSKA, -SIRKA / 2, VYSKA - r);
  tvar.closePath();
  const geo = new THREE.ExtrudeGeometry(tvar, { depth: DELKA, bevelEnabled: false, curveSegments: 6 });
  // UV podél délky vozu, ať se textura boku natáhne přes celý vůz
  geo.computeBoundingBox();
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getZ(i) / DELKA, pos.getY(i) / VYSKA);
  const telo = new THREE.Mesh(geo, bokTex());
  telo.rotation.y = Math.PI / 2;
  telo.position.set(-DELKA / 2, PODLAHA, 0);
  g.add(telo);
  // čela: zaoblená, se sklem
  for (const s of [-1, 1]) {
    const celo = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14, 0, Math.PI), barvaMat('#f2f3ef', 0.4));
    celo.scale.set(SIRKA / 2, VYSKA * 0.52, 1.0);
    celo.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
    celo.position.set(s * DELKA / 2, PODLAHA + VYSKA * 0.48, 0);
    g.add(celo);
    const sklo = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI, 0.25 * Math.PI, 0.3 * Math.PI), barvaMat('#1d2833', 0.15));
    sklo.scale.set(SIRKA / 2 + 0.02, VYSKA * 0.53, 1.02);
    sklo.rotation.y = celo.rotation.y;
    sklo.position.copy(celo.position);
    g.add(sklo);
    const svetlo = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), new THREE.MeshBasicMaterial({ color: '#fff6d8', toneMapped: false }));
    for (const z of [-0.9, 0.9]) {
      const l = svetlo.clone(); l.position.set(s * (DELKA / 2 + 0.86), PODLAHA + 0.55, z); l.rotation.y = s * Math.PI / 2; g.add(l);
    }
  }
  // podvozky a kola
  const kolo = new THREE.CylinderGeometry(0.42, 0.42, 0.12, 18);
  for (const x of [-DELKA / 2 + 2.6, DELKA / 2 - 2.6]) {
    g.add(umisti(new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 2.2), kov('#2b2e31')), { position: new THREE.Vector3(x, 0.75, 0) }));
    for (const dx of [-0.9, 0.9]) for (const z of [-0.72, 0.72]) {
      const k = new THREE.Mesh(kolo, kov('#3a3d40', 'kolo'));
      k.rotation.x = Math.PI / 2; k.position.set(x + dx, 0.5, z); g.add(k);
    }
  }
  // střecha: klimatizace a výfuk (motorový vůz)
  g.add(umisti(new THREE.Mesh(new THREE.BoxGeometry(5, 0.35, 1.6), kov('#9aa0a6', 'strecha')), { position: new THREE.Vector3(-4, PODLAHA + VYSKA + 0.15, 0) }));
  g.add(umisti(new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 1.4), kov('#9aa0a6', 'strecha')), { position: new THREE.Vector3(6, PODLAHA + VYSKA + 0.12, 0) }));
  // dveře (dvoje na straně nástupiště)
  const dvere = [];
  for (const x of [-DELKA * 0.32, DELKA * 0.32, 0]) {
    if (x === 0) continue;
    const d = new THREE.Group();
    const kridlo = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.0, 0.06), barvaMat('#1f7a45', 0.5));
    kridlo.position.y = 1.0; d.add(kridlo);
    for (const dx of [-0.32, 0.32]) {
      const okno = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.9), barvaMat('#26323d', 0.2));
      okno.position.set(dx, 1.35, 0.035); d.add(okno);
    }
    const tl = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), new THREE.MeshBasicMaterial({ color: '#58e07a', toneMapped: false }));
    tl.position.set(0.8, 1.1, 0.04); d.add(tl);
    d.userData.tlacitko = tl;
    d.position.set(x, PODLAHA - 0.1, SIRKA / 2 + 0.03);
    g.add(d);
    if (dvereKlik) interaktivni(d, { id: 'dvere', popis: 'Dveře vlaku', dosah: 3.5, klik: dvereKlik });
    dvere.push(d);
  }
  // číslo vlaku na boku
  const c = napis(cislo, { sirka: 1.6, vyska: 0.35, pozadi: '#16212b', barva: '#ffb648', font: 'bold 72px monospace' });
  c.position.set(-DELKA / 2 + 3.2, PODLAHA + VYSKA - 0.6, SIRKA / 2 + 0.02);
  g.add(c);
  return { skupina: g, dvere };
}

export const ROZMERY = { DELKA, SIRKA, VYSKA, PODLAHA };
