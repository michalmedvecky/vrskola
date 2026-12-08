// Zmenší semik.gltf → kun.glb: jen potřebné animace, kvantizace + meshopt.
// npm i @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer && node zmensi.mjs
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { resample, prune, dedup, quantize, meshopt, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read('semik.gltf');
const KEEP = ['1 Ilde', '2 Ilde', '4 Attack_1', '5 Attack_2', '6 Eat', 'Buck_3', 'Death', 'Fallen', 'Gallop', 'Jump_Run', 'Jump_Land', 'Swim', 'Walk'];
for (const a of doc.getRoot().listAnimations()) { const n = a.getName().replace('Skeleton|', ''); if (!KEEP.includes(n)) a.dispose(); else a.setName(n); }
await doc.transform(prune(), dedup(), resample({ tolerance: 0.002 }), quantize(), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
await io.write('kun.glb', doc);
