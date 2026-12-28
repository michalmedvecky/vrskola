const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {Readable}=require('node:stream')
const src=fs.readFileSync(path.join(__dirname,'../../../web/fermata/index.html'),'utf8').split('<script>')[1].split('</script>')[0]
const mocks=fs.readFileSync(path.join(__dirname,'check.cjs'),'utf8').split('const fs=')[0]
function device(api){
 const location={protocol:'https:',hash:'',pathname:'/fermata/',origin:'https://test.invalid'}
 const Audio=class {constructor(){this.paused=true;this.currentTime=0}async play(){this.paused=false}pause(){this.paused=true}removeAttribute(){}load(){}}
 return new Function('require','fetch','location','setInterval','Audio','navigator',mocks.replace('if(t>0)','if(t>0)').replace('assert(t>0);f();','')+src+`
 return {newPair,join:t=>syncNow(t,true),syncNow,ticket:()=>connection,snapshot,progress,click,slot,exam:s,drawCue,quiz:()=>nodes.quiz.innerHTML}
 `)(require,api,location,()=>{},Audio,{})
}
async function run(){
 const {muzikal}=await import('../../../server/muzikal.mjs')
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fermata-test-'))
 const api=muzikal({dataDir:dir,send:(res,status,data)=>{res.status=status;res.ok=status===200;res.json=async()=>data}})
 let conflicts=0
 const call=async(path,{method,body})=>{
  const u=new URL(path,'https://test.invalid')
  const req=Readable.from(body?[Buffer.from(body)]:[])
  req.method=method
  const res={}
  assert(await api.obsluz(req,res,u,u.pathname))
  if(res.status===409)conflicts++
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
  console.log('Pairing and conflict resolution OK. Original API, two devices, encrypted backup, rejected wrong key.')
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
}
run().catch(e=>{console.error(e);process.exitCode=1})
