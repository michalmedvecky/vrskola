#!/usr/bin/env node
// Realistický Šemík do hry: rozdělí zkomprimovaný model kun.glb na části web/semik/kun/kun.NNN.bin (≤ 600 kB, kvůli limitu
// 1 MiB na ConfigMapu), zapíše web/semik/kun/seznam.json a přepíše bloky „semik-kun“ v kustomization.yaml a deploy/deployment.yaml.
//
// Celý postup od Sketchfabu (model „Horse“ od henrysteve973, CC BY 4.0, uid a6f860e43e364619bccb174a1ac7d0c9):
//   1. curl -H "Authorization: Token $SKETCHFAB_TOKEN" https://api.sketchfab.com/v3/models/a6f860e43e364619bccb174a1ac7d0c9/download
//      → z odpovědi glb.url stáhnout jako horse.glb
//   2. python3 nastroje/semik-kun/srst.py        (bílá srst → semik.gltf)
//   3. node nastroje/semik-kun/zmensi.mjs        (→ kun.glb, ~4 MB)
//   4. node nastroje/semik-kun.mjs kun.glb
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOREN = join(dirname(fileURLToPath(import.meta.url)), '..');
const CIL = join(KOREN, 'web/semik/kun');
const CAST = 600 * 1024;
const vstup = process.argv[2];
if (!vstup) { console.error('Použití: node nastroje/semik-kun.mjs kun.glb'); process.exit(1); }

function nahradBlok(soubor, znacka, obsah) {
  const t = readFileSync(soubor, 'utf8');
  const re = new RegExp(`([ \\t]*# >>> ${znacka}[^\\n]*\\n)[\\s\\S]*?([ \\t]*# <<< ${znacka})`);
  if (!re.test(t)) throw new Error(`V ${soubor} chybí značky ${znacka}`);
  writeFileSync(soubor, t.replace(re, (_, a, b) => a + obsah + b));
}

const data = readFileSync(vstup);
mkdirSync(CIL, { recursive: true });
for (const f of readdirSync(CIL)) unlinkSync(join(CIL, f));
const casti = [];
for (let o = 0, i = 0; o < data.length; o += CAST, i++) {
  const n = `kun.${String(i).padStart(3, '0')}.bin`;
  writeFileSync(join(CIL, n), data.subarray(o, o + CAST)); casti.push(n);
}
writeFileSync(join(CIL, 'seznam.json'), JSON.stringify({ velikost: data.length, casti }) + '\n');
const kus = casti.map((n, i) => `  - name: vrskola-semik-kun-${i + 1}\n    files:\n${(i === 0 ? ['seznam.json'] : []).concat([n]).map((f) => `      - web/semik/kun/${f}\n`).join('')}`).join('');
nahradBlok(join(KOREN, 'kustomization.yaml'), 'semik-kun', kus);
nahradBlok(join(KOREN, 'deploy/deployment.yaml'), 'semik-kun', casti.map((_, i) => `              - configMap:\n                  name: vrskola-semik-kun-${i + 1}\n`).join(''));
console.log(`${casti.length} částí, ${data.length} B`);
