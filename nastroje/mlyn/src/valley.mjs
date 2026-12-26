import fs from 'node:fs'
import {site,inside,distance,ground,lake} from './ground.mjs'

// The 4 m terrain stitches to the original 1 m mesh at ±64 m. Beyond the
// flight envelope a 20 m sample interval keeps the horizon inexpensive.
const {sin,cos,hypot,min,max,abs,PI}=Math
const clip=t=>min(1,max(0,t))
function axis(hi){
 const a=[]
 for(let i=-712;i<=hi+520;i+=i< -192||i>=hi?20:4)a.push(i)
 return a
}
const X=axis(400),Z=axis(480),nx=X.length
const buffer=fs.readFileSync(new URL('./valley.bin',import.meta.url))
if(buffer.length!==nx*Z.length*3)throw Error('Chybné rozměry terénu')
const at=(x,hi)=>x< -192?(x+712)/20:x<=hi?26+(x+192)/4:26+(hi+192)/4+(x-hi)/20
const index=(x,z)=>min(buffer.length/3-1,max(0,z*nx+x))
function height(x,z){
 const u=at(x,400),v=at(z,480),i=Math.floor(u),j=Math.floor(v)
 const h=(dx,dz)=>buffer.readInt16LE(index(i+dx,j+dz)*3)*.01
 return (1-v+j)*((1-u+i)*h(0,0)+(u-i)*h(1,0))+(v-j)*((1-u+i)*h(0,1)+(u-i)*h(1,1))
}
const canopy=(x,z)=>buffer[3*index(Math.round(at(x,400)),Math.round(at(z,480)))+2]
const shore=site.pond.slice(0,-1)
function profile(x,z){
 if(max(abs(x),abs(z))<=64)return ground(x,z)-.019
 let h=height(x,z)-.019
 if(x> -14&&x<285&&z> -35&&z<360){
  const d=distance(x,z,shore)
  if(inside(x,z,shore))return lake-.25-min(.85,.25*d)
  if(d<9)h=lake+.14+clip((d-2)/7)*(max(h,lake+.29)-lake-.14)
 }
 return h
}

