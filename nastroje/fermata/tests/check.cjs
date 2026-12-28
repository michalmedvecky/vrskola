const assert=require('node:assert/strict')
let db={},nodes={},events={},ns=0
const localStorage={getItem:k=>db[k],setItem:(k,v)=>db[k]=v}
const node=()=>({innerHTML:'',style:{},focus(){},scrollTo(){},querySelector(){return node()},querySelectorAll(){return []},getBoundingClientRect(){},showModal(){this.open=true},close(){this.open=false}})
const document={getElementById(id){return nodes[id]??=node()},addEventListener(evt,f){events[evt]=f}}
const gain={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}
const window={scrollTo(){},addEventListener(){},AudioContext:class{currentTime=1;resume(){} createOscillator(){ns++;return{frequency:{},connect(){},start(t){assert(Number.isFinite(t))},stop(){}}}createGain(){return {gain,connect(){}}}}}
const setTimeout=(f,t)=>{assert(t>0);f();return 1},clearTimeout=()=>{}
function click(a){events.click({target:{closest(){return {dataset:{action:a}}}}})}
const fs=require('node:fs')
const html=fs.readFileSync(require('node:path').join(__dirname,'../../../web/fermata/index.html'),'utf8')
const script=html.split('<script>')[1].split('</script>')[0]
eval(script+'\n;('+verify.toString()+')()')
function verify(){
const seedRand=(()=>{let seed=5;return ()=>{seed=(seed*16807)%2147483647;return seed/2147483647}})()
function sample(notes,rate=48000,mel=false,opts={}){
 let a=new Float32Array(rate*6),pos=Math.round(rate*.38)
 for(let i=0;i<a.length;i++)a[i]=(seedRand()-.5)*.003
 notes.forEach((v,j)=>{
  let duration=opts.beat&&mel?opts.beat*[1,.5,.5,1,1][j]:mel?[.55,.275,.275,.55,.825][j]:.675
  let ph=0
  for(let i=0;i<Math.floor(rate*duration*.86);i++){
   const t=i/rate
   ph+=Math.PI*2*440*2**((v-69+(opts.vib||.15)*Math.sin(31*t))/12)/rate
   a[i+pos]+=.13*clamp(t/.02)*clamp((duration*.86-t)/.03)*(Math.sin(ph)+.7*Math.sin(ph*2)+.32*Math.sin(ph*3))
  }
  pos+=Math.round(rate*duration)
 })
 return a
}
function clapSample(times,sr){
 let a=new Float32Array(sr*7)
 for(let i=0;i<a.length;i++)a[i]=(seedRand()-.5)*.004
 for(let t of times)for(let k=0;k<.2*sr;k++)a[Math.round((t+.43)*sr)+k]+=(seedRand()-.5)*.6*Math.exp(-k/(.024*sr))
 return a
}
for(let sr of [44100,48000,16000]){
 for(let [i,ns] of Object.entries(vocals)){
  for(let o of [-12,0]){
   let r=assessMic(+i,sample(ns.map(m=>m+o),sr,i==25),sr,.0009)
   assert(r.value>.99,JSON.stringify({i,sr,o,r}))
  }
  assert.equal(assessMic(+i,sample(ns.map(m=>m+3),sr,i==25),sr,.0009).value<=.36,true)
 }
 for(let i of [18,19,20,21,22,24,25,-1])assert(assessMic(i,new Float32Array(2*sr),sr,.001).retry)
 assert(assessMic(19,sample([],sr),sr,.001).retry)
 let times=expectedOnsets(Q[18].seq,.6)
 let r=assessMic(18,clapSample(times,sr),sr,.001)
 assert.equal(r.value,1,JSON.stringify(r))
 assert(assessMic(18,clapSample(times.slice(1),sr),sr,.001).value<1)
 assert(assessMic(18,clapSample(times.map((v,j)=>v+(j===2?.18:0)),sr),sr,.001).value<1)
 assert(assessMic(20,sample([67,74],sr),sr,.001).value===0)
 assert(assessMic(19,sample([68.4],sr),sr,.001).value===0)
 assert(assessMic(19,sample([69.3],sr),sr,.001).value===1)
 console.log('Audio fixtures OK at',sr)
}
;(async()=>{
const wait=async()=>{await Promise.resolve();await Promise.resolve();await Promise.resolve()}
firstCourseCheck();click('home');click('continue');assert.equal(page,'setup');click('begin')
for(let i=0;i<41;i++){
 let x=Q[i];assert.equal(current,i);assert.equal(page,'task')
 if(x.seq){click('listen');await wait();assert.equal(s.plays[i],1)}
 if(x.fields)x.fields.forEach((f,j)=>{if(f.keys)fieldInput({target:{dataset:{field:String(j)},value:clean(f.keys[0])}});else click('pick:'+j+':'+f.right)})
 if(x.notes)x.notes.forEach(n=>{if(n.bar)click('line');else {click('len:'+n.len);click('note:'+n.note)}})
 if(x.cuts)x.cuts.forEach(t=>click('cut:'+t))
 assert(complete(x),i+' missing answer')
 if(needsMic(i))commit(mark(i,draft,{value:1,info:'OK'}));else click('submit')
 assert.equal(s.scores[i].score,100,i+' '+JSON.stringify(s.scores[i]))
 let r=JSON.stringify(s)
 click('practice');click('unknown');assert.equal(r,JSON.stringify(s))
 mode='first';current=i;last=s.scores[i];feedback()
 click('next');if(page==='block')click('continue')
}
assert.equal(page,'results')
assert(!reportText().includes('undefined'))
assert(stats().every(r=>r.mean===100))
assert.equal(mark(35,{notes:Q[36].notes}).score<100,true)
assert.equal(mark(37,{fields:['Mozart',1]}).score,50)
assert.equal(mark(17,{cuts:[2,5,6]}).score<100,true)
s=initial();home();click('part2');for(let i=0;i<5;i++)click('defer');assert.equal(page,'block');assert.equal(stats()[2].count,0);click('home');click('part2');assert.equal(current,14)
console.log('All 41 activities, practice mode, skip and first scoring verified')
})()
function firstCourseCheck(){
 assert.equal(page,'course')
 click('day:0');const before=JSON.stringify(s)
 let cards=0
 click('lesson:0');click('hint');click('pick:0:0');click('evaluate')
 assert.equal(historyAt(0,0).best,0)
 click('repeat');click('reveal');assert.equal(attempt.score,0)
 for(let day=0;day<18;day++){
  click('day:'+day)
  for(let m=0;m<lesson.length;m++){
   click('guide:'+m)
   assert.equal(page,'guide')
   assert(!root.innerHTML.includes('undefined'))
   click('lesson:'+m+':0')
   click('guide:'+m);click('backToCard');assert(helped)
   click('repeat')
   for(const x of lesson[m]){
    assert.equal(card(),x);cards++
    if(x.count&&x.notes){
     let sum=0
     for(const n of x.notes){
      if(n.bar){assert.equal(sum,x.count);sum=0}else sum+=n.len
     }
     if(x.lengths||x.rhythm)assert.equal(sum,x.count)
    }
    if(x.seq){assert(!canCheck(x));heard=1}
    if(x.fields)x.fields.forEach((f,j)=>{if(f.keys)fieldInput({target:{dataset:{field:String(j)},value:clean(f.keys[0])}});else click('pick:'+j+':'+f.right)})
    if(x.notes)x.notes.forEach(n=>{if(n.bar)click('line');else if(x.rhythm)click('drum:'+n.len);else{click('len:'+n.len);click('note:'+n.note)}})
    assert(canCheck(x))
    if(x.clap||x.target){
     const sr=44100
     const signal=x.clap?clapSample(expectedOnsets(x.seq,x.beat),sr):sample(x.target,sr,x.melody,{beat:x.beat})
     let result=courseAudio(x,signal,sr,.001)
     assert.equal(result.score,100,JSON.stringify({x,result}))
     assert(courseAudio(x,x.clap?clapSample([...expectedOnsets(x.seq,x.beat),4],sr):sample([...x.target,69],sr),sr,.001).retry)
     finishLesson(result)
    }else click('evaluate')
    assert.equal(attempt.score,100,x.q)
    assert(!root.innerHTML.includes('undefined'),x.q)
    click('forward')
   }
   assert.equal(courseStats(m).solo,lesson[m].length)
  }
  click('summary');assert(!root.innerHTML.includes('undefined'))
 }
 assert.equal(JSON.stringify(s),before)
 console.log('Verified',cards,'lesson cards and preservation of exam results')
}
}
