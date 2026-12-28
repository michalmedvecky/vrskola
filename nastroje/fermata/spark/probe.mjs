// Run inside the API pod after rollout. Sine waves only, no recordings or credentials in logs.
import { fermataCoach } from '/app/fermata-coach.mjs';
import { Readable } from 'node:stream';
import { EventEmitter } from 'node:events';
import assert from 'node:assert/strict';
const pcm=Buffer.alloc(96000);
for(let i=0;i<48000;i++)pcm.writeInt16LE(Math.round(6000*Math.sin(2*Math.PI*440*i/16000)),2*i);
const req=Readable.from([pcm]);
req.method='POST';
req.headers={'content-length':String(pcm.length),'content-type':'application/octet-stream',
  authorization:'Bearer '+process.env.FERMATA_COACH_CODE,'x-coach-piece':'0','x-coach-take':'A','x-coach-provider':'local'};
let checked=false;
const coach=fermataCoach({
  send:(_res,status,obj)=>{
    assert.equal(status,422,'Kontrola zvukového modelu selhala, stav '+status+' ('+(obj.error||'model hodnotil čistý tón jako přednes')+')');
    assert.equal(obj.error,'unclear');
    checked=true;
  },
  request:async(url,params)=>{
    const result=await fetch(url,params);
    assert(result.ok,'Model HTTP '+result.status);
    const data=await result.json();
    assert.equal(data.choices?.[0]?.message?.content?.trim(),'SKIP','Model má u samotného tónu odmítnout hereckou radu');
    return {ok:true,json:async()=>data};
  }
});
await coach(req,new EventEmitter());
assert(checked);
console.log('Spark přijal zvuk a odmítl hodnotit samotný tón jako přednes.');
