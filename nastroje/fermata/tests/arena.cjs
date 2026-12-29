const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,'../../../web/fermata',name),'utf8')
const main=read('index.html').split('<script>')[1].split('</script>')[0]
const mocks=fs.readFileSync(path.join(__dirname,'check.cjs'),'utf8').split('const fs=')[0].replace('assert(t>0);f();','if(t<1500)timers.push(f);')
const Legends=require('../../../web/fermata/legends.js')
const {questions,deck,bosses}=Legends
assert.equal(questions.length,36)
assert.equal(new Set(bosses.flatMap(v=>v[2])).size,18)
for(const q of questions){
 assert.equal(new Set(q.options).size,4)
 assert(Legends.right(q,q.options[0]))
 assert(!Legends.right(q,''))
}
function device(api){
 const timers=[],saved=new Map()
 const sessionStorage={setItem:(k,v)=>saved.set(k,v),getItem:k=>saved.get(k)||null,removeItem:k=>saved.delete(k)}
 const fetch=async (url,{body})=>{
  assert.equal(url,'/api/fermata/duel')
  const [status,data]=api(JSON.parse(body))
  return {ok:status===200,status,json:async()=>JSON.parse(JSON.stringify(data))}
 }
 const src=read('arena.js').replace('return {dispatch,banner','return {debug:()=>({turn,match,room}),dispatch,banner')
 return new Function('require','Legends','fetch','timers','sessionStorage','setInterval','clearInterval',mocks+src+'\n;'+main+`
 return {go:Arena.dispatch,click,debug:Arena.debug,progress,html:()=>root.innerHTML,field:$,snapshot,mergeState,race,putWork,prizes,courseHome,calendarToday,timers}
 `)(require,Legends,fetch,timers,sessionStorage,()=>0,()=>{})
}
const app=device()
const check=()=>assert(!/NaN|undefined|Infinity/.test(app.html()))
assert(app.html().includes('Legendy jeviště'))
app.click('arena:album');check()
assert.equal(app.html().split('class="lg-tile').length-1,18)
app.go('profile');check()
app.go('boss');check()
for(let i=0;i<6;i++){
 app.go('fight',i)
 let count=0
 while(!app.html().includes('Soupeř poražen!')){
  const {turn,match}=app.debug()
  const at=turn.choices.indexOf(turn.m.options[0])
  app.go('pick',count===0?(at+1)%4:at)
  const n=match.list.length
  app.go('pick',at)
  assert.equal(n,match.list.length)
  check()
  app.go('advance')
  assert(++count<16)
 }
 assert.equal(count,i===5?12:i<2?10:9)
}
assert.equal(app.progress.victories,63)
assert.equal(Object.keys(app.progress.legends).length,18)
const other=device()
other.mergeState(structuredClone(app.snapshot()))
other.go('given',2)
for(const c of deck){
 app.go('card',c.id);check()
 for(let n=0;n<2;n++){
  app.go('evolve',c.id)
  app.field('lg-answer').value='nevím'
  app.go('recall',c.id)
  assert.equal(app.progress.legends[c.id].level,n+1)
  app.go('evolve',c.id)
  app.field('lg-answer').value=c.moves[n].options[0]
  app.go('recall',c.id)
  assert.equal(app.progress.legends[c.id].level,n+2)
 }
}
app.mergeState(structuredClone(other.snapshot()))
other.mergeState(structuredClone(app.snapshot()))
assert.deepEqual(other.progress.legends,app.progress.legends)
assert.deepEqual(app.progress.legends[2],{given:true,level:3})
assert.equal(app.race().total,0)
assert.equal(app.race().packs,0)
assert.deepEqual(app.snapshot().log,{})
const rehearsal=device()
rehearsal.click('day:1')
rehearsal.click('job:0')
assert(rehearsal.html().includes('Malé mise'))
rehearsal.click('arena:step:0')
assert.equal(rehearsal.race().pct,0)
const pathOnly=device()
pathOnly.mergeState(structuredClone(rehearsal.snapshot()))
assert.equal(pathOnly.progress.work['mission.1.0.0'].val,1)
for(let i=0;i<8;i++)pathOnly.putWork('done.1.'+i,1)
assert.equal(pathOnly.progress.legends[0].level,1)
assert.equal(pathOnly.progress.legendRank,1)
assert.equal(pathOnly.race().packs,0)
async function family(){
 const {createDuel}=await import('../../../server/fermata-duel.mjs')
 let clock=0
 const api=createDuel(()=>clock)
 const a=device(api),b=device(api)
 const wait=()=>new Promise(resolve=>setImmediate(resolve))
 const poll=async d=>{const f=d.timers.pop();assert(f);await f();await wait()}
 a.go('create');await wait()
 const {code,key}=a.debug().room
 assert.match(code,/^\d{6}$/)
 assert.equal(api({op:'poll',code,key:'x'})[0],403)
 b.field('lg-pin').value=code
 b.go('join');await wait()
 assert.equal(api({op:'join',code})[0],409)
 await poll(a)
 assert(a.html().includes('Táta je tady'))
 a.go('go');await wait()
 const get=()=>api({code,key,op:'poll'})[1]
 for(let i=0;i<10;i++){
  assert.equal(get().q,undefined)
  clock+=2700
  await poll(a);await poll(b)
  const d=get()
  for(const client of [a,b])assert(client.html().includes(d.q))
  const q=questions.find(v=>v.q===d.q),j=d.options.indexOf(q.options[0])
  assert(j>=0)
  a.go('vote',j);await wait()
  a.go('vote',(j+1)%4);await wait()
  assert.equal(get().mine,j)
  assert.equal(get().correct,undefined)
  assert.equal(get().answers,undefined)
  if(i===1)clock+=21000
  b.go('vote',i===2?(j+1)%4:j);await wait()
  await poll(a)
  assert.equal(get().phase,'review')
  assert.equal(get().correct,j)
  assert.equal(get().answers[1],i===1?null:i===2?(j+1)%4:j)
  a.go('next');await wait()
  assert(get().ready)
  b.go('next');await wait()
  await poll(a)
 }
 assert.equal(get().phase,'end')
 assert.deepEqual(get().score,[10000,8000])
 assert(a.html().includes('Vyhrává Tomáš')&&b.html().includes('Vyhrává Tomáš'))
 assert(!JSON.stringify(a.snapshot()).includes(key))
 assert.equal(a.race().pct,0)
 clock+=1800001
 assert.equal(api({op:'poll',code,key})[0],404)
 console.log('18 cards, 36 evolutions, 6 bosses, collection sync, handoff and two-client duel incl. timeout OK')
}
family().catch(e=>{console.error(e);process.exitCode=1})
