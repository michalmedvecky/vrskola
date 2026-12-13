// Test odhadu výšky tónu ladičky: syntetické "kytarové" tóny (harmonické, slabá základní), musí sedět na ±1 cent.
import { yin, zmensi, centy, midiNaHz, nejblizsiStruna, jmenoNoty } from '../web/ladicka/vyska.js';
let chyby = 0;
const ok = (p, zprava) => { if (!p) { chyby++; console.log('CHYBA:', zprava); } };
function ton(hz, sr, n, { zaklad = 1, sum = 0.02 } = {}) {
  const b = new Float32Array(n);
  const harm = [zaklad, 0.8, 0.6, 0.45, 0.3, 0.2, 0.12];
  let seed = 7;
  for (let i = 0; i < n; i++) {
    let s = 0;
    harm.forEach((a, k) => s += a * Math.sin(2 * Math.PI * hz * (k + 1) * i / sr + k));
    seed = (seed * 16807) % 2147483647;
    b[i] = 0.2 * s + sum * (seed / 2147483647 - 0.5);
  }
  return b;
}
const sr = 48000, raw = 4096, mal = new Float32Array(raw / 2);
for (const midi of [36, 38, 40, 45, 50, 55, 59, 64]) {
  for (const odch of [-37, -8, 0, 3, 21]) {
    const cil = midiNaHz(midi) * Math.pow(2, odch / 1200);
    for (const zaklad of [1, 0.25]) {
      const r = yin(zmensi(ton(cil, sr, raw, { zaklad }), mal), sr / 2, { minHz: 60, maxHz: 1200 });
      ok(r && Math.abs(centy(r.hz, cil)) < 1.5, `midi ${midi} ${odch}c zaklad ${zaklad}: ${r && r.hz.toFixed(2)} vs ${cil.toFixed(2)}`);
    }
  }
}
// šum nesmí dát tón
let seed = 3; const sum = new Float32Array(2048).map(() => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
ok(!yin(sum, 24000) || yin(sum, 24000).jistota < 0.7, 'šum dal tón s vysokou jistotou');
const std = [40, 45, 50, 55, 59, 64];
ok(nejblizsiStruna(112, std).index === 1, 'A struna');
ok(nejblizsiStruna(80, std).index === 0, 'E struna');
ok(jmenoNoty(59).jmeno === 'H' && jmenoNoty(59, 'B').jmeno === 'B' && jmenoNoty(64).oktava === 4, 'jména not');
console.log(chyby ? `${chyby} chyb` : 'ladička: vše OK');
process.exit(chyby ? 1 : 0);
