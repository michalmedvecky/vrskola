// Oprava postav od chambersu1996 (Svend, Revna): některé vlasy (karty s průhledností) jsou ve staženém glb v jiném
// měřítku, otočené a posunuté o desítky metrů od postavy (Sketchfab je zobrazí dobře, three.js ne). Takové sítě odstraníme:
// každou, jejíž klidový obal leží celý mimo výšku postavy (pod −0,5 nebo nad 2,5 v jednotkách modelu, postava má ~2).
// Správně umístěné vlasy a vousy zůstanou. Hlava má vlasy namalované nakrátko.
// node vlasy.mjs vstup.glb vystup.glb
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune } from '@gltf-transform/functions';
const [vstup, vystup] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(vstup);
for (const n of doc.getRoot().listNodes()) {
  const m = n.getMesh(); if (!m) continue;
  let lo = 1e9, hi = -1e9; const p = [];
  for (const pr of m.listPrimitives()) { const P = pr.getAttribute('POSITION'); for (let i = 0; i < P.getCount(); i++) { P.getElement(i, p); lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); } }
  if (lo > 2.5 || hi < -0.5) { console.log('pryč:', m.getName(), lo.toFixed(1), hi.toFixed(1)); n.dispose(); }
}
await doc.transform(prune());
await io.write(vystup, doc);
