// Zmenší stažené modely ze Sketchfabu (surove/<uid>.glb) na lehké verze pro Quest: web/semik/modely/<klic>.glb
// Textury na 512 px webp, zjednodušení statických modelů, kvantizace + meshopt.
// cd /tmp/gt && npm i @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer sharp
// node zmensi.mjs <adresar-surovych> <vystup>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup, weld, simplify, quantize, meshopt, textureCompress, resample, metalRough } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
import { MODELY } from './modely.mjs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const [src, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const jen = process.argv[4];
for (const [klic, m] of Object.entries(MODELY)) {
  if (jen && jen !== klic) continue;
  const doc = await io.read(`${src}/${m.soubor || m.uid}.glb`); // soubor = opravená kopie (vlasy.mjs)
  const kroky = [metalRough(), prune(), dedup()];
  kroky.push(weld());
  if (m.tris) kroky.push(simplify({ simplifier: MeshoptSimplifier, ratio: m.tris / pocetTris(doc), error: m.chyba || 0.002 }));
  if (m.kostra) kroky.push(resample({ tolerance: 0.002 }));
  kroky.push(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [m.tex || 512, m.tex || 512], quality: 80 }));
  kroky.push(prune(), quantize(), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  await doc.transform(...kroky);
  await io.write(`${out}/${klic}.glb`, doc);
  console.log(klic.padEnd(10), (fs.statSync(`${out}/${klic}.glb`).size / 1024).toFixed(0).padStart(5), 'kB', Math.round(pocetTris(doc)), 'tris');
}
function pocetTris(doc) {
  let t = 0;
  for (const me of doc.getRoot().listMeshes()) for (const p of me.listPrimitives()) { const i = p.getIndices(); t += (i ? i.getCount() : p.getAttribute('POSITION').getCount()) / 3; }
  return t;
}
