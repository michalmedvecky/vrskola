// Run inside the API pod after rollout. Synthetic signals only, no recordings or credentials in logs.
// 1) a pure tone must be refused by the measurement without contacting the Spark,
// 2) a voice-like synthetic signal must travel to the Spark, be checked by the model and return a cue.
import { fermataCoach } from '/app/fermata-coach.mjs';
import { Readable } from 'node:stream';
import { EventEmitter } from 'node:events';
import assert from 'node:assert/strict';
function signal(voice) {
  const pcm = Buffer.alloc(32000 * 4);
  let ph = 0;
  for (let i = 0; i < 64000; i++) {
    const t = i / 16000;
    ph += (voice ? 170 + 40 * Math.sin(2 * Math.PI * 0.7 * t) : 440) / 16000; ph -= Math.floor(ph);
    const v = voice ? (t > 1.6 && t < 2.2 ? 0 : 0.25 * (2 * ph - 1) * (0.35 + 0.65 * Math.sin(Math.PI * 4 * t) ** 2)) : 0.2 * Math.sin(2 * Math.PI * ph);
    pcm.writeInt16LE(Math.round(32767 * v), 2 * i);
  }
  return pcm;
}
async function ask(pcm) {
  const req = Readable.from([pcm]);
  req.method = 'POST';
  req.headers = { 'content-length': String(pcm.length), 'content-type': 'application/octet-stream',
    authorization: 'Bearer ' + process.env.FERMATA_COACH_CODE, 'x-coach-piece': '0', 'x-coach-take': 'A', 'x-coach-provider': 'local' };
  let out, model = 0;
  const coach = fermataCoach({ send: (_r, status, body) => { out = { status, body }; },
    request: async (url, params) => { model++; const t = Date.now(); const r = await fetch(url, params); out = { ms: Date.now() - t };
      assert(r.ok, 'Model HTTP ' + r.status); return r; } });
  const t = Date.now();
  await coach(req, new EventEmitter());
  return { ...out, model, total: Date.now() - t };
}
const tone = await ask(signal(false));
assert.equal(tone.status, 422); assert.equal(tone.model, 0);
const voice = await ask(signal(true));
assert.equal(voice.model, 1, 'Spark nebyl osloven');
assert.equal(voice.status, 200, 'Kouč vrátil ' + voice.status + ' ' + JSON.stringify(voice.body));
assert(typeof voice.body.focus === 'string' && Number.isInteger(voice.body.at));
console.log('Tón odmítnut bez Sparku. Syntetický hlas zpracoval Spark za ' + voice.total + ' ms a kouč vrátil radu.');
