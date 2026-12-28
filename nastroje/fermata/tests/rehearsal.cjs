const fs=require('node:fs'),path=require('node:path')
const src=fs.readFileSync(path.join(__dirname,'../../../web/fermata/index.html'),'utf8').split('<script>')[1].split('</script>')[0]
const mocks=fs.readFileSync(path.join(__dirname,'check.cjs'),'utf8').split('const fs=')[0].replace('assert(t>0);f();','')
new Function('require','navigator',mocks+src+'\nreturn ('+test.toString()+')()')(require,{}).catch(e=>{console.error(e);process.exitCode=1})
async function test(){
 click('rep')
 assert.deepEqual(poemIds.map(i=>program[i][0]),['Polednice','Dědova mísa'])
 assert(!root.innerHTML.includes('data-slot="5"'))
 assert(root.innerHTML.includes('data-slot="11"'))
 click('piece:3')
 assert.equal(page,'rep')
 for(const i of poemIds){
  assert(root.innerHTML.includes(program[i][0]))
  click('piece:'+i)
  assert(root.innerHTML.includes(program[i][4][1]))
  assert(!root.innerHTML.includes('targetTone'))
  click('rep')
 }
 const samples=(sr,f=440)=>Float32Array.from({length:sr*2},(_,i)=>i>=.7*sr&&i<1.1*sr?0:.2*Math.sin(i*2*Math.PI*f/sr))
 for(const sr of [16000,44100,48000]){
  assert.equal(takeAnalysis(new Float32Array(sr),sr),null)
  assert.match(takeAnalysis(samples(sr),sr).tip,/0,(38|40) s/)
 }
 click('piece:0')
 let stopped=0,played=0
 const stub={connect(){},disconnect(){}}
 ctx={state:'running',sampleRate:16000,createScriptProcessor:()=>({...stub}),createMediaStreamSource:()=>stub,
  createGain:()=>({...stub,gain:{}}),createBuffer:()=>({copyToChannel(a){assert(a.length>0)}}),
  createBufferSource:()=>({...stub,start(){played++},stop(){}})}
 await stageSound('stageRecord',0)
 assert(!busy&&$('live').textContent.includes('oprávnění'))
 navigator.mediaDevices={getUserMedia:async()=>({getTracks:()=>[{stop(){stopped++}}]})}
 for(let i=0;i<2;i++){
  await stageSound('stageRecord',i)
  assert(stageStop)
  processor.onaudioprocess({inputBuffer:{getChannelData:()=>samples(16000)}})
  click('cancel')
  assert.match(stageTakes[i].tip,/pauza/)
  assert(!busy)
  await stageSound('stagePlay',i)
  click('cancel')
 }
 assert.equal(played,2);assert.equal(stopped,2)
 const a=stageTakes[0].raw,b=stageTakes[1].raw
 click('stageDelete:1')
 assert(!b.some(Boolean)&&a.some(Boolean))
 $('goal0').checked=true;$('goal2').checked=true
 $('stageNote').value='<img src=x>'
 const before=race().total
 click('stageSave')
 assert.equal(stageScore(0),2)
 assert.equal(race().total,before)
 assert(!JSON.stringify(snapshot()).includes('"raw"'))
 assert.equal(JSON.stringify(snapshot()).includes('centů'),false)
 assert(stageHistory(0).includes('&lt;img'))
 click('stageList')
 assert(!a.some(Boolean))
 const list=Array.from({length:20},(_,i)=>({id:String(i).padStart(16,'0'),mask:15,at:1+i,note:'ok',raw:'omit'}))
 mergeRehearsals({1:[...list,{...list[0],at:99,mask:16}]})
 assert.equal(attemptsFor(1).length,12)
 assert.equal(attemptsFor(1)[0].at,20)
 assert.equal(stageTotal(),0) // Hidden old attempts do not count for the poem.
 assert(!reportText().includes('Lemon Tree'))
 assert(!JSON.stringify(snapshot()).includes('omit'))
 click('piece:6')
 assert.match(root.innerHTML,/Jan Neruda/)
 assert.doesNotMatch(root.innerHTML,/vymyšlený|máma lekne/)
 assert.match($('takeList').innerHTML,/Táto, proč se kolo nehýbá/)
 assert.equal(stageScore(6),0)
 for(let j=0;j<4;j++)$('goal'+j).checked=true
 $('stageNote').value='Zvědavá otázka'
 click('stageSave')
 const saved=JSON.parse(JSON.stringify(snapshot()))
 progress.rehearsals={}
 mergeState(saved)
 assert.equal(stageScore(0),2)
 assert.equal(stageScore(6),4)
 assert.equal(stageTotal(),1)
 assert.equal(attemptsFor(1).length,12)
 assert.doesNotMatch(stageHistory(0),/Zvědavá otázka/)
 assert.match(stageHistory(6),/Zvědavá otázka/)
 assert.match(reportText(),/Dědova mísa – 4\/4/)
 console.log('Repertoire: two poems, A/B capture, playback, privacy, archived history and pauses OK')
}
