import fs from 'node:fs';
import {valley} from './valley.mjs'
import {motions,animateGLB} from './motion.mjs'
import {lamps} from './interiors.mjs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
const buf=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
const align=(b,c=0)=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,c)])
export function write(groups){
 let nv=0,nf=0
 for(const g of groups){nv+=g.pos.length/3;nf+=g.idx.length/3}
 const rays=Buffer.alloc(8+nv*36+nf*12);rays.writeUInt32LE(nv);rays.writeUInt32LE(nf,4)
 let k=8,j=8+nv*36,offset=0
 // Keep switchable courtyard elements out of the static AO pass.
 let baked=0
 for(const g of groups){
  for(let i=0;i<g.pos.length;i+=3)for(const d of [g.pos,g.norm,g.bias])for(let n=0;n<3;n++){rays.writeFloatLE(d[i+n],k);k+=4}
  if(!/^(Strom z obrazu|Vantroky|Řemenice a kameny)/.test(g.zone)){baked+=g.idx.length/3;for(let i of g.idx){rays.writeUInt32LE(i+offset,j);j+=4}}
  offset+=g.pos.length/3
 }
 rays.writeUInt32LE(baked,4)
 const hash=createHash('sha256').update(rays).update(fs.readFileSync('src/bake.cpp')).digest('hex')
 if(!fs.existsSync('build/cache')||fs.readFileSync('build/cache','utf8')!==hash){
  fs.writeFileSync('build/rays',rays)
  execFileSync('./build/bake',{stdio:'inherit'})
  fs.writeFileSync('build/cache',hash)
 }
 const light=fs.readFileSync('build/light')
 // Far terrain carries its own canopy shading. Keep it out of the mill's AO bake.
 for(const g of valley()){
  nv+=g.pos.length/3;nf+=g.idx.length/3;groups.push(g)
 }
 let json={asset:{version:'2.0',generator:'Závršský mlýn · historická interpretace dle malby, NPÚ 1960 a map ČÚZK',copyright:'Geodata ČÚZK, 2026 · CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/ · upraveno pro 3D',extras:{crs:'EPSG:5514',localOrigin:[-683144.685514,-1109110.833729],localX:[0.68813268,-0.72558488],localZ:[-0.72558488,-0.68813268],groundLevel:482.7}},scene:0,scenes:[{name:'Starý mlýn',nodes:[]}],nodes:[],meshes:[],materials:[],images:[],textures:[],samplers:[{wrapS:10497,wrapT:10497,magFilter:9729,minFilter:9987}],accessors:[],bufferViews:[],buffers:[]}
 let binary=[],bytes=0
 function append(data,target){
  const b=align(data);binary.push(b);const id=json.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:data.length,target})-1;bytes+=b.length;return id
 }
 function accessor(a,n,norm=false,bounds=false){
  const o={bufferView:append(buf(a),n===1?34963:34962),componentType:a instanceof Float32Array?5126:a instanceof Uint8Array?5121:a instanceof Uint16Array?5123:5125,count:a.length/n,type:n===1?'SCALAR':'VEC'+n}
  if(norm)o.normalized=true;
  if(bounds){o.min=[1e6,1e6,1e6];o.max=[-1e6,-1e6,-1e6];for(let i=0;i<a.length;i++){o.min[i%3]=Math.min(o.min[i%3],a[i]);o.max[i%3]=Math.max(o.max[i%3],a[i])}}
  return json.accessors.push(o)-1
 }
 let zones={},mats={},vi=0
 for(let g of groups){
  if(!(g.tex in mats)){
   const t=g.tex,idx=json.images.length,alpha=t==='woods'||t==='twig'||t==='crown'
   json.images.push({mimeType:alpha?'image/png':'image/jpeg',bufferView:append(fs.readFileSync((t==='obraz'||/^\d+$/.test(t)?'reference/':'build/')+(t==='gauze'?'cloth':t)+(alpha?'.png':'.jpg')))})
   json.textures.push({sampler:0,source:idx})
   mats[t]=json.materials.push({name:t,doubleSided:true,emissiveFactor:t==='lamp'?[1,.62,.22]:undefined,alphaMode:alpha?'MASK':t==='pane'||t==='gauze'?'BLEND':'OPAQUE',pbrMetallicRoughness:{baseColorFactor:t==='pane'?[1,1,1,.37]:t==='gauze'?[1,1,1,.22]:undefined,baseColorTexture:{index:idx},roughnessFactor:t==='water'?.23:t==='iron'?.72:.97,metallicFactor:t==='iron'?.22:0}})-1
  }
  if(!(g.zone in zones)){
   let mesh=json.meshes.push({name:g.zone,primitives:[]})-1;zones[g.zone]=mesh
   json.scenes[0].nodes.push(json.nodes.push({name:g.zone,mesh})-1)
  }
  let col=new Uint8Array(g.col.length/3*4)
  for(let i=0;i<g.col.length/3;i++,vi+=12){
   let occ=g.outdoor?1:light.readFloatLE(vi),sky=g.outdoor?.24:light.readFloatLE(vi+4),y=g.outdoor?0:light.readFloatLE(vi+8)
   let lum=g.tex==='pane'||g.tex==='crown'?1:Math.pow(occ,1.43)*(.52+Math.min(.63,sky*1.93)+.062*y)
   // Static pools of lamplight, also visible in the standalone GLB.
   const k=i*3, X=g.pos[k],Y=g.pos[k+1],Z=g.pos[k+2]
   let warm=0
   if(Math.abs(X)<12&&Math.abs(Z)<5.4&&Y<9)for(let [x0,y0,z0,strength,r] of lamps){
    const dx=x0-X,dy=y0-Y,dz=z0-Z,d2=dx*dx+dy*dy+dz*dz
    if(d2>=r*r||Math.abs(dy)>2.35)continue
    let facing=(dx*g.norm[k]+dy*g.norm[k+1]+dz*g.norm[k+2])/Math.sqrt(d2+.0001)
    warm+=strength*(.18+.82*Math.max(0,facing))*(1-d2/(r*r))**2/(.34+d2)
   }
   for(let c=0;c<3;c++){
    const channel=lum*[1,.965,.922][c]+warm*[1,.54,.18][c]*Math.sqrt(occ)
    col[i*4+c]=Math.min(255,Math.round(255*channel*g.col[k+c]))
   }
   col[i*4+3]=255
  }
  // Light and occlusion are sampled in world space before recentering each driven part.
  const xyz=new Float32Array(g.pos),motion=motions.get(g.zone)
  if(motion)for(let k=0;k<xyz.length;k++)xyz[k]-=motion.pivot[k%3]
  const attributes={POSITION:accessor(xyz,3,false,true),NORMAL:accessor(new Float32Array(g.norm),3),TEXCOORD_0:accessor(new Float32Array(g.uv),2),COLOR_0:accessor(col,4,true)}
  json.meshes[zones[g.zone]].primitives.push({attributes,indices:accessor(g.pos.length/3>65535?new Uint32Array(g.idx):new Uint16Array(g.idx),1),material:mats[g.tex]})
 }
 animateGLB(json,append)
 json.buffers=[{byteLength:bytes}];let meta=align(Buffer.from(JSON.stringify(json)),32)
 let head=buf(new Uint32Array([0x46546c67,2,28+meta.length+bytes,meta.length,0x4e4f534a]))
 let glb=Buffer.concat([head,meta,buf(new Uint32Array([bytes,0x004e4942])),...binary])
 fs.writeFileSync('dist/Stary-mlyn.glb',glb)
 fs.writeFileSync('build/model.gz',gzipSync(glb,{level:6}))
 console.log(nv,'vertices,',nf,'triangles,',groups.length,'draws,',glb.length,'bytes')
}
