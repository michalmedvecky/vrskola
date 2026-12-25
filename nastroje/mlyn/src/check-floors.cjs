const glb=require('fs').readFileSync('dist/Stary-mlyn.glb'),L=glb.readUInt32LE(12),doc=JSON.parse(glb.toString('utf8',20,L+20))
function array(index){const a=doc.accessors[index],v=doc.bufferViews[a.bufferView],type=a.componentType===5126?Float32Array:a.componentType===5123?Uint16Array:Uint32Array;return new type(glb.buffer,glb.byteOffset+28+L+v.byteOffset,v.byteLength/type.BYTES_PER_ELEMENT)}
const assert=require('node:assert/strict')
assert(doc.meshes.some(mesh=>mesh.name==='Místnosti'),'Partition mesh missing')
const seen=new Set()
for(let mesh of doc.meshes)if(mesh.name==='Místnosti'){
 for(let p of mesh.primitives){
  const pos=array(p.attributes.POSITION),f=array(p.indices)
  for(let i=0;i<f.length;i+=3){
   let Y=pos[f[i]*3+1]
   if([0,3.1208,6.0348].some(a=>Math.abs(a-Y)<.00001)&&[1,2].every(j=>Math.abs(pos[f[i+j]*3+1]-Y)<.00001)){
   seen.add([mesh.name,doc.materials[p.material].name,...[0,1,2].map(n=>pos[3*f[i]+n].toFixed(2))].join(' '))
   }
  }
 }
}
assert.equal(seen.size,0,'Partition faces on floor surfaces: '+[...seen].join(', '))
console.log('Floor check passed on all three levels.')
