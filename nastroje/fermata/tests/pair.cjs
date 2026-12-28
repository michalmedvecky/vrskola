const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {Readable}=require('node:stream')
const src=fs.readFileSync(path.join(__dirname,'../../../web/fermata/index.html'),'utf8').split('<script>')[1].split('</script>')[0]
const mocks=fs.readFileSync(path.join(__dirname,'check.cjs'),'utf8').split('const fs=')[0]
const qrcode=require('../../../kviz/web/qrcode.js')
function device(api){
 const location={protocol:'https:',hash:'',pathname:'/fermata/',origin:'https://test.invalid'}
 const Audio=class {constructor(){this.paused=true;this.currentTime=0}async play(){this.paused=false}pause(){this.paused=true}removeAttribute(){}load(){}}
 return new Function('require','fetch','location','setInterval','Audio','navigator','qrcode',mocks.replace('if(t>0)','if(t>0)').replace('assert(t>0);f();','')+src+`
 return {newPair,race,mergeRehearsals,attemptsFor,putWork,mergeState,prizes,delivered,ticketFromLink,pairDialog,dialog:()=>modal.innerHTML,fieldInput,
  submitQuiz:(i,k)=>quizAir(i,k,0),sendAnswer:(m,k)=>{lessonStart(m,k);finishLesson({score:0,detail:'test'})},
  join:t=>syncNow(t,true),syncNow,ticket:()=>connection,snapshot,progress,click,slot,exam:s,drawCue,quiz:()=>nodes.quiz.innerHTML}
 `)(require,api,location,()=>{},Audio,{},qrcode)
}
async function run(){
 const {muzikal}=await import('../../../server/muzikal.mjs')
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fermata-test-'))
 const api=muzikal({dataDir:dir,send:(res,status,data)=>{res.status=status;res.ok=status===200;res.json=async()=>data}})
 let conflicts=0,puts=0
 const call=async(path,{method,body})=>{
  const u=new URL(path,'https://test.invalid')
  const req=Readable.from(body?[Buffer.from(body)]:[])
  req.method=method
  const res={}
  assert(await api.obsluz(req,res,u,u.pathname))
  if(res.status===409)conflicts++
  if(method==='PUT')puts++
  return res
 }
 try{
  const a=device(call),b=device(call)
  a.click('day:0');b.click('day:0')
  a.click('job:0');a.click('doneJob:0')
  a.click('askAir:2');a.click('pickAir:0');a.click('course')
  a.exam.scores[5]={score:70,detail:'never share me'}
  a.click('pod:0');a.drawCue(11);a.click('answerPod:1');a.click('course')
  a.click('lesson:0');a.click('pick:0:0');a.click('evaluate')
  await a.newPair();const id=a.ticket();assert.equal(id.length,73)
  const r=JSON.stringify((await (await call('/api/muzikal/stav?kod='+id.slice(0,8),{method:'GET'})).json()))
  assert(!r.includes('never share me')&&!r.includes('scores'))
  await b.join(id)
  assert.equal(b.snapshot().scores[5],70)
  assert.equal(b.progress.log['0.0.0'].best,100)
  assert(b.progress.pod[0].passed)
  assert.equal(b.progress.work['done.0.0'].val,1)
  assert.equal(b.progress.work['quiz.2.0'].val,a.progress.work['quiz.2.0'].val)
  b.click('day:15');b.click('lesson:4:13');b.click('reveal');b.click('course')
  b.click('day:1');b.click('pod:1');b.click('answerPod:0');b.click('course')
  a.click('course');a.click('pod:3');a.click('answerPod:2');a.click('course')
  await Promise.all([a.syncNow(),b.syncNow()])
  await a.syncNow();await b.syncNow()
  assert(conflicts>0)
  assert.deepEqual(a.snapshot(),b.snapshot())
  assert.equal(a.progress.day,1)
  assert.equal(a.progress.log['15.4.13'].first,0)
  assert(a.progress.pod[1].passed&&b.progress.pod[3].passed)
  const c=device(call);await c.join(id.slice(0,-1)+(id.endsWith('f')?'0':'f'));assert(!c.ticket());assert(!c.snapshot().scores[5])
  await exerciseRewards(call,()=>puts)
  console.log('Pairing and conflict resolution OK. Original API, two devices, encrypted backup, rejected wrong key.')
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
}
async function exerciseRewards(call,putCount){
 let online=true
 const pc=device(call),mobile=device((...args)=>{if(!online)throw Error('offline');return call(...args)})
 pc.click('day:1');mobile.click('day:1')
 pc.putWork('done.0.0',1);pc.putWork('done.11.0',1)
 assert.equal(pc.race().pct,0)
 assert.deepEqual(pc.prizes,[20,39,59,78])
 await pc.newPair()
 const link='https://test.invalid/fermata/#spojit='+pc.ticket()
 assert(pc.dialog().includes('<svg')&&pc.dialog().includes(link))
 assert.equal(mobile.ticketFromLink(link),pc.ticket())
 assert.equal(mobile.ticketFromLink(link.replace('test.invalid','other.invalid')),'')
 await mobile.join(mobile.ticketFromLink(link))
 online=false
 pc.putWork('tone.3',65)
 pc.mergeRehearsals({0:[{id:'0000000000000001',at:10,mask:5,note:'pauza'}]})
 mobile.mergeRehearsals({0:[{id:'0000000000000002',at:20,mask:7,note:'zlom'}]})
 for(const client of [pc,mobile])client.putWork('done.1.0',1)
 pc.putWork('done.1.1',1)
 mobile.putWork('done.1.2',1)
 mobile.fieldInput({target:{dataset:{slot:'2'},value:'3'}})
 for(let k=0;k<12;k++)(k%2?pc:mobile).submitQuiz(2,k)
 pc.click('course');mobile.click('course')
 await pc.syncNow();await mobile.syncNow()
 assert.equal(pc.race().total,2)
 online=true
 await mobile.syncNow();await pc.syncNow()
 assert.equal(pc.race().total,4)
 assert.equal(pc.exam.rep[2],3)
 assert.equal(mobile.progress.work['tone.3'].val,65)
 assert.deepEqual(pc.attemptsFor(0),mobile.attemptsFor(0))
 assert.deepEqual(pc.attemptsFor(0).map(a=>a.note),['zlom','pauza'])
 assert.deepEqual(pc.race(),mobile.race())
 const n=putCount()
 await pc.syncNow();await mobile.syncNow()
 assert.equal(putCount(),n,'unchanged states should not write again')
 for(let i=0;i<4;i++){pc.click('lesson:1:'+i);pc.click('reveal')}
 assert.equal(pc.race().total,4,'revealing the solution is not a submission')
 for(let i=0;i<4;i++)pc.sendAnswer(1,i)
 assert.equal(pc.race().total,5,'four distinct submissions complete one block')
 pc.click('course')
 for(let d=1;d<=10;d++){
  const length=d===10?2:d===9?4:9
  for(let i=0;i<length;i++){
   const k='done.'+d+'.'+i
   if(pc.progress.work[k]?.val)continue
   pc.putWork(k,1)
   const {total,pct,packs}=pc.race()
   assert.equal(pct,Math.floor(total*100/78))
   assert.equal(packs,Math.floor(pct/25))
   if(pc.prizes.includes(total)){
    await pc.syncNow();await mobile.syncNow()
    assert.equal(mobile.race().packs,packs)
    mobile.click('prizes');mobile.click('handover:'+(packs-1))
    assert(!mobile.delivered(packs-1))
    mobile.click('received:'+(packs-1));mobile.click('close')
    await mobile.syncNow();await pc.syncNow()
    assert(pc.delivered(packs-1))
    pc.putWork(k,0);assert.equal(pc.race().packs,packs)
    pc.putWork(k,1);assert.equal(pc.race().packs,packs)
   }
  }
 }
 assert.equal(pc.race().pct,100)
 const restored=device(call);restored.mergeState(JSON.parse(JSON.stringify(pc.snapshot())))
 assert.deepEqual(restored.race(),pc.race())
 assert.deepEqual(restored.attemptsFor(0),pc.attemptsFor(0))
 assert.equal(restored.snapshot().handed,15)
 assert.equal(restored.race().remaining,0)
 console.log('Rewards: milestones 20/39/59/78, QR, offline merge, manual and automatic credit, handovers and restore verified.')
}
run().catch(e=>{console.error(e);process.exitCode=1})
