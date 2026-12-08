#!/usr/bin/env node
// Namluvení Šemíka a Horymíra hlasy z ElevenLabs.
// Projde web/semik/pribeh.js a main.js, posbírá všechno, co hra říká nahlas (R.rekni, R.titulek, otázky,
// vysvětlení odpovědí, úkoly, nadpisy kapitol), a každou repliku předem namluví do web/semik/hlasy/<hash>.mp3.
// Hra si hash spočítá z textu titulku stejně (zvuk.js → hashTextu) a nahrávku přehraje místo speechSynthesis.
// Nahrávky se rozdělí do několika ConfigMap (limit 1 MiB na ConfigMapu) – blok v kustomization.yaml
// a projected volume v deploy/deployment.yaml přepíše tenhle skript mezi značkami „semik-hlasy“.
//
//   node nastroje/semik-hlasy.mjs              # vypíše repliky a co chybí
//   ELEVENLABS_API_KEY=… node nastroje/semik-hlasy.mjs --generuj     # namluví chybějící, uklidí staré, přepíše manifesty
//   node nastroje/semik-hlasy.mjs --manifesty  # jen přepíše seznam a manifesty (bez API)
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOREN = join(dirname(fileURLToPath(import.meta.url)), '..');
const SEMIK = join(KOREN, 'web/semik');
const HLASY = join(SEMIK, 'hlasy');
const MODEL = process.env.MODEL || 'eleven_multilingual_v2';
const FORMAT = 'mp3_44100_64';
const LIMIT_CM = 600 * 1024; // syrových bajtů na ConfigMapu (base64 → ~800 kB, rezerva do 1 MiB)

// Hlasy z knihovny ElevenLabs (čeština). Klíč = jméno mluvčího v titulku.
export const HLAS = {
  'Vypravěč': { id: 'OVcqkf93Kar3iP6mnEkA', jmeno: 'Mirek – klidný vypravěč pohádek', nastaveni: { stability: 0.55, similarity_boost: 0.8, style: 0.25 } },
  'Horymír': { id: 'vP4R9CqQI4q0HlVrXJWj', jmeno: 'Zdeněk – silný, hluboký', nastaveni: { stability: 0.5, similarity_boost: 0.8, style: 0.3 } },
  'Kníže Křesomysl': { id: 'Ds83HLxlalYdwK8IwqTu', jmeno: 'Radan – hluboký, temný, starší', nastaveni: { stability: 0.5, similarity_boost: 0.8, style: 0.35 } },
  'Havíř': { id: 'nCmK9bolkZa2wzrAjnEe', jmeno: 'Ondřej – hluboký, chraplavý', nastaveni: { stability: 0.4, similarity_boost: 0.8, style: 0.45 } },
  'Sedlák': { id: '74AN1miXRSagO1nasQXA', jmeno: 'Romáro – starší, přátelský', nastaveni: { stability: 0.45, similarity_boost: 0.8, style: 0.4 } },
  'Selka': { id: 'euwLQkcrNloJcqW5i9Mz', jmeno: 'Iveta – vřelá, citová', nastaveni: { stability: 0.45, similarity_boost: 0.8, style: 0.4 } },
  'Posel': { id: 'W8tF78AOlKZXoQ5I4JAm', jmeno: 'Matěj – energický', nastaveni: { stability: 0.45, similarity_boost: 0.8, style: 0.4 } },
  'Strážce': { id: 'uDacAqQFeaEgizFMEiSl', jmeno: 'Štěpán – vážný, zralý', nastaveni: { stability: 0.45, similarity_boost: 0.8, style: 0.35 } },
  'Šemík': { id: 'kOWmvbNszhdJeaeyEzJB', jmeno: 'Honza Bílek – hluboký pohádkový hlas staršího muže', nastaveni: { stability: 0.6, similarity_boost: 0.8, style: 0.3 } },
};
const ALIAS = { 'Havíři': 'Havíř' };
export const mluvci = (kdo) => (HLAS[kdo] ? kdo : ALIAS[kdo] || 'Vypravěč');

