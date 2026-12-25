import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import * as T from 'three'
import {staff} from './crew.mjs'
import {shift,scale,cart,supply} from './shift.mjs'
import {bagState} from './material-route.mjs'
import assert from 'node:assert/strict'
// Include millisecond boundaries where meshes swap, plus the two stable load positions.
const planted=new Map()
let nearest=Infinity,slip=0
for(let step=0;step<28000;step++){
 const t=step/1000,d=shift(t),b=bagState(t,d.j)
 if(Math.abs(d.t-.39)>.0001)assert.equal(b.transferred,d.t>=.39)
 assert.equal(b.fill,b.transferred?0:1)
 if(d.t>4.1)assert(b.size>0)
 if(step%5===0)for(let [id,{x,z,angle,feet}] of d.crew.entries()){
  const [[ax,,az,a],[bx,,bz,b]]=feet
  // Check toe clearance across the turning arc, not just ankle centres.
  for(let l=-.044;l<.151;l+=.022)for(let k=-.044;k<.151;k+=.022){
   const dx=ax-bx+l*Math.sin(a)-k*Math.sin(b),dz=az-bz+l*Math.cos(a)-k*Math.cos(b)
   nearest=Math.min(nearest,Math.hypot(dx,dz))
  }
  for(const [leg,[u,,v,,,phase]] of feet.entries()){
   const key=2*id+leg
   if(phase<=.105||phase>=.403){planted.delete(key);continue}
   const X=x+Math.cos(angle)*u+Math.sin(angle)*v,Z=z+Math.cos(angle)*v-Math.sin(angle)*u
   if(!planted.has(key))planted.set(key,[X,Z])
   const [px,pz]=planted.get(key)
   slip=Math.max(slip,Math.hypot(X-px,Z-pz))
  }
 }
 function checkLoad(bag,[x,y,z]){
  assert(Math.hypot(x-bag.at[0],y+.5*bag.height-bag.at[1],z-bag.at[2])<.0001)
 }
 // The damped dial lags when the sack starts rising at 9.71 s.
 if(d.t>8&&d.t<9.71){assert.equal(d.weight,1);checkLoad(d.load,scale)}
 if(d.t>1.6&&d.t<12.36)checkLoad(d.old,cart)
 for(let i=0;i<2;i++){
  const {mouth,flow,bag}=supply(t,i)
  if(flow>.5)assert(mouth[1]<bag.at[1])
 }
}
assert(nearest>.134,'Boot soles overlap on a turn')
assert(slip<.0001,'Foot moved during flat stance')
console.log('Minimum distance between boot axes',nearest.toFixed(3),'m, maximum planted slip',slip.toFixed(6),'m')
console.log('28,000 pouring, bag transfer and weighing samples OK')
const glb=fs.readFileSync('dist/Stary-mlyn.glb'),L=glb.readUInt32LE(12),doc=JSON.parse(glb.toString('utf8',20,L+20))
function array(index){const a=doc.accessors[index],v=doc.bufferViews[a.bufferView],type=a.componentType===5126?Float32Array:a.componentType===5123?Uint16Array:Uint32Array;return new type(glb.buffer,glb.byteOffset+28+L+v.byteOffset,a.count*(a.type==='VEC3'?3:a.type==='VEC4'?4:1))}
// Sweep the carried sacks and the dressed workers against the furniture and walls.
// Leave out placeholders replaced by the live scene, decals and contact shadows.
const scene=new T.Scene(),team=staff(scene,new T.Group(),new T.Texture())
const names=['Obsluha'],v=new T.Vector3(),count=Number(process.argv[2]||84)
const data=Buffer.alloc(40*300000+8),f=new Float32Array(data.buffer),u=new Uint32Array(data.buffer)
u[0]=1
let j=2
for(const n of doc.nodes){
 if(n.extras||/^Zástupné|^Plátěný pytel |^Strom|Porost|Rybník|^Vedlejší|^Dvorek/.test(n.name))continue
 const id=names.push(n.name)-1
 for(const prim of doc.meshes[n.mesh].primitives){
  const pos=array(prim.attributes.POSITION),idx=array(prim.indices)
  for(let k=0;k<idx.length;k+=3){
   const a=idx[k]*3,b=idx[k+1]*3,c=idx[k+2]*3
   function inBox(x,X,y,Y,z,Z){
    return Math.max(pos[a],pos[b],pos[c])>x&&Math.min(pos[a],pos[b],pos[c])<X&&
     Math.max(pos[a+1],pos[b+1],pos[c+1])>y&&Math.min(pos[a+1],pos[b+1],pos[c+1])<Y&&
     Math.max(pos[a+2],pos[b+2],pos[c+2])>z&&Math.min(pos[a+2],pos[b+2],pos[c+2])<Z
   }
   if(!inBox(-5,.14,3.126,5.55,-5.65,3)&&!inBox(2.26,9.78,.008,2.38,-2.36,4.05))continue
   u[j++]=id
   for(const at of [a,b,c]){v.fromArray(pos,at).toArray(f,j);j+=3}
  }
 }
}
const start=j
let issues=0
for(let step=0;step<count;step++){
 j=start
 const time=step*28/count
 team.update(time,{y:1.55});scene.updateMatrixWorld(true)
 scene.traverseVisible(o=>{
  if(!o.isMesh||o.material.transparent||o.parent.name==='Ukazatel'||o.parent.name==='Ručka váhy')return
  const p=o.geometry.attributes.position,idx=o.geometry.index,N=idx?idx.count:p.count
  for(let i=0;i<N;i++){
   if(!(i%3))u[j++]=0
   v.fromBufferAttribute(p,idx?idx.getX(i):i).applyMatrix4(o.matrixWorld).toArray(f,j);j+=3
  }
 })
 if(j>u.length)throw Error('overflow')
 u[1]=(j-2)/10
 const result=execFileSync('./build/contact',{input:data.subarray(0,j*4),encoding:'utf8'}).trim()
 if(result)for(let row of result.split('\n')){
  const [a,b,n,...box]=row.split(' ').map(Number)
  console.log(+time.toFixed(2),names[b],n,box.map(q=>+q.toFixed(3)).join(' '));issues++
 }
}
console.log(count,'samples,',issues,'contacts')
process.exitCode=Number(!!issues)
