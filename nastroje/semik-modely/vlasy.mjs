// Oprava modelu Svend (Horymír): vlasy (karty s průhledností) jsou ve staženém glb v jiném měřítku, otočené a posunuté
// o desítky metrů pod postavu. Ani po srovnání na hlavu nevypadaly dobře a hlava má vlasy namalované nakrátko,
// takže je odstraníme (o 9 tisíc trojúhelníků méně).
// node vlasy.mjs vstup.glb vystup.glb
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune } from '@gltf-transform/functions';
const [vstup, vystup] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(vstup);
for (const n of doc.getRoot().listNodes()) if (/Hair/.test(n.getMesh()?.getName() || '')) n.dispose();
await doc.transform(prune());
await io.write(vystup, doc);
