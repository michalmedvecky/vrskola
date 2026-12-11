// Vygeneruje epizodu podcastu Za oponou přes ElevenLabs Text to Dialogue (model eleven_v3).
// Scénář: nastroje/muzikal-podcast/scenar-N.json → web/muzikal/podcast/<id>-NN.mp3 + web/muzikal/podcast/seznam.json.
// Jedno volání API smí mít nejvýš ~2000 znaků, proto se repliky dělí na části (soubor = část, přehrávač je hraje za sebou).
// Spuštění: NODE_USE_ENV_PROXY=1 ELEVENLABS_API_KEY=… node nastroje/muzikal-podcast/generuj.mjs nastroje/muzikal-podcast/scenar-1.json
// Hotové části se znovu negenerují (šetří znaky); smaž soubor, když ho chceš přegenerovat.
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOREN = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CIL = join(KOREN, 'web', 'muzikal', 'podcast');
const FORMAT = 'mp3_44100_32';           // řeč, malé soubory (ConfigMapy ≤ 1 MiB)
const MAX = 1800;                        // znaků na volání (limit API 2000)
const KLIC = process.env.ELEVENLABS_API_KEY;

const scenar = JSON.parse(readFileSync(process.argv[2], 'utf8'));
mkdirSync(CIL, { recursive: true });
const casti = []; let akt = [], delka = 0;
for (const [kdo, text] of scenar.repliky) {
  if (delka + text.length > MAX && akt.length) { casti.push(akt); akt = []; delka = 0; }
  akt.push({ text, voice_id: scenar.mluvci[kdo].voice_id }); delka += text.length;
}
if (akt.length) casti.push(akt);
console.log(`${scenar.repliky.length} replik → ${casti.length} částí`);

const soubory = [];
for (let i = 0; i < casti.length; i++) {
  const soubor = `${scenar.id}-${String(i + 1).padStart(2, '0')}.mp3`, cesta = join(CIL, soubor);
  soubory.push(soubor);
  if (existsSync(cesta)) { console.log('✓', soubor, '(už je)'); continue; }
  // část rozdělená kvůli velikosti ConfigMapy na <id>-NNa.mp3 + -NNb.mp3 (nepřegenerovávat)
  const pul = [cesta.replace(/\.mp3$/, 'a.mp3'), cesta.replace(/\.mp3$/, 'b.mp3')];
  if (pul.every(existsSync)) { soubory.pop(); soubory.push(...pul.map((x) => x.split('/').pop())); console.log('✓', soubor, '(rozdělená a/b)'); continue; }
  if (!KLIC) throw new Error('chybí ELEVENLABS_API_KEY');
  for (let pokus = 1; ; pokus++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-dialogue?output_format=${FORMAT}`, {
      method: 'POST', headers: { 'xi-api-key': KLIC, 'content-type': 'application/json' },
      body: JSON.stringify({ model_id: 'eleven_v3', language_code: 'cs', seed: 1000 + i, inputs: casti[i] }),
    });
    if (r.ok) { writeFileSync(cesta, Buffer.from(await r.arrayBuffer())); console.log('✓', soubor, casti[i].reduce((s, x) => s + x.text.length, 0), 'znaků'); break; }
    const chyba = await r.text();
    if (pokus >= 3 || r.status === 401 || r.status === 400) throw new Error(`${r.status} ${chyba.slice(0, 300)}`);
    console.log('…opakuji', r.status, chyba.slice(0, 120)); await new Promise((ok) => setTimeout(ok, 4000 * pokus));
  }
}

// seznam epizod pro appku (ostatní epizody v seznamu zůstanou)
const sp = join(CIL, 'seznam.json');
const seznam = existsSync(sp) ? JSON.parse(readFileSync(sp, 'utf8')) : { epizody: [] };
const ep = { id: scenar.id, nazev: scenar.nazev, popis: scenar.popis, zdroj: 'ElevenLabs (eleven_v3, Text to Dialogue)', casti: soubory, delky: soubory.map((f) => Math.round(statSync(join(CIL, f)).size * 8 / 32000)), kahoot: scenar.kahoot };
seznam.epizody = [...seznam.epizody.filter((e) => e.id !== ep.id), ep];
writeFileSync(sp, JSON.stringify(seznam, null, 1) + '\n');
console.log('seznam.json:', seznam.epizody.map((e) => e.id).join(', '));
