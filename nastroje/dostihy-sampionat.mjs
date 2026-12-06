#!/usr/bin/env node
// Vyvážení šampionátu Zlatá podkova: robot místo hráče (chyba odrazu σ) jede celé sezóny.
//   node nastroje/dostihy-sampionat.mjs [počet sezón]
// Vypíše šanci vyhrát kolo a šanci vyhrát celou sezónu pro koně se stupni 8 (bez talentu), 9 a 10 (talent z chovu).
import { readFileSync } from 'node:fs';
import { Zavod, IDEAL_SKOKU } from '../web/dostihy/dostihy.js';
import { novaSezona, ligaKola, zapisKolo, tabulka } from '../web/dostihy/sampionat.js';

const sp = JSON.parse(readFileSync(new URL('../web/dostihy/data/dostihy.json', import.meta.url))).sampionat;
function gauss() { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }

function zavod(liga, stupen, sigma) {
  const z = new Zavod({ ...liga, souperi: liga.pripraveni }, { jmeno: 'robot', rychlost: stupen, kondice: stupen, skok: stupen });
  const h = z.hrac; let plan = null, pobizi = false; const dt = 1 / 30;
  for (let t = 0; t < 400 && !z.konec; t += dt) {
    const i = z.dalsiPrekazka(h); let skok = false;
    if (i >= 0 && !z.vzduchem(h)) { if (plan?.i !== i) plan = { i, e: gauss() * sigma }; if (z.prekazky[i] - h.x <= Math.max(h.v, 3) * (IDEAL_SKOKU + plan.e)) skok = true; }
    const plna = h.sila / h.p.sila;
    pobizi = !h.vycerpany && (z.delka - h.x < z.delka * 0.35 || (pobizi ? plna > 0.4 : plna > 0.7));
    const sprint = pobizi;
    z.krok(dt, { skok, sprint });
  }
  return z.poradi.map((k) => ({ jmeno: k.jmeno, hrac: k.hrac }));
}
const N = Number(process.argv[2]) || 400;
console.log(`${sp.nazev}: šance vyhrát kolo / vyhrát sezónu / být na stupních (${N} sezón)`);
for (const sigma of [0.07, 0.12]) {
  console.log(`\nhráč σ ${sigma}`.padEnd(14) + [1, 2, 3, 5, 8].map((s) => `sezóna ${s}`.padStart(22)).join(''));
  for (const st of [8, 9, 10]) {
    const bunky = [1, 2, 3, 5, 8].map((sezona) => {
      let vyhry = 0, sezony = 0, stupne = 0;
      for (let n = 0; n < N; n++) {
        const s = novaSezona(sezona);
        while (s.kolo < sp.kola.length) { const r = zavod(ligaKola(sp, s), st, sigma); if (zapisKolo(sp, s, r).misto === 1) vyhry++; }
        const m = tabulka(sp, s).findIndex((x) => x.hrac) + 1;
        if (m === 1) sezony++; if (m <= 3) stupne++;
      }
      return `${Math.round((100 * vyhry) / N / sp.kola.length)} / ${Math.round((100 * sezony) / N)} / ${Math.round((100 * stupne) / N)} %`.padStart(22);
    });
    console.log(`kůň ${st}`.padEnd(14) + bunky.join(''));
  }
}