export function valley(){
 const groups=[]
 function mesh(zone,tex){
  const g={zone:'Svah · '+zone,tex,pos:[],col:[],norm:[],uv:[],idx:[],outdoor:true}
  groups.push(g)
  return g
 }
 const fields=mesh('pole a louky','meadow'),leaves=mesh('březiny a olšiny','crown')
 const trunks=mesh('kmeny','bark'),pines=mesh('smrčiny','crown')
 const road=mesh('polní cesta','soil'),reeds=mesh('rákosí','lime')
 let seed=8501
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function vertex(g,x,y,z,u,v,c,r=1,dx=0,dz=0){
  const k=g.pos.length/3,l=hypot(dx,1,dz)
  g.pos.push(x,y,z);g.norm.push(dx/l,1/l,dz/l)
  g.uv.push(u,v);g.col.push(c[0]*r,c[1]*r,c[2]*r)
  return k
 }
 const quad=(g,a,b,c,d)=>g.idx.push(a,b,d,b,c,d)
 const track=[[-10,57],[-20,65],[-40.88,79.8],[-82,104],[-103,122],[-148,156],[-201,180],[-280,211],[-338,239]]
 const grid=new Map()
 function terrain(x,z){
  const key=x+' '+z
  if(grid.has(key))return grid.get(key)
  const h=profile(x,z)
  const shift=sin(.019*x+.008*z)+sin(.028*z-.012*x)
  const parcel=Math.floor((x+.45*z+shift*5)/119)+Math.floor((z-.43*x)/186)*17
  const farm=sin(parcel*182.2)
  const meadow=farm>.53?[1,.904,.545]:farm<-.32?[.348,.811,.216]:[.514,.928,.349]
  const woods=clip((canopy(x,z)+canopy(x+3,z-3)+canopy(x-4,z)-2)/19)
  const shade=clip((canopy(x+4,z-7)+canopy(x+2,z-4))/21)
  const near=clip((max(abs(x),abs(z))-64)/48)
  const c=meadow.map((v,k)=>(v*near+[.52,.74,.368][k]*(1-near))*(1-woods*.57)*(1-shade*.35))
  const f=.905+.07*sin(x*.073-z*.129)+.048*shift+.08*(rand()-.5)
  const i=vertex(fields,x,h,z,x/5,z/5,c,f,(profile(x-2,z)-profile(x+2,z))/4,(profile(x,z-2)-profile(x,z+2))/4)
  grid.set(key,i);return i
 }
 for(let j=1;j<Z.length;j++)for(let i=1;i<nx;i++){
  const a=X[i-1],b=X[i],c=Z[j-1],d=Z[j]
  if(a>=-64&&b<=64&&c>=-64&&d<=64)continue
  const ring=[[a,c],[a,d],[b,d],[b,c]],ids=[]
  for(let k=0;k<4;k++){
   const [x,z]=ring[k],[u,v]=ring[(k+1)%4]
   ids.push(terrain(x,z))
   if(max(abs(x),abs(z),abs(u),abs(v))===64&&max(abs(x+u),abs(z+v))===128)
    for(let n=1;n<4;n++)ids.push(terrain(x+(u-x)*n/4,z+(v-z)*n/4))
  }
  if(ids.length===4)quad(fields,...ids)
  else{
   const center=terrain((a+b)*.5,(c+d)*.5)
   for(let k=0;k<ids.length;k++)fields.idx.push(center,ids[k],ids[(k+1)%ids.length])
  }
 }
 // A bedding strip buries the outer edge under the terrain triangles,
 // leaving the mapped shoreline intact even at acute turns.
 for(let i=0;i<shore.length;i++){
  const [x,z]=shore[i],[u,v]=shore[(i+1)%shore.length]
  const len=hypot(u-x,v-z),dx=(v-z)/len,dz=(x-u)/len
  const n=Math.ceil(len/1.7)
  let prev
  for(let j=0;j<=n;j++){
   const ax=x+(u-x)*j/n,az=z+(v-z)*j/n
   if(max(ax,az)<61)continue
   const pair=[[-.36,-.16],[.73,.19],[2.5,.32],[5.3,-.48]].map(([r,h],k)=>{
    const a=ax+dx*r,b=az+dz*r
    return vertex(fields,a,lake+h+.07*(rand()-.5),b,a/3,b/3,k===0?[.6,.47,.32]:[.51,.64,.27],.69+.31*rand())
   })
   if(prev)for(let k=0;k<3;k++)quad(fields,prev[k],pair[k],pair[k+1],prev[k+1])
   prev=pair
   if(rand()<.38)for(let t=0;t<22;t++){
    const a=ax+rand()*1.42-.71,b=az+rand()*1.42-.71,h=.25+rand()*.78
    const c=[.451,.352+.23*rand(),.12]
    const q=vertex(reeds,a-.034,lake-.16,b,0,1,c,.41)
    vertex(reeds,a+.034,lake-.16,b,1,1,c,.48)
    vertex(reeds,a+rand()*.51-.15,lake+h,b+rand()*.27,1,0,c)
    reeds.idx.push(q,q+1,q+2)
   }
  }
 }
 // Follow two worn wheel ruts out of the near parcel.
 for(const bias of [-.87,.87]){
  let last
  for(let j=1;j<track.length;j++){
   const [a,b]=track[j-1],[u,v]=track[j],l=hypot(u-a,v-b)
   for(let i=0;i<l;i+=1.35){
    const t=i/l,px=a+(u-a)*t,pz=b+(v-b)*t
    const cur=[-.52,.52].map(w=>{
     const x=px+(bias+w)*(v-b)/l,z=pz-(bias+w)*(u-a)/l
     return vertex(road,x,profile(x,z)+.087,z,x/3,z/3,[1,.924,.72])
    })
    if(last)quad(road,last[0],last[1],cur[1],cur[0])
    last=cur
   }
  }
 }

 // Variable trunk taper and inclined crown clusters. The upper faces keep
 // their volume from a bird's-eye view, including directly overhead.
 function tree(x,z,h,far,fir,white){
  const y=profile(x,z),az=rand()*6.28,lean=rand()*.07*h
  const w=h*(fir?.175:.21+rand()*.099)*(far?1.52:1)
  const pale=!fir&&rand()<.52, bark=pale?[.99,.984,.878]:[.42,.368,.31]
  const c=fir?[.266,.38,.43]:white?[2.1,1.52,2.35]:[[1.18,.893,.79],[.75,.812,.78],[1.34,.97,.55],[.733,.87,.94],[.898,.709,.81]][Math.floor(rand()*5)]
  const lift=.743+rand()*.318
  const cx=x+lean*cos(az),cz=z+lean*sin(az)
  {
   const b=trunks.pos.length/3
   for(let j=0;j<4;j++){
    const u=cos(az+PI*j/2),v=sin(az+PI*j/2)
    for(const k of [0,1]){
     const r=h*(k?.006:.014)
     vertex(trunks,(k?cx:x)+r*u,y+(k?.74*h:far?-3:-1.5),(k?cz:z)+r*v,j/3,k*5,bark,pale?1.3:.9,u*3,v*3)
    }
   }
   for(let j=0;j<4;j++)quad(trunks,b+2*j,b+2*j+1,b+(2*j+3)%8,b+(2*j+2)%8)
  }
  const g=fir?pines:leaves
  function tuft(x,y,z,angle,r,h,tilt,cap){
   const cs=cos(angle),sn=sin(angle)
   const base=g.pos.length/3
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    const t=b*tilt
    vertex(g,x+r*(cs*a-sn*t),y+b*h,z+r*(sn*a+cs*t),(a+1)*.5,(1-b)*.5,c,lift*(b<0?.69:1.04),-sn*cap,cs*cap)
   }
   quad(g,base,base+1,base+2,base+3)
  }
  const n=far?2:3
  if(!far&&!fir){
   // Forked birch limbs and a lighter spring crown beyond the dense core.
   for(let j=0;j<4;j++){
    const a=az+j*1.57,dx=cos(a),dz=sin(a),level=.39+.044*j
    const base=trunks.pos.length/3
    for(const k of [-1,1])vertex(trunks,x+lean*level*cos(az)+.076*k*dz,y+h*level,z+lean*level*sin(az)-.076*k*dx,.5+k*.25,0,bark)
    vertex(trunks,cx+w*dx*.92,y+h*(level+.29),cz+w*dz*.92,.5,2,bark)
    trunks.idx.push(base,base+1,base+2)
    tuft(cx+w*.6*dx,y+h*(level+.33),cz+w*.6*dz,a+.84,w*.68,h*.187,.67,.23)
   }
  }
  for(let k=0;k<n;k++){
   let a=az+k*PI/n
   tuft(cx,y+h*(fir?.56:.722),cz,a,w,h*(fir?.405:.318),.34,.42)
   if(!far){
    const q=az+k*2.094
    tuft(cx+w*.43*sin(q),y+h*(fir?.434:.647+.08*rand()),cz+w*.43*cos(q),-q,w*.79,h*.235,.5,.75)
   }
  }
  tuft(cx,y+h*.838,cz,az,w*(fir?.61:1.04),h*.105,1,.17)
  if(!far)for(let k=0;k<3;k++){
   const a=az+k*2.094
   tuft(cx+.42*w*cos(a),y+h*(.881+.025*sin(a)),cz+.42*w*sin(a),a,w*(fir?.36:.75),h*.114,-.92,.17)
  }
 }
 let count=0
 function plant(x,z,distant){
  if(abs(x)<57&&abs(z)<57||inside(x,z,shore)||distance(x,z,track,false)<3.15)return
  const h=canopy(x,z),d=distance(x,z,shore)
  const edge=d<14&&d>1.3,near=abs(x)<63&&abs(z)<65
  if(d<1.3||h<3&&!edge||near&&!edge)return
  if(d<10&&z>320&&h<4)return // grassy head of the pond
  if(d<15&&z<36&&x<31||abs(x-49)<4&&z<13&&z>0)return
  const size=max(edge?7:4,min(h,24))*(.82+rand()*.28)
  const fir=h>12&&sin(.05*x+.047*z)+.64*cos(.08*z)+rand()*.62>.89
  tree(x,z,size,distant,fir,edge&&rand()<.07)
  count++
 }
 for(let z=-510;z<819;z+=6)for(let x=-520;x<675;x+=6){
  const far=x< -142||z< -158||x>345||z>427
  if(far&&(x%12!==-4&&x%12!==8||z%12!==-6&&z%12!==6))continue
  plant(x+rand()*(far?11:5.7),z+rand()*(far?11:5.7),far)
 }
 // Bushes and flowering trees break up the strip of reeds along the shore.
 for(let i=0;i<shore.length;i++){
  const [x,z]=shore[i],[u,v]=shore[(i+1)%shore.length]
  const len=hypot(u-x,v-z)
  for(let n=0;n<len;n+=1.2+rand()*2.2){
   const d=1.6+rand()*4.1,a=x+(u-x)*n/len+(v-z)*d/len,b=z+(v-z)*n/len-(u-x)*d/len
   if(a<57&&b<58||b>315||rand()<.16)continue
   tree(a,b,1.6+rand()*4.5,false,false,rand()<.1)
  }
 }
 for(let i=0;i<track.length-1;i++){
  const [x,z]=track[i],[u,v]=track[i+1],len=hypot(u-x,v-z)
  for(let n=0;n<len;n+=8+rand()*7){
   const d=(3+rand()*2)*(rand()>.52?1:-1)
   const a=x+(u-x)*n/len+(v-z)*d/len,b=z+(v-z)*n/len-(u-x)*d/len
   if(b>72)tree(a,b,6+rand()*9,false,false,rand()<.21)
  }
 }
 // Additional slender birches at the meadow end and on the approach.
 for(let i=0;i<82;i++){
  const t=rand(),x=172+t*48+rand()*12,z=342+t*43+rand()*17
  tree(x,z,8+rand()*9,false,false,false)
 }
 console.log('Valley trees',count,'triangles',groups.reduce((s,g)=>s+g.idx.length/3,0))
 return groups
}
