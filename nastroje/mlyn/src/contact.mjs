import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {Vector3,Quaternion} from 'three'
import {sawLocal} from './ground.mjs'
const glb=fs.readFileSync('dist/Stary-mlyn.glb'),L=glb.readUInt32LE(12),doc=JSON.parse(glb.toString('utf8',20,L+20))
function array(index){const a=doc.accessors[index],v=doc.bufferViews[a.bufferView],type=a.componentType===5126?Float32Array:a.componentType===5123?Uint16Array:Uint32Array;return new type(glb.buffer,glb.byteOffset+28+L+v.byteOffset,a.count*(a.type==='VEC3'?3:a.type==='VEC4'?4:1))}
const anim=doc.animations[0],names=[],parts=[]
for(let i=0;i<doc.nodes.length;i++){
 const node=doc.nodes[i],n=node.name
 if(/Porost|Rybník|^Strom|^Vedlejší|^Dvorek|^Řemenice a kameny|^Vantroky|^Zadní|^Mlynářova|Světnice/.test(n))continue
 for(let prim of doc.meshes[node.mesh].primitives){
  let name=n+(doc.materials[prim.material].name==='strap'?' (belt)':'')
  let move=node.extras||name.endsWith('(belt)')
  parts.push({node,i,name,move:!!move,pos:array(prim.attributes.POSITION),idx:array(prim.indices)})
 }
}
parts.sort((a,b)=>b.move-a.move)
for(let p of parts)if(!names.includes(p.name))names.push(p.name)
let N=parts.reduce((s,p)=>s+p.idx.length/3,0)
const data=Buffer.alloc(8+40*N),fake=new Float32Array(data.buffer,data.byteOffset,data.length/4),ints=new Uint32Array(data.buffer,data.byteOffset,data.length/4)
ints[0]=new Set(parts.filter(p=>p.move).map(p=>p.name)).size;ints[1]=N
let stats=new Map(),count=+(process.argv[2]||4)
for(let s=0;s<count;s++){
 // Sweep the full animation, with jitter to avoid aliasing integer gear ratios.
 let j=2,t=(s+.37*(1-Math.cos(s*2.39996323)))*28/count
 for(let p of parts){
  if(!p.move&&s)break
  let v=new Vector3(),q=new Quaternion(),tmp=new Quaternion(),u=new Vector3(),offset=new Vector3(...(p.node.translation||[0,0,0]))
  for(let c of anim.channels)if(c.target.node===p.i){
   let a=anim.samplers[c.sampler],out=array(a.output),steps=array(a.input).length-1,x=t*steps/28,k=Math.floor(x)
   if(c.target.path==='rotation')q.fromArray(out,k*4).slerp(tmp.fromArray(out,k*4+4),x-k)
   else offset.fromArray(out,k*3).lerp(u.fromArray(out,k*3+3),x-k)
  }
  const id=names.indexOf(p.name)
  for(let k=0;k<p.idx.length;k++){
   if(k%3===0)ints[j++]=id
   v.fromArray(p.pos,p.idx[k]*3).applyQuaternion(q).add(offset)
   v.toArray(fake,j);j+=3
  }
 }
 const result=execFileSync('./build/contact',{input:data,encoding:'utf8'}).trim()
 for(let row of result.split('\n')){
  const [a,b,n,...box]=row.split(' ').map(Number)
  let key=names[a]+' × '+names[b]
  let prev=stats.get(key)||[0,box]
  stats.set(key,[n+prev[0],box.map((x,k)=>k%2?Math.max(x,prev[1][k]):Math.min(x,prev[1][k]))])
 }
}
for(let [n,[count,box]] of stats)console.log(n,count,box.map(v=>+v.toFixed(3)).join(' '))
