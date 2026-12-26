// Subtract the footprint of already visible triangles on the same plane.
// Keep distinct kinematic frames separate: moving parts must never leave holes.
import {motions} from './motion.mjs'
import {writeFileSync} from 'node:fs'
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const sub=(a,b)=>a.map((v,k)=>v-b[k])
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const {abs,min,max}=Math
function subtract(poly,b,n,cut){
 let inside=poly,rest=[]
 for(let j=0;j<3;j++){
  const origin=b[j],d=cross(n,sub(b[(j+1)%3],origin))
  const a=[],c=[]
  for(let i=0;i<inside.length;i++){
   let p=inside[i],q=inside[(i+1)%inside.length],x=dot(d,sub(p,origin)),y=dot(d,sub(q,origin))
   if(abs(x)<1e-10)x=0
   if(abs(y)<1e-10)y=0
   if(x>=0)a.push(p)
   if(x<=0)c.push(p)
   if(x*y<0){
    const t=x/(x-y),v=p.map((f,k)=>f+(q[k]-f)*t)
    a.push(v);c.push(v)
   }
  }
  if(a.length<3)return [poly]
  if(c.length>=3)rest.push(c)
  inside=a
 }
 let area=0
 for(let j=1;j<inside.length-1;j++)area+=Math.hypot(...cross(sub(inside[j],inside[0]),sub(inside[j+1],inside[0])))*.5
 if(area<1e-9)return [poly]
 cut(area)
 return rest
}
export function consolidate(groups){
 let stats={},bins=new Map(),fixed=0
 for(const g of groups){
  if(/Porost|Svah|Rybník|^Strom/.test(g.zone)||g.tex==='pane')continue
  const motion=motions.has(g.zone)||/^Vantroky|^Řemenice a kameny/.test(g.zone)?g.zone:'fixed'
  let out=[],P=i=>g.pos.slice(i*3,i*3+3)
  for(let k=0;k<g.idx.length;k+=3){
   let ids=g.idx.slice(k,k+3),p=ids.map(P)
   const n=cross(sub(p[1],p[0]),sub(p[2],p[0])),l=Math.hypot(...n)
   if(l<1e-10)continue
   const normal=n.map(v=>v/l),axis=normal.map(Math.abs).indexOf(max(...normal.map(Math.abs)))
   const scale=(normal[axis]<0?-1:1)*1e5,K=motion+'/'+normal.map(v=>Math.round(v*scale))+'/'+Math.round(dot(normal,p[0])*scale)
   let plane=bins.get(K)
   if(!plane){plane=new Map();bins.set(K,plane)}
   const u=(axis+1)%3,v=(axis+2)%3
   const x0=min(...p.map(a=>a[u])),x1=max(...p.map(a=>a[u])),y0=min(...p.map(a=>a[v])),y1=max(...p.map(a=>a[v]))
   const data={n:normal,p,x0,x1,y0,y1,g}
   let pieces=null,seen=new Set()
   for(let i=Math.floor(3*x0);i<=Math.floor(3*x1);i++)for(let j=Math.floor(3*y0);j<=Math.floor(3*y1);j++){
    let h=i*1e4+j,local=plane.get(h)
    if(!local){local=[];plane.set(h,local)}
    for(let b of local){
     if(seen.has(b)||x0>b.x1-1e-7||x1<b.x0+1e-7||y0>b.y1-1e-7||y1<b.y0+1e-7)continue
     seen.add(b)
     if(p.some(a=>abs(dot(b.n,sub(a,b.p[0])))>2e-6))continue
     let polys=pieces||[p],hit=false
     let difference=polys.flatMap(a=>subtract(a,b.p,b.n,area=>{
      let key=g.zone+' / '+b.g.zone;stats[key]=(stats[key]||0)+area
      hit=true
     }))
     if(hit)pieces=difference
    }
    local.push(data)
   }
   if(!pieces){out.push(...ids);continue}
   fixed++
   function index(a){
    if(p.includes(a))return ids[p.indexOf(a)]
    let weights=p.map((b,j)=>dot(cross(sub(p[(j+1)%3],a),sub(p[(j+2)%3],a)),normal)/l)
    const ix=g.pos.length/3
    g.pos.push(...a)
    for(let [buf,count] of [[g.norm,3],[g.bias,3],[g.col,3],[g.uv,2]])for(let j=0;j<count;j++)buf.push(ids.reduce((s,id,k)=>s+buf[id*count+j]*weights[k],0))
    return ix
   }
   for(let poly of pieces){
    const seq=poly.map(index)
    for(let j=1;j<seq.length-1;j++){
     let area=Math.hypot(...cross(sub(poly[j],poly[0]),sub(poly[j+1],poly[0])))
     if(area>1e-9)out.push(seq[0],seq[j],seq[j+1])
    }
   }
  }
  g.idx=out
 }
 const result=Object.entries(stats).sort((a,b)=>b[1]-a[1])
 writeFileSync('build/overlap.json',JSON.stringify(result,null,1))
 console.log('Rebuilt',fixed,'triangles in overlapping surfaces')
}
