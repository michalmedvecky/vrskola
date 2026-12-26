import fs from 'node:fs'
import assert from 'node:assert/strict'
import {aerial,circuit,duration,flyer,clearance,ceiling} from './flight.mjs'
import {lake,site} from './ground.mjs'

const file=fs.readFileSync('dist/Stary-mlyn.glb'),size=file.readUInt32LE(12)
const gltf=JSON.parse(file.toString('utf8',20,20+size))
const floor=clearance({traverse(visit){
 for(const mesh of gltf.meshes)for(const prim of mesh.primitives){
  const a=gltf.accessors[prim.attributes.POSITION],b=gltf.bufferViews[a.bufferView]
  const p=new Float32Array(file.buffer,file.byteOffset+28+size+b.byteOffset,3*a.count)
  const position={count:a.count,getX:i=>p[3*i],getY:i=>p[3*i+1],getZ:i=>p[3*i+2]}
  visit({isMesh:true,geometry:{attributes:{position}}})
 }
}})
const flight=flyer(floor)
for(const i of aerial.keys()){
 const {pos:p}=flight.place(i)
 assert(p.y>=floor(p.x,p.z)&&p.y<ceiling)
}
// Every mapped bank vertex and corner of the buildings must be reachable.
// Approach each coordinate through the normal steering path, not by teleport.
const p=flight.place(0).pos
for(const [x,z] of [...site.main,...site.others.flat(),...site.pond]){
 flight.stop()
 for(let n=0;n<600&&Math.hypot(p.x-x,p.z-z)>.36;n++){
  const h=Math.atan2(x-p.x,p.z-z),len=Math.hypot(x-p.x,z-p.z)
  flight.step(p,.04,h,0,Math.min(1,len/7),0,true,false)
  assert(p.y>=floor(p.x,p.z))
 }
 assert(Math.hypot(p.x-x,p.z-z)<.36,'Not reachable '+[x,z])
}
let prev=null,minGap=Infinity
for(let n=0;n<=duration*60;n++){
 const {pos:p,yaw,pitch}=circuit(n/60),gap=p.y-floor(p.x,p.z)
 minGap=Math.min(gap,minGap)
 assert(Number.isFinite(yaw+pitch+gap))
 assert(gap>0,'Circuit reaches canopy at '+n/60)
 if(prev)assert(Math.abs(Math.atan2(Math.sin(prev-yaw),Math.cos(prev-yaw)))<.025)
 prev=yaw
}
for(const v of [1,-1]){
 for(let i=0;i<180;i++)flight.step(p,.05,0,0,0,v,true,false)
 assert.equal(p.y,v>0?ceiling+lake-1.62:floor(p.x,p.z))
}
console.log('All shoreline and building vertices reached. Flight ceiling, descent, circuit clearance OK.',minGap)
