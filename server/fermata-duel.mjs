import {randomBytes,randomInt} from 'node:crypto'
import {existsSync} from 'node:fs'

// The API pod mounts the same static question bank that the browser uses.
const bank=new URL('./legends.js',import.meta.url)
const {questions}= (await import(existsSync(bank)?bank:'../web/fermata/legends.js')).default
function shuffle(items){
 const a=items.slice()
 for(let n=a.length-1;n>0;n--){
  const i=randomInt(n+1)
  ;[a[n],a[i]]=[a[i],a[n]]
 }
 return a
}
const token=()=>randomBytes(18).toString('hex')
const ttl=30*60_000
export function createDuel(now=Date.now){
 // One API replica. No names, course IDs, pair secrets or recordings.
 const rooms=new Map()
 const prune=()=>{for(const [code,r] of rooms)if(r.expires<=now())rooms.delete(code)}
 setInterval(prune,60000).unref()
 function next(r){
  r.index++
  r.phase=r.index===10?'end':'ask'
  r.start=now()+2600
  r.answers=[null,null]
  r.ready=[false,false]
 }
 function act(input){
  const {op,code,key,index,choice}=input||{}
  const fail=(error,status=400)=>[status,{error}]
  let r=rooms.get(code),side
  if(op==='create'){
   prune()
   if(rooms.size>=128)return fail('Zkus to za chvíli. Všechny místnosti jsou plné.',429)
   let pin
   do{pin=String(randomInt(100000,1000000))}while(rooms.has(pin))
   const deck=shuffle(questions).slice(0,10).map(q=>({...q,order:shuffle([0,1,2,3])}))
   r={code:pin,keys:[token()],phase:'wait',deck,score:[0,0],index:-1,expires:now()+ttl}
   rooms.set(pin,r)
   side=0
  }else if(!r||r.expires<=now())return fail('Kód neplatí nebo hra skončila. Založ novou hru.',404)
  else if(op==='join'){
   if(r.keys.length!==1)return fail('Obě místa už jsou obsazená.',409)
   r.keys.push(token())
   side=1
  }else{
   side=r.keys.indexOf(key)
   if(side<0)return fail('Znovu se připoj ke hře.',403)
   if(op==='leave'){rooms.delete(code);return [200,{phase:'left'}]}
   if(r.phase==='wait'&&r.keys.length===2&&op==='start'&&side===0)next(r)
   if(r.phase==='ask'){
    const left=r.start+20000-now()
    if(op==='answer'&&index===r.index&&r.answers[side]===null&&left>0&&left<=20000&&Number.isInteger(choice)&&choice>=0&&choice<4){
     r.answers[side]=choice
    }
    if(left<=0||r.answers.every(a=>a!==null)){
     r.phase='review'
     const correct=r.deck[r.index].order.indexOf(0)
     r.answers.forEach((v,i)=>{if(v===correct)r.score[i]+=1000})
    }
   }
   if(r.phase==='review'&&op==='next'&&index===r.index){
    r.ready[side]=true
    if(r.ready.every(Boolean))next(r)
   }
  }
  const out={phase:r.phase,code:r.code,side,index:r.index,score:r.score,joined:r.keys.length===2}
  if(op==='create'||op==='join')out.key=r.keys[side]
  if(r.phase==='ask'||r.phase==='review'){
   const q=r.deck[r.index]
   out.ms=r.start+20000-now()
   out.mine=r.answers[side]
   if(out.ms<=20000){
    out.q=q.q
    out.options=q.order.map(i=>q.options[i])
   }
   if(r.phase==='review')Object.assign(out,{correct:q.order.indexOf(0),answers:r.answers,ready:r.ready[side],fact:q.fact})
  }
  return [200,out]
 }
 return act
}
