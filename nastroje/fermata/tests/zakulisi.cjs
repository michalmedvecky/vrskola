const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const dir=path.join(__dirname,'../../../web/fermata')
const read=file=>fs.readFileSync(path.join(dir,file),'utf8')
const source=read('karty.js')+'\n'+read('zakulisi.js')
const {zakulisiCards:cards,zakulisiMedia:media,records,timelines,cycle,cardsFor,startRound,answerRound,post,bookmarkKey}=new Function('document',source+
  '\nreturn {zakulisiCards,zakulisiMedia,records,timelines,cycle,cardsFor,startRound,answerRound,post,bookmarkKey}')()
assert.equal(records.size,cards.length)
assert.equal(cards.length,54)
assert.match(read('index.html'),/href=".\/zakulisi.html#kviz"/)
assert.doesNotMatch(source,/\b(fetch|indexedDB|keepCourse|putWork|recordPrizes|sessionStorage)\b|\/api\//)
for(const card of cards){
  assert.match(card.id,/^[a-z0-9-]+$/)
  assert.equal(card.answers.length,4)
  assert.equal(new Set(card.answers).size,4)
  assert(card.answers.every(v=>v.trim().length))
  const html=post(card,new Set([card.id]))
  assert(!html.includes('undefined'))
  assert.match(html,/aria-pressed="true"/)
  if(media[card.art]){
    const [url,author,license,original]=media[card.art]
    assert(fs.existsSync(path.join(dir,url)))
    assert(author&&license&&original.startsWith('https://commons.wikimedia.org/'))
    assert.match(html,/Zdroj fotografie/)
  }
}
for(const [topic,ids] of Object.entries(timelines)){
  assert(ids.length>=5)
  assert(ids.every(id=>records.get(id).topic===topic))
  const dates=ids.map(id=>records.get(id).date).filter(v=>/^\d{4}$/.test(v))
  assert.deepEqual(dates,dates.slice().sort())
}
assert.deepEqual(cardsFor('saved',new Set(['lod','misa','stale'])).map(c=>c.id),['misa','lod'])
for(const topic of ['mix',...Object.keys(timelines)]){
  let last
  for(let n=0;n<40;n++){
    const deck=cycle(topic,last)
    assert.equal(deck.length,topic==='mix'?54:18)
    assert.equal(new Set(deck.map(c=>c.id)).size,deck.length)
    assert.notEqual(deck[0].id,last)
    if(topic==='mix')assert.equal(new Set(deck.slice(0,3).map(c=>c.topic)).size,3)
    else assert(deck.every(c=>c.topic===topic))
    last=deck.at(-1).id
  }
}
const quiz=startRound(cards.slice(0,3),true)
assert(answerRound(quiz,cards[0].answers[0],10))
assert.equal(quiz.points,750)
assert(!answerRound(quiz,cards[0].answers[0],10))
quiz.index++;quiz.answer=null
assert(answerRound(quiz,cards[1].answers[0],0))
assert.equal(quiz.streak,0)
assert.equal(quiz.longest,1)
assert.equal(quiz.answer.timedOut,true)
quiz.index++;quiz.answer=null
assert(answerRound(quiz,cards[2].answers[1],1))
assert.deepEqual(quiz.misses,cards.slice(1,3))
const calm=startRound(quiz.misses,false)
assert(answerRound(calm,cards[1].answers[0],-10))
assert.equal(calm.points,1000)

// Run UI handlers with a simulated clock. Storage fails the test on any progress access.
function browser(hash){
  const events={},nodes={},values=new Map()
  let now=0,timer,observer
  const get=id=>nodes[id]??={
    innerHTML:'',style:{},children:[],listeners:{},addEventListener(type,fn){this.listeners[type]=fn},focus(){},scrollIntoView(){},
    replaceChildren(){this.innerHTML=''},insertAdjacentHTML(_,html){this.innerHTML+=html},
    showModal(){this.open=true},close(){this.open=false},querySelector(){return get('next')},
    querySelectorAll(){return []}
  }
  const doc={getElementById:get,addEventListener:(type,fn)=>{events[type]=fn}}
  const storage={
    getItem(k){assert.equal(k,bookmarkKey);return values.get(k)},
    setItem(k,v){assert.equal(k,bookmarkKey);values.set(k,v)}
  }
  class Observer{constructor(cb){observer=cb}observe(){}}
  const run=new Function('document','location','window','IntersectionObserver','localStorage','performance','setInterval','clearInterval','setTimeout',source)
  run(doc,{hash},{scrollTo(){},IntersectionObserver:Observer},Observer,storage,{now:()=>now},f=>timer=f,()=>timer=null,()=>{})
  const click=(action,value='',node=null)=>events.click({target:{closest:q=>q==='article'?node:{dataset:{do:action,value:String(value)}}}})
  return {get,doc,events,values,click,scroll:()=>observer([{isIntersecting:true}]),wait:ms=>{now+=ms;timer?.()},running:()=>!!timer}
}
const app=browser('')
const {click,get,events}=app
assert.equal(get('posts').innerHTML.match(/<article/g).length,6)
app.scroll()
assert.equal(get('posts').innerHTML.match(/<article/g).length,12)
click('filter','poezie')
assert.match(get('posts').innerHTML,/Poezie/)
const node={dataset:{id:'misa'}}
click('save','',node)
click('filter','saved')
assert.match(get('posts').innerHTML,/data-id="misa"/)
assert.deepEqual(JSON.parse(app.values.get(bookmarkKey)),['misa'])
click('story','poezie')
assert.match(get('overlay').innerHTML,/1836/)
events.keydown({key:'ArrowRight'})
assert.match(get('overlay').innerHTML,/1853/)
click('prev')
click('close')
click('play')
click('pool','divadlo')
click('timed','no')
click('start')
for(let i=0;i<10;i++){
  assert.match(get('overlay').innerHTML,/Divadlo · /)
  assert.equal(app.running(),false)
  assert.equal(get('overlay').innerHTML.match(/data-do="choose"/g).length,4)
  events.keydown({key:'2'})
  assert.match(get('roundPoints').textContent,/bodů$/)
  assert.match(get('feedback').innerHTML,/class="reply"/)
  click('advance')
}
assert.match(get('overlay').innerHTML,/KONEC KOLA/)
click('close')
assert.match(get('posts').innerHTML,/data-id="misa"/)
const fast=browser('#kviz')
assert.match(fast.get('overlay').innerHTML,/10 OTÁZEK/)
fast.click('start')
assert(fast.running())
fast.doc.hidden=true;fast.events.visibilitychange();fast.wait(35000)
fast.doc.hidden=false;fast.events.visibilitychange();fast.wait(19000)
assert(fast.running())
fast.wait(1100)
assert(!fast.running())
assert.match(fast.get('feedback').innerHTML,/Čas vypršel/)
for(let i=1;i<10;i++){
  fast.click('advance')
  fast.wait(20500)
}
fast.click('advance')
assert.match(fast.get('overlay').innerHTML,/Zopakovat chyby \(10\)/)
fast.click('retry')
assert(fast.running())
fast.get('overlay').listeners.cancel({preventDefault(){}})
assert(!fast.running())
assert.equal(fast.values.size,0)
console.log('Zákulisí OK: 54 posts, stories, filters, favorites, infinite cycles, 10-question rounds, timeouts, pause and isolated storage')
