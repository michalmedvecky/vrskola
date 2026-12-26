import fs from 'node:fs'
import assert from 'node:assert/strict'
import {Vector3,Quaternion} from 'three'
import {stations} from './study.mjs'
import {nav} from './walk.mjs'
import {period} from './motion.mjs'
import {millToWorld} from './ground.mjs'
const json=name=>JSON.parse(fs.readFileSync('build/'+name+'.json'))
const {walk}=nav(json('blocks'),json('trees'))
const {nodes,links}=json('power')
const glb=fs.readFileSync('dist/Stary-mlyn.glb'),L=glb.readUInt32LE(12),doc=JSON.parse(glb.toString('utf8',20,L+20))
const anim=doc.animations[0],channels=new Map()
function read(i){
 let a=doc.accessors[i],v=doc.bufferViews[a.bufferView]
 return new Float32Array(glb.buffer,glb.byteOffset+28+L+v.byteOffset,v.byteLength/4)
}
for(let c of anim.channels){
 let {node,path}=c.target,s=anim.samplers[c.sampler],name=doc.nodes[node].name
 let times=read(s.input),values=read(s.output)
 assert.equal(times.at(-1),period)
 const Q=path==='rotation',value=i=>Q?new Quaternion().fromArray(values,i*4):new Vector3().fromArray(values,i*3)
 const track=time=>{
   const f=time*(times.length-1)/period,i=Math.min(Math.floor(f),times.length-2)
   const t=(time-times[i])/(times[i+1]-times[i])
   return Q?value(i).slerp(value(i+1),t):value(i).lerp(value(i+1),t)
 }
 channels.set(name+path,track)
 assert(Q?Math.abs(track(0).dot(track(period)))>.99999:track(0).distanceTo(track(period))<1e-4,name)
}
const shafts=new Map(nodes.map(d=>[d.name,d]))
let saw=false
for(let d of nodes){
 const row=doc.nodes.find(o=>o.name===d.name)
 assert.equal(row.extras.turns,d.turns)
 if(d.name==='Vodní kolo pily')saw=true
 const [x,z]=saw?millToWorld(0,d.z):[0,d.z]
 const pivot=new Vector3(x,d.y,z),axis=saw?new Vector3(Math.cos(.535),0,-Math.sin(.535)):new Vector3(1,0,0)
 assert(pivot.distanceTo(new Vector3(...row.translation))<1e-5)
 const rot=channels.get(d.name+'rotation')
 for(let j=0;j<=800;j++){
  const t=period*j/800,actual=rot(t)
  const expected=new Quaternion().setFromAxisAngle(axis,2*Math.PI*d.turns*t/period)
  assert(1-Math.abs(actual.dot(expected))<.000001,d.name)
 }
}
const connected=new Set(['Vodní kolo','Vodní kolo pily'])
for(let q of links){
 const a=shafts.get(q.from),b=shafts.get(q.to)
 assert(connected.has(a.name)&&!connected.has(b.name))
 connected.add(b.name)
 for(let d of [a,b])assert(q.x-q.w/2>d.a&&q.x+q.w/2<d.b)
 const D=Math.hypot(a.y-b.y,a.z-b.z)
 if(q.type==='mesh'){
  assert.equal(a.turns*q.n,-b.turns*q.N)
  assert(Math.abs(D-(q.n+q.N)*q.mod/2)<1e-7)
  const phi=Math.PI/9,r=q.n*q.mod/2,R=q.N*q.mod/2
  const path=t=>Math.sqrt((t+q.mod)**2-(t*Math.cos(phi))**2)-t*Math.sin(phi)
  const contact=(path(r)+path(R))/(Math.PI*q.mod*Math.cos(phi))
  console.log(q.from,'→',q.to,'contact ratio',contact.toFixed(3))
  assert(contact>1.3)
 }else{
  assert(D>q.r+q.R)
  assert(Math.abs(a.turns*q.r-b.turns*q.R)<1e-6)
  assert(Math.abs(q.speed-2*Math.PI*q.r*a.turns/period)<1e-6)
  if(q.to==='Dolní buben výtahu')assert(Math.abs(q.length*4-period*q.speed)<1e-6)
 }
}
assert.equal(connected.size,nodes.length)
for(let id of ['I','II']){
 const rear=shafts.get('Rychlý válec '+id),front=shafts.get('Pomalý válec '+id)
 assert(rear.turns>0&&front.turns<0&&front.z-rear.z>.2991)
 assert.equal(rear.turns/-front.turns,2.5)
}
let error=0,gap=0
for(let i=0;i<5001;i++){
 let t=period*i/5000
 const frame=channels.get('Rámová pilatranslation')(t)
 const rod=channels.get('Ojnice pilytranslation')(t)
 const angle=channels.get('Ojnice pilyrotation')(t)
 const top=new Vector3(0,2.011,0).applyQuaternion(angle).add(rod)
 error=Math.max(error,frame.distanceTo(top))
 const crank=channels.get('Klika rámové pilyrotation')(t),pin=new Vector3(0,.199,0).applyQuaternion(crank)
 const [x,z]=millToWorld(0,-1.57)
 gap=Math.max(gap,pin.add(new Vector3(x,-1.04,z)).distanceTo(rod))
}
assert(error<.0003&&gap<.0003)
for(let {pose:[x,y,z],title} of stations)assert(walk(x,y,z)!=null,title)
console.log(nodes.length,'shafts,',links.length,'links;',stations.length,'reachable inspection poses;',channels.size,'seamless motion tracks')
console.log('Maximum rod endpoint errors in 5001 samples, mm:',error*1000,gap*1000)
