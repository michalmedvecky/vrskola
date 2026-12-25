// Broad-phase test for disconnected equipment and fittings in the exported scene.
// Overlapping triangle bounding boxes can mask a gap. Review flagged islands visually.
import fs from 'node:fs'
const model=fs.readFileSync('dist/Stary-mlyn.glb'),L=model.readUInt32LE(12),doc=JSON.parse(model.toString('utf8',20,L+20))
function array(i){
 const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],type=a.componentType===5126?Float32Array:a.componentType===5123?Uint16Array:Uint32Array
 return new type(model.buffer,model.byteOffset+28+L+v.byteOffset,v.byteLength/type.BYTES_PER_ELEMENT)
}
const boxes=[],id=[]
for(let n of doc.nodes){
 if(/Porost|Rybník|^Strom|^Vedlejší|^Dvorek|^Řemenice a kameny|^Svah/.test(n.name))continue
 for(let p of doc.meshes[n.mesh].primitives){
  let P=array(p.attributes.POSITION),f=array(p.indices),trans=n.translation||[0,0,0]
  for(let i=0;i<f.length;i+=3){
   let a=[0,0,0,0,0,0]
   for(let j=0;j<3;j++){
    const u=P[3*f[i]+j],v=P[3*f[i+1]+j],w=P[3*f[i+2]+j]
    a[j]=Math.min(u,v,w)+trans[j];a[j+3]=Math.max(u,v,w)+trans[j]
   }
   let k=id.length;id.push(k)
   boxes.push({a,k,n:n.name})
  }
 }
}
function find(i){while(i!==id[i])i=id[i]=id[id[i]];return i}
const eps=.003
boxes.sort((a,b)=>a.a[0]-b.a[0])
let active=[]
for(let {k,a} of boxes){
 let end=0
 for(let j=0;j<active.length;j++){
  const p=active[j],b=p.a
  if(b[3]+eps<a[0])continue
  active[end++]=p
  if(b[4]+eps<a[1]||a[4]+eps<b[1]||b[5]+eps<a[2]||a[5]+eps<b[2])continue
  const u=find(k),v=find(p.k)
  id[Math.max(u,v)]=Math.min(u,v)
 }
 active.length=end
 active.push({a,k})
}
const result=new Map()
for(let {k,a,n} of boxes){
 let h=find(k),s=result.get(h)||{a:a.slice(),names:new Set(),count:0}
 for(let i=0;i<3;i++){s.a[i]=Math.min(s.a[i],a[i]);s.a[i+3]=Math.max(s.a[i+3],a[i+3])}
 s.names.add(n);s.count++;result.set(h,s)
}
let islands=[...result.values()].sort((a,b)=>b.count-a.count)
console.log(islands.length,'islands. Largest:',islands[0].count,'triangles of',boxes.length)
for(let {a,names,count} of islands.slice(1)){
 if(names.has('Pilnice · plášť'))continue
 console.log(count,[...names].join(','),a.map(x=>+x.toFixed(3)).join(' '))
}