// Stejná funkce je v web/semik/zvuk.js (FNV-1a 32 bit přes UTF-16 jednotky).
export function hashTextu(text) {
  const s = text.replace(/\s+/g, ' ').trim();
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

// Jak se má text vyslovit, když se má číst jinak, než je napsaný.
const RADOVE = ['', 'První', 'Druhá', 'Třetí', 'Čtvrtá', 'Pátá', 'Šestá', 'Sedmá', 'Osmá', 'Devátá', 'Desátá'];
const NA_KOLIKA = ['žádné', 'jedné', 'dvou', 'třech', 'čtyřech', 'pěti', 'šesti', 'sedmi', 'osmi', 'devíti', 'deseti'];
const Z_KOLIKA = ['', 'jedné', 'dvou', 'tří', 'čtyř', 'pěti', 'šesti', 'sedmi', 'osmi', 'devíti', 'deseti'];
const doTts = (t) => t.replace(/[„“”]/g, '"').replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF\uFE0F]/gu, '').replace(/\s+/g, ' ').trim();

const str = (s) => s.replace(/\\'/g, "'").replace(/\\n/g, ' ');
const LIT = "'((?:[^'\\\\]|\\\\.)*)'";

export function posbirejRepliky() {
  const pribeh = readFileSync(join(SEMIK, 'pribeh.js'), 'utf8');
  const main = readFileSync(join(SEMIK, 'main.js'), 'utf8');
  const out = new Map();
  const pridej = (kdo, text, tts = null) => {
    text = text.replace(/\s+/g, ' ').trim(); if (!text) return;
    const hash = hashTextu(text);
    if (!out.has(hash)) out.set(hash, { hash, kdo: mluvci(kdo), text, tts: tts || doTts(text) });
  };
  for (const m of pribeh.matchAll(new RegExp(`R\\.(?:rekni|titulek)\\(${LIT},\\s*${LIT}`, 'g'))) pridej(str(m[1]), str(m[2]));
  for (const m of pribeh.matchAll(new RegExp(`R\\.otazka\\(${LIT}`, 'g'))) pridej('', str(m[1]));
  for (const m of pribeh.matchAll(new RegExp(`proc:\\s*${LIT}`, 'g'))) pridej('', str(m[1]));
  for (const m of pribeh.matchAll(new RegExp(`\\{\\s*t:\\s*${LIT}[^}]*ok:\\s*true(?![^}]*proc:)`, 'g'))) pridej('', str(m[1]));
  for (const m of pribeh.matchAll(new RegExp(`R\\.klikni\\([^;]*?${LIT}\\s*(?:,[^;]*)?\\);`, 'g'))) {
    for (const k of m[0].matchAll(new RegExp(LIT, 'g'))) if (/\s/.test(k[1])) pridej('', str(k[1]));
  }
  // repliky havířů v poli (pole řetězců)
  const rep = pribeh.match(/const repliky = \[([\s\S]*?)\];/);
  if (rep) for (const k of rep[1].matchAll(new RegExp(LIT, 'g'))) pridej('Havíř', str(k[1]));
  // nadpisy kapitol: „První kapitola. Horymír a Šemík.“
  let n = 0;
  for (const m of pribeh.matchAll(new RegExp(`zacni\\(R, n, ${LIT}`, 'g'))) { n++; pridej('', `${RADOVE[n]} kapitola. ${str(m[1])}`); }
  // pevné věty z enginu (main.js) – označené komentářem /*hlas*/ před literálem
  for (const zdroj of [main, pribeh]) for (const m of zdroj.matchAll(new RegExp(`/\\*hlas\\*/\\s*${LIT}`, 'g'))) pridej('', str(m[1]));
  // závěr: počet otázek správně napoprvé
  const otazek = (pribeh.match(/R\.otazka\(/g) || []).length;
  pridej('', 'Máš za sebou celou pověst o Šemíkovi!');
  for (let s = 0; s <= otazek; s++) {
    pridej('', `Na ${s} z ${otazek} otázek byla tvoje odpověď správná hned napoprvé.`,
      `Na ${NA_KOLIKA[s]} z ${Z_KOLIKA[otazek]} otázek byla tvoje odpověď správná hned napoprvé.`);
  }
  return [...out.values()];
}

async function namluv(r) {
  const h = HLAS[r.kdo];
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${h.id}?output_format=${FORMAT}`, {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({ text: r.tts, model_id: MODEL, language_code: 'cs', voice_settings: { ...h.nastaveni, use_speaker_boost: true } }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return Buffer.from(await res.arrayBuffer());
}

function nahradBlok(soubor, znacka, obsah) {
  const t = readFileSync(soubor, 'utf8');
  const re = new RegExp(`([ \\t]*# >>> ${znacka}[^\\n]*\\n)[\\s\\S]*?([ \\t]*# <<< ${znacka})`);
  if (!re.test(t)) throw new Error(`V ${soubor} chybí značky ${znacka}`);
  writeFileSync(soubor, t.replace(re, (_, a, b) => a + obsah + b));
}

export function zapisManifesty(repliky) {
  mkdirSync(HLASY, { recursive: true });
  const mame = repliky.filter((r) => existsSync(join(HLASY, `${r.hash}.mp3`)));
  // seznam pro hru: hash → mluvčí (hra podle něj ví, které nahrávky existují)
  writeFileSync(join(HLASY, 'seznam.json'), JSON.stringify(Object.fromEntries(mame.map((r) => [r.hash, r.kdo]))) + '\n');
  // rozdělení do ConfigMap
  const skupiny = [[]]; let vel = 0;
  for (const r of [...mame].sort((a, b) => a.hash.localeCompare(b.hash))) {
    const b = statSync(join(HLASY, `${r.hash}.mp3`)).size;
    if (vel + b > LIMIT_CM && skupiny.at(-1).length) { skupiny.push([]); vel = 0; }
    skupiny.at(-1).push(r.hash); vel += b;
  }
  const kus = skupiny.map((g, i) => `  - name: vrskola-semik-hlasy-${i + 1}\n    files:\n${(i === 0 ? ['seznam.json'] : []).concat(g.map((h) => `${h}.mp3`)).map((f) => `      - web/semik/hlasy/${f}\n`).join('')}`).join('');
  nahradBlok(join(KOREN, 'kustomization.yaml'), 'semik-hlasy', kus);
  const zdroje = skupiny.map((_, i) => `              - configMap:\n                  name: vrskola-semik-hlasy-${i + 1}\n`).join('');
  nahradBlok(join(KOREN, 'deploy/deployment.yaml'), 'semik-hlasy', zdroje);
  return skupiny.length;
}

const arg = new Set(process.argv.slice(2));
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const repliky = posbirejRepliky();
  const chybi = repliky.filter((r) => !existsSync(join(HLASY, `${r.hash}.mp3`)));
  const znaku = chybi.reduce((s, r) => s + r.tts.length, 0);
  if (!arg.has('--generuj') && !arg.has('--manifesty')) {
    for (const r of repliky) console.log(`${r.hash} ${existsSync(join(HLASY, `${r.hash}.mp3`)) ? '✓' : '·'} [${r.kdo}] ${r.tts}`);
    console.log(`\n${repliky.length} replik, chybí ${chybi.length} (${znaku} znaků)`);
  }
  if (arg.has('--generuj')) {
    if (!process.env.ELEVENLABS_API_KEY) { console.error('Chybí ELEVENLABS_API_KEY'); process.exit(1); }
    mkdirSync(HLASY, { recursive: true });
    console.log(`Namlouvám ${chybi.length} replik (${znaku} znaků), model ${MODEL}`);
    for (const [i, r] of chybi.entries()) {
      for (let pokus = 1; ; pokus++) {
        try { writeFileSync(join(HLASY, `${r.hash}.mp3`), await namluv(r)); break; } catch (e) {
          if (pokus >= 4) throw e; console.error(`  ${r.hash}: ${e.message.slice(0, 200)} – zkouším znovu`); await new Promise((ok) => setTimeout(ok, 2000 * pokus));
        }
      }
      console.log(`  ${i + 1}/${chybi.length} [${r.kdo}] ${r.tts.slice(0, 70)}`);
    }
    const platne = new Set(repliky.map((r) => `${r.hash}.mp3`));
    for (const f of readdirSync(HLASY)) if (f.endsWith('.mp3') && !platne.has(f)) { unlinkSync(join(HLASY, f)); console.log(`  smazáno staré ${f}`); }
  }
  if (arg.has('--generuj') || arg.has('--manifesty')) console.log(`ConfigMap s hlasy: ${zapisManifesty(repliky)}`);
}
