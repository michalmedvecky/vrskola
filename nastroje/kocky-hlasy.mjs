#!/usr/bin/env node
// Namluvenie Kockového ostrova slovenským hlasom z ElevenLabs.
// Texty sú v web/kocky/hlasy.js (kľúč → veta); každá veta sa uloží do web/kocky/hlasy/<kľúč>.mp3.
// web/kocky/hlasy/seznam.json = kľúč → odtlačok textu (hra podľa neho vie, ktoré nahrávky existujú;
// keď sa text zmení, odtlačok nesedí a veta sa namluví znova).
// Nahrávky sa rozdelia do ConfigMap (limit 1 MiB) – bloky medzi značkami „kocky-hlasy“ v kustomization.yaml
// a deploy/deployment.yaml prepisuje tento skript.
//
//   node nastroje/kocky-hlasy.mjs                 # vypíše vety a čo chýba
//   ELEVENLABS_API_KEY=… node nastroje/kocky-hlasy.mjs --generuj    # namluví chýbajúce, uprace staré, prepíše manifesty
//   node nastroje/kocky-hlasy.mjs --manifesty     # iba prepíše manifesty
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HLASY } from '../web/kocky/hlasy.js';

const KOREN = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(KOREN, 'web/kocky/hlasy');
const MODEL = process.env.MODEL || 'eleven_multilingual_v2';
const FORMAT = 'mp3_44100_64';
const LIMIT_CM = 600 * 1024;
// Simona – pokojná, vrúcna slovenská rozprávačka (knižnica ElevenLabs)
const HLAS = { id: 'SAzAWOhLwXabwCCVMuBY', nastavenie: { stability: 0.5, similarity_boost: 0.8, style: 0.35 } };

const odtlacok = (t) => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const seznamCesta = join(DIR, 'seznam.json');
const seznam = existsSync(seznamCesta) ? JSON.parse(readFileSync(seznamCesta, 'utf8')) : {};

async function namluv(text) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${HLAS.id}?output_format=${FORMAT}`, {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: MODEL, language_code: 'sk', voice_settings: { ...HLAS.nastavenie, use_speaker_boost: true } }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return Buffer.from(await res.arrayBuffer());
}

function nahradBlok(soubor, znacka, obsah) {
  const t = readFileSync(soubor, 'utf8');
  const re = new RegExp(`([ \\t]*# >>> ${znacka}[^\\n]*\\n)[\\s\\S]*?([ \\t]*# <<< ${znacka})`);
  if (!re.test(t)) throw new Error(`V ${soubor} chýbajú značky ${znacka}`);
  writeFileSync(soubor, t.replace(re, (_, a, b) => a + obsah + b));
}

function zapisManifesty() {
  const mame = Object.keys(HLASY).filter((k) => existsSync(join(DIR, `${k}.mp3`)) && seznam[k] === odtlacok(HLASY[k]));
  writeFileSync(seznamCesta, JSON.stringify(Object.fromEntries(mame.map((k) => [k, seznam[k]]))) + '\n');
  const skupiny = [[]]; let vel = 0;
  for (const k of [...mame].sort()) {
    const b = statSync(join(DIR, `${k}.mp3`)).size;
    if (vel + b > LIMIT_CM && skupiny.at(-1).length) { skupiny.push([]); vel = 0; }
    skupiny.at(-1).push(k); vel += b;
  }
  const kus = skupiny.map((g, i) => `  - name: vrskola-kocky-hlasy-${i + 1}\n    files:\n${(i === 0 ? ['seznam.json'] : []).concat(g.map((k) => `${k}.mp3`)).map((f) => `      - web/kocky/hlasy/${f}\n`).join('')}`).join('');
  nahradBlok(join(KOREN, 'kustomization.yaml'), 'kocky-hlasy', kus);
  nahradBlok(join(KOREN, 'deploy/deployment.yaml'), 'kocky-hlasy', skupiny.map((_, i) => `              - configMap:\n                  name: vrskola-kocky-hlasy-${i + 1}\n`).join(''));
  return skupiny.length;
}

const arg = new Set(process.argv.slice(2));
const chyba = Object.keys(HLASY).filter((k) => !existsSync(join(DIR, `${k}.mp3`)) || seznam[k] !== odtlacok(HLASY[k]));
const znakov = chyba.reduce((s, k) => s + HLASY[k].length, 0);
if (!arg.has('--generuj') && !arg.has('--manifesty')) {
  for (const [k, t] of Object.entries(HLASY)) console.log(`${chyba.includes(k) ? '·' : '✓'} ${k}: ${t}`);
  console.log(`\n${Object.keys(HLASY).length} viet, chýba ${chyba.length} (${znakov} znakov)`);
}
if (arg.has('--generuj')) {
  if (!process.env.ELEVENLABS_API_KEY) { console.error('Chýba ELEVENLABS_API_KEY'); process.exit(1); }
  mkdirSync(DIR, { recursive: true });
  console.log(`Namlúvam ${chyba.length} viet (${znakov} znakov), model ${MODEL}`);
  for (const [i, k] of chyba.entries()) {
    for (let pokus = 1; ; pokus++) {
      try { writeFileSync(join(DIR, `${k}.mp3`), await namluv(HLASY[k])); break; } catch (e) {
        if (pokus >= 4) throw e; console.error(`  ${k}: ${e.message.slice(0, 200)} – skúšam znova`); await new Promise((ok) => setTimeout(ok, 2000 * pokus));
      }
    }
    seznam[k] = odtlacok(HLASY[k]);
    console.log(`  ${i + 1}/${chyba.length} ${k}: ${HLASY[k].slice(0, 60)}`);
  }
  for (const f of readdirSync(DIR)) if (f.endsWith('.mp3') && !(f.slice(0, -4) in HLASY)) { unlinkSync(join(DIR, f)); console.log(`  zmazané staré ${f}`); }
}
if (arg.has('--generuj') || arg.has('--manifesty')) console.log(`ConfigMap s hlasmi: ${zapisManifesty()}`);
