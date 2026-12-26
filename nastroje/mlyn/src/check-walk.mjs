import {barn,fromBarn} from './barn-site.mjs'
import {grainTour} from './grain-tour.mjs'
import {nav,views,stairs,level} from './walk.mjs'
import {millToWorld,site,metric,original,vertical,ground} from './ground.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const blocks=JSON.parse(fs.readFileSync('build/blocks.json')),trees=JSON.parse(fs.readFileSync('build/trees.json'));const {walk,move}=nav(blocks,trees)
let errors=0
for(let [n,,x,y,z] of views)if(walk(x,y,z)==null){console.log('Invalid',n,x,y,z);errors++}
for(const {pose:[x,y,z],title} of grainTour)assert(walk(x,y,z)!=null,title)
for(let s of stairs){
 let p={x:s.a-.39,z:metric(0,s.z)[1],y:s.low}
 assert(move(p,5.55,0,false),'up '+s.low+' '+JSON.stringify(p));assert.equal(p.y,s.high)
 assert(move(p,-5.55,0,false));assert.equal(p.y,s.low)
}
for(let [x,y,z,dx,dz] of [[-4.5,0,7,0,-3],[10.68,0,7,0,-3],[9.67,-2.95,-7,0,3],[8.28,3.32,-1,0,2],[4.5,3.32,-2.04,2,0],[4.5,3.32,1.17,2,0],[-5.65,0,.48,-1.7,0]]){
 let p={x,y:z===7?ground(x,z):vertical(y),z}
 if(!move(p,dx,dz,false)){console.log('passage',x,y,z,p);errors++}
}
// Walk through both doors in one pass. Neither raised storage bay is a shortcut.
{
 const [x,z]=fromBarn(-.59,barn.d+.67)
 const [endX,endZ]=fromBarn(-.59,-barn.d-.67)
 const p={x,y:ground(x,z),z}
 assert(move(p,endX-x,endZ-z,false),'barn passage')
 assert(Math.hypot(p.x-endX,p.z-endZ)<.001)
 for(const u of [-4,3.8])for(const v of [0,barn.d,-barn.d]){
  const [x,z]=fromBarn(u,v)
  assert.equal(walk(x,barn.floor,z),null,'barn storage bay')
 }
}
// The furnished spaces leave room for the direct approaches and block solid objects.
for(const [x,y,z] of [[8.49,3.32,-2.88],[6.68,3.32,3.7],[-9.14,3.32,-2.43],[8.28,0,-1.69],[-1.425,-2.95,-1.89],[4.489,-2.95,3.105],[1.842,0,-4.31],[-10.79,0,-.12]]){
 assert.equal(walk(x,vertical(y),z),null, JSON.stringify({x,y,z}))
}
for(const [x,y,z,dx,dz] of [[8.28,3.32,-1.5,0,4.76],[8.28,3.32,3.26,.55,0],[8.83,3.32,3.26,0,1.56],[-5.65,3.32,.52,-2.94,0],[4.39,0,.29,4.7,0],[7.09,-2.95,-.22,-7.3,0]]){
 for(let speed of [1.35,1.72,1.82,2.35,2.38,3.1,3.5,4.7,5.6]){
  const d=Math.hypot(dx,dz),p={x,y:vertical(y),z}
  for(let t=0;t<d;t+=speed*.075){
   let u=Math.min(speed*.075,d-t)/d
   assert(move(p,u*dx,u*dz,false),'corridor '+JSON.stringify(p))
  }
 }
}
// Both sawmill levels admit the camera only at the right height.
for(const [u,v,h,dir] of [[-4.1,4.92,.37,[2.32,0]],[-1.28,-7.65,-3.17,[0,2.25]]]){
 let [x,z]=millToWorld(u,v),p={x,y:h,z}
 let [a,b]=millToWorld(u+dir[0],v+dir[1]);assert(move(p,a-x,b-z,false),'entry '+h);assert.equal(p.y,h)
}
for(const [u,v] of [[.5,-1.7],[.55,.63],[3,4.33]]){
 const [x,z]=millToWorld(u,v)
 assert.equal(walk(x,.37,z),null)
}
assert.equal(walk(7,.35,10.36),null)
let max=0
for(let x=-13;x<=13;x+=.7)for(let z=-7;z<=7;z+=.4){let [u,v]=original(...metric(x,z));max=Math.max(max,Math.hypot(x-u,z-v))}
console.log('max inverse error',max)
for(let [x,z,i] of [[-12.21,-4.91,0],[-2.47,-4.91,1],[5.07,-4.91,4],[12.21,-4.91,5],[12.21,4.91,6],[-12.21,4.91,7]]){
 const [a,b]=site.main[i],[u,v]=metric(x,z);assert(Math.hypot(a-u,b-v)<.0001)
}
const queue=[{x:0,y:0,z:2}],seen=new Set(),places=new Set(),step=.225
function key({x,y,z}){return [Math.round(x/step),level(y),Math.round(z/step)].join()}
for(let i=0;i<queue.length;i++){
 const p=queue[i]
 for(let [n,,x,y,z] of views)if(Math.hypot(x-p.x,y-p.y,z-p.z)<.43)places.add(n)
 for(let [a,b] of [[step,0],[0,step],[-step,0],[0,-step]]){
  let x=p.x+a,z=p.z+b;if(x< -41||x>31||z< -58||z>47)continue;
  const to={x,y:p.y,z}
  if(seen.has(key(to))||walk(x,p.y,z)==null)continue
  let next={...p}
  if(move(next,a,b,false)&&!seen.has(key(next))){seen.add(key(next));queue.push(next)}
 }
}
console.log('Reachable places',places,'accessible cells',seen.size);assert.equal(places.size,views.length);assert.equal(errors,0)
