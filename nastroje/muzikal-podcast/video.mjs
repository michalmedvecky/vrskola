// Sestaví web/muzikal/podcast/videa.json: obrazová stopa k podcastům Za oponou („video“ = schémata synchronizovaná se zvukem).
// Pro každý scenar-N.json se scénami (klíč „sceny“) spočítá, kdy zazní která replika:
//  - repliky se rozdělí na části stejně jako v generuj.mjs (≤ 1800 znaků = jeden mp3 soubor, případně rozdělený na a/b),
//  - skutečná délka části (ffprobe) se rozdělí mezi repliky podle počtu znaků (bez [tagů]) + malá pauza na střídání.
// Scéna začíná replikou, která obsahuje text „po“ (hledá se od předchozí scény dál), nebo replikou „r“.
// Spuštění: node nastroje/muzikal-podcast/video.mjs
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const KOREN = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const POD = join(KOREN, 'web', 'muzikal', 'podcast');
const MAX = 1800, PAUZA = 12;
const cisty = (t) => t.replace(/\[[^\]]*\]\s*/g, '').trim();
const delka = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(POD, f)]).toString());

const vystup = {};
const scenare = readdirSync(join(KOREN, 'nastroje', 'muzikal-podcast')).filter((f) => /^scenar-\d+\.json$/.test(f)).sort((a, b) => parseInt(a.slice(7)) - parseInt(b.slice(7)));
for (const f of scenare) {
  const s = JSON.parse(readFileSync(join(KOREN, 'nastroje', 'muzikal-podcast', f), 'utf8'));
  if (!s.sceny) continue;
  // části jako v generuj.mjs
  const casti = []; let akt = [], d = 0;
  s.repliky.forEach(([, text], i) => { if (d + text.length > MAX && akt.length) { casti.push(akt); akt = []; d = 0; } akt.push(i); d += text.length; });
  if (akt.length) casti.push(akt);
  const repliky = []; let t0 = 0;
  casti.forEach((idx, c) => {
    const zaklad = `${s.id}-${String(c + 1).padStart(2, '0')}`;
    const soubory = existsSync(join(POD, zaklad + '.mp3')) ? [zaklad + '.mp3'] : [zaklad + 'a.mp3', zaklad + 'b.mp3'];
    const D = soubory.reduce((a, x) => a + delka(x), 0);
    const vahy = idx.map((i) => cisty(s.repliky[i][1]).length + PAUZA), suma = vahy.reduce((a, b) => a + b, 0);
    let t = t0;
    idx.forEach((i, j) => { repliky.push([s.repliky[i][0], cisty(s.repliky[i][1]), Math.round(t * 10) / 10]); t += D * vahy[j] / suma; });
    t0 += D;
  });
  let od = 0;
  const sceny = s.sceny.map((sc, k) => {
    let r = sc.r;
    if (r === undefined && sc.po) {
      r = repliky.findIndex((x, i) => i >= od && x[1].includes(sc.po));
      if (r < 0) throw new Error(`${s.id}: scéna ${k} – text „${sc.po}“ nenalezen od repliky ${od}`);
    }
    if (r === undefined) r = k === 0 ? 0 : od;
    od = r;
    const { po, ...zbytek } = sc;
    return { ...zbytek, r };
  });
  vystup[s.id] = { delka: Math.round(t0), repliky, sceny };
  console.log(s.id, repliky.length, 'replik,', sceny.length, 'scén,', Math.round(t0), 's');
}
writeFileSync(join(POD, 'videa.json'), JSON.stringify(vystup) + '\n');
console.log('videa.json', Object.keys(vystup).length, 'epizod');
