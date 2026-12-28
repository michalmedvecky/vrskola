const fs=require('node:fs'),path=require('node:path')
const src=fs.readFileSync(path.join(__dirname,'../../../web/fermata/index.html'),'utf8').split('<script>')[1].split('</script>')[0]
const mocks=fs.readFileSync(path.join(__dirname,'check.cjs'),'utf8').split('const fs=')[0]
new Function('require',mocks+src+'\n;('+verify.toString()+')()')(require)

function verify(){
 let blocks=0,cards=0,reminders=0
 days.forEach((_,d)=>{
  selectPlanDay(d)
  agenda(d).forEach(([name,time,steps,a,b,kind],i)=>{
   if(kind==='reminder'){
    jobOpen(i)
    assert(!a&&!b)
    assert.match(root.innerHTML,/Odškrtnout připomínku/)
    assert.doesNotMatch(root.innerHTML,/data-action="(?:rep|piece|lesson|stageRecord|record)/)
    assert.equal(blockTasks(d,i),null)
    reminders++;blocks++
    return
   }
   assert(Array.isArray(steps)&&steps.length>=2&&steps.every(t=>typeof t==='string'&&t.trim()),name)
   jobOpen(i)
   const html=root.innerHTML
   assert.equal((html.match(/<li>/g)||[]).length,steps.length,name)
   assert(html.includes('jobFinish')&&html.includes('Mám hotovo'),name)
   assert(!/undefined|NaN|\[object Object\]/.test(html),name)
   blocks++
  })
  lesson.forEach((ls,m)=>ls.forEach((x,i)=>{
   lessonStart(m,i)
   const html=root.innerHTML
   assert(html.includes('actionHelp')&&html.includes(dateLabel(d)),x.q)
   if(x.seq)assert(html.includes('Nejdřív klepni na Přehrát vzor.'),x.q)
   if(x.clap||x.target)assert(html.includes('zelenou výzvu'),x.q)
   if(x.target){
    assert.equal(m,3)
    assert(x.seq&&x.target.length<=5)
    assert.match(html,/Zazpívat/)
   }
   if(x.scale)assert(html.includes('osm tónů'),x.q)
   if(x.rhythm)assert(html.includes('klepni na jeho délku'),x.q)
   assert(!/undefined|NaN/.test(html),x.q)
   cards++
  }))
 })
 assert.equal(blocks,121)
 assert.equal(reminders,14)
 assert.deepEqual(idx.filter(needsMic),[18,19,20,21,22,24,25])
 assert.equal(cards,810)
 s.heard=true
 Q.forEach((x,i)=>{
  start(i)
  assert(root.innerHTML.includes('actionHelp'),x.q)
  if(x.p===3&&needsMic(i))assert.match(root.innerHTML,/data-action="record"/)
  if(needsMic(i))assert(root.innerHTML.includes('zelenou výzvu'),x.q)
 })
 click('day:1')
 poemIds.forEach(i=>{
  const p=program[i]
  stageView(i)
  const html=$('takeList').innerHTML
  assert(html.includes(p[5][1])&&html.includes(p[5][2]),p[0])
 })
 click('day:1');click('job:7');click('lesson:0');click('reveal')
 assert.equal(courseStats(0).count,0)
 assert.equal(blockTasks(1,7).count,0)
 click('day:2');click('job:8');click('review');click('fix:1:0-0')
 assert.equal(progress.day,1)
 click('reveal');click('forward')
 assert.equal(progress.day,2)
 assert.equal(page,'desk')
 assert.equal(activeJob,8)
 click('job:8');assert(root.innerHTML.includes('Dvě opravy'))
 console.log('Instructions OK: 121 blocks, 810 lesson cards, 41 exam tasks, 14 reminders, tone reproduction, reveal and review navigation')
}

async function verifyCoach(){
 const assert=require('node:assert/strict')
 const {assess}=await import('../../../server/fermata-coach.mjs')
 const speech={seconds:4,bright:.36,phrases:[{from:0,len:3}],pauses:[],pitchSpread:8,loudSpread:3,noteShare:.98,notes:[{},{},{}]}
 assert.doesNotMatch(assess(speech).exercise,/zpív|zpěv|píseň/i)
 assert.match(assess(speech,'0').exercise,/dveře/)
 assert.match(assess(speech,'6').exercise,/Táto/)
 assert.match(assess({...speech,pitchSpread:2,phrases:[...speech.phrases,...speech.phrases]},'6').exercise,/zvědavý kluk/)
}
verifyCoach().catch(e=>{console.error(e);process.exitCode=1})
