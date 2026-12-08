#!/usr/bin/env node
// Další 3D modely do Šemíka (předměty, stromy, kníže, stráž): rozdělí zmenšené glb na části web/semik/modely/<klic>.NNN.bin
// (≤ 600 kB, kvůli limitu 1 MiB na ConfigMapu), zapíše web/semik/modely/seznam.json, zabalí části do ConfigMap
// a přepíše bloky „semik-modely“ v kustomization.yaml a deploy/deployment.yaml.
//
// Celý postup (všechny modely jsou ze Sketchfabu s licencí CC BY 4.0, seznam s autory je v nastroje/semik-modely/modely.mjs):
//   1. pro každé uid: curl -H "Authorization: Token $SKETCHFAB_TOKEN" https://api.sketchfab.com/v3/models/<uid>/download
//      → z odpovědi glb.url stáhnout jako surove/<uid>.glb
//   2. node nastroje/semik-modely/zmensi.mjs surove hotove   (textury 512 px webp, zjednodušení, meshopt)
//   3. node nastroje/semik-modely.mjs hotove
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODELY } from './semik-modely/modely.mjs';

const KOREN = join(dirname(fileURLToPath(import.meta.url)), '..');
const CIL = join(KOREN, 'web/semik/modely');
const CAST = 580 * 1024, LIMIT_CM = 600 * 1024;
const vstup = process.argv[2];
if (!vstup) { console.error('Použití: node nastroje/semik-modely.mjs <složka s glb>'); process.exit(1); }

function nahradBlok(soubor, znacka, obsah) {
  const t = readFileSync(soubor, 'utf8');
  const re = new RegExp(`([ \\t]*# >>> ${znacka}[^\\n]*\\n)[\\s\\S]*?([ \\t]*# <<< ${znacka})`);
  if (!re.test(t)) throw new Error(`V ${soubor} chybí značky ${znacka}`);
  writeFileSync(soubor, t.replace(re, (_, a, b) => a + obsah + b));
}

mkdirSync(CIL, { recursive: true });
for (const f of readdirSync(CIL)) unlinkSync(join(CIL, f));
const seznam = {}, soubory = [];
for (const f of readdirSync(vstup).filter((f) => f.endsWith('.glb')).sort()) {
  const klic = f.replace(/\.glb$/, '');
  if (!MODELY[klic]) { console.warn('přeskočeno (není v modely.mjs):', f); continue; }
  const data = readFileSync(join(vstup, f)), casti = [];
  for (let o = 0, i = 0; o < data.length; o += CAST, i++) {
    const n = `${klic}.${String(i).padStart(3, '0')}.bin`;
    writeFileSync(join(CIL, n), data.subarray(o, o + CAST)); casti.push(n);
    soubory.push([n, Math.min(CAST, data.length - o)]);
  }
  seznam[klic] = { velikost: data.length, casti };
}
writeFileSync(join(CIL, 'seznam.json'), JSON.stringify(seznam) + '\n');
// části do ConfigMap: největší první, každá ConfigMapa ≤ 600 kB
soubory.sort((a, b) => b[1] - a[1]);
const cm = [];
for (const [n, v] of soubory) {
  const c = cm.find((c) => c.v + v <= LIMIT_CM) || (cm.push({ v: 0, f: [] }), cm[cm.length - 1]);
  c.f.push(n); c.v += v;
}
cm[cm.length - 1].f.unshift('seznam.json');
const kus = cm.map((c, i) => `  - name: vrskola-semik-modely-${i + 1}\n    files:\n${c.f.map((f) => `      - web/semik/modely/${f}\n`).join('')}`).join('');
nahradBlok(join(KOREN, 'kustomization.yaml'), 'semik-modely', kus);
nahradBlok(join(KOREN, 'deploy/deployment.yaml'), 'semik-modely', cm.map((_, i) => `              - configMap:\n                  name: vrskola-semik-modely-${i + 1}\n`).join(''));
console.log(`${Object.keys(seznam).length} modelů, ${soubory.length} částí, ${cm.length} ConfigMap`);
