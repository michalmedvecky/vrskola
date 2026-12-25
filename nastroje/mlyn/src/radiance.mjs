import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {gzipSync} from 'node:zlib'
import {sunlight} from './sun.mjs'
const glb=fs.readFileSync('dist/Stary-mlyn.glb'),l=glb.readUInt32LE(12),g=JSON.parse(glb.toString('utf8',20,20+l))
const data=i=>{const a=g.accessors[i],b=g.bufferViews[a.bufferView],A=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array})[a.componentType];return new A(glb.buffer,glb.byteOffset+l+28+b.byteOffset,b.byteLength/A.BYTES_PER_ELEMENT)}
const buf=new Float32Array(400000*9)
let n=0
for(const node of g.nodes){
 if(node.extras||/^Strom|^Porost|^Zástupné|^Vedlejší|^Svah|^Rybník|^Pilnice|^Voda/.test(node.name))continue
 for(const p of g.meshes[node.mesh].primitives){
  if(['pane','lamp','gauze','tail','sluice','strap'].includes(g.materials[p.material].name))continue
  const indices=data(p.indices),pos=data(p.attributes.POSITION)
  for(const i of indices)for(let k=0;k<3;k++)buf[n++]=pos[3*i+k]
 }
}
if(n>buf.length)throw Error('surface buffer capacity exceeded')
const lamps=JSON.parse(fs.readFileSync('build/lamps.json'))
const header=Buffer.from([n/9,lamps.length,...lamps.flat(),...sunlight.slice(0,2).flat()].join(' ')+'\n')
console.log('Baking volumetric light from',n/9,'triangles and',lamps.length,'lamps')
const raw=execFileSync('./build/radiance',{input:Buffer.concat([header,Buffer.from(buf.buffer,0,n*4)]),maxBuffer:24e6})
if(raw.length!==260*150*130*4)throw Error('transfer volume size')
const gz=gzipSync(raw,{level:7})
fs.writeFileSync('build/radiance.gz',gz)
console.log('Compressed bytes',gz.length)
