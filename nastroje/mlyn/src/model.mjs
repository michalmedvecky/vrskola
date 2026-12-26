import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {Vector3, Color} from 'three';
import {register,motions} from './motion.mjs'
import {install,sawmill} from './power.mjs'
import {furnish,lamps} from './interiors.mjs'
import {toBarn,fromBarn} from './barn-site.mjs'
import {buildBarn} from './barn.mjs'
import {stairs} from './walk.mjs'
import {millToWorld,sawLocal,site,metric,original,vertical,extras,inside,distance,raw,lake,ground,path,riverY} from './ground.mjs'
import {ShapeUtils,Vector2} from 'three'
let seed=618914; const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),range=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)]
const {PI,sin,cos,min,max,abs,hypot,sqrt}=Math,T=2*PI;
const V=a=>new Vector3(...a),groups=new Map(),blocks=[];
let zone='Zdivo',tx=0,tz=0,rot=0;
function at(x,z,angle,fn){
 const o=[tx,tz,rot],p=world([x,0,z]);tx=p.x;tz=p.z;rot+=angle;fn();[tx,tz,rot]=o;
}
const world=([x,y,z])=>new Vector3(tx+x*cos(rot)+z*sin(rot),y,tz-x*sin(rot)+z*cos(rot))
function drive(name,p,axis,turns,draw,stroke=0){
 const saved=zone,base=world(p).toArray()
 const vector=world(axis).sub(world([0,0,0])).normalize().toArray()
 register(name,base,vector,turns,stroke)
 zone=name
 draw()
 zone=saved
}
const Xaxis=[1,0,0],Zaxis=[0,0,1]
function wallBlock(x,z,w,d,y=0,h=3){
 const a=world([x,y,z]);let c=abs(cos(rot)),s=abs(sin(rot));
 blocks.push([a.x,a.z,w*c+d*s,d*c+w*s,y,y+h].map(e=>+e.toFixed(3)))
}
const texScale={meadow:[2.64,2.64],water:[4,4],grass:[3,3],oak:[2.75,1.3],iron:[1.15,1.15],lime:[3.1,3.1],brick:[3.3,3.1],stone:[3.2,3],cloth:[.65,.65],plaster:[3.3,3.1],tile:[3.2,3.7],leaves:[3.6,3.6],soil:[2.8,2.8],bark:[2.8,1.2]};
const mat=(name,color=0xffffff,str=1)=>[name,new Color(color).multiplyScalar(str).toArray()];
const wood=mat('oak'),old=mat('oak',0xe8edff,.59),dark=mat('oak',0xd1d7de,.29),fresh=mat('oak',0xfff8ed,1.04),grey=mat('oak',0xb7d2ef,.78),
rust=mat('iron',0xc58b66,.71),iron=mat('iron',0xccd0d5,.61),black=mat('iron',0x746e6b,.35),chalk=mat('lime'),blue=mat('lime',0x75a8b2),brick=mat('brick'),wall=mat('plaster'),rock=mat('stone'),cloth=mat('cloth'),tile=mat('tile'),soil=mat('soil'),leaves=mat('leaves'),bark=mat('bark');
const tint=([n,c],f)=>[n,c.map(x=>x*f)];
let fine=.37;
function face(points,m,uv=null,step=fine,projectedUV=null){
 let pts=points.map(world),[a,b,c,d]=pts,ab=b.clone().sub(a),ac=c.clone().sub(a),n=ab.clone().cross(ac);
 if(n.lengthSq()<1e-14)return;
 n.normalize();
 let [tex,col]=m,key=zone+' / '+tex;
 if(!groups.has(key))groups.set(key,{zone,tex,pos:[],norm:[],bias:[],col:[],uv:[],idx:[]});
 let g=groups.get(key),base=g.pos.length/3,center=pts.reduce((a,b)=>a.add(b),new Vector3).divideScalar(pts.length);
 let w=ab.length(),h=a.distanceTo(d||c);
 if(!uv){
  let [sx,sy]=texScale[tex]||[1,1],swap=h>w&&(tex==='oak'||tex==='bark');
  let x=R(),y=R();
  // Keep the two seeded draws per face so a mapping change cannot move trees or furnishings.
  if(projectedUV)uv=projectedUV
  else if(['meadow','plaster','brick','lime','tile','leaves','stone','soil','water','grass'].includes(tex)){
   uv=pts.map(p=>[abs(n.x)>.8?p.z/sx:p.x/sx,(abs(n.y)>.90?p.z:-p.y)/sy]);
  }else uv=[[0,0],[w,0],[w,h],[0,h]].map(([u,v])=>[x+(swap?v:u)/sx,y+(swap?u:v)/sy])
 }
 function emit(p,u,v){
  g.pos.push(...p.toArray());g.norm.push(n.x,n.y,n.z);g.col.push(...col);g.uv.push(u,v);
  let b=center.clone().sub(p);b.clampLength(0,.026);g.bias.push(b.x,b.y,b.z)
 }
 if(!d){for(let j=0;j<3;j++)emit(pts[j],...uv[j]);g.idx.push(base,base+1,base+2);return}
 let X=max(1,Math.ceil(w/step)),Y=max(1,Math.ceil(h/step))
 for(let i=0;i<=Y;i++)for(let j=0;j<=X;j++){
  const u=j/X,v=i/Y;
  let p=a.clone().lerp(b,u).lerp(d.clone().lerp(c,u),v);
  emit(p,...[0,1].map(k=>(uv[0][k]*(1-u)+uv[1][k]*u)*(1-v)+(uv[3][k]*(1-u)+uv[2][k]*u)*v))
  if(i<Y&&j<X){let k=base+i*(X+1)+j;g.idx.push(k,k+1,k+X+2,k,k+X+2,k+X+1)}
 }
}
function solid(v,m,step){
 for(const [i,...rest] of [[0,1,2,3],[5,4,7,6],[1,5,6,2],[4,0,3,7],[3,2,6,7],[4,5,1,0]])face([i,...rest].map(j=>v[j]),m,null,step)
}
function box(x,y,z,w,h,d,m=wood,step){
 if(min(w,h,d)<.00001)return;
 solid([[x-w/2,y-h/2,z+d/2],[x+w/2,y-h/2,z+d/2],[x+w/2,y+h/2,z+d/2],[x-w/2,y+h/2,z+d/2],[x-w/2,y-h/2,z-d/2],[x+w/2,y-h/2,z-d/2],[x+w/2,y+h/2,z-d/2],[x-w/2,y+h/2,z-d/2]],m,step)
}
function beam(a,b,w,d,m=wood,step){
 let n=V(b).sub(V(a)).normalize(),l=n.clone().cross(abs(n.y)>.999?new Vector3(0,0,1):new Vector3(0,1,0)).normalize().multiplyScalar(w/2),k=l.clone().cross(n).normalize().multiplyScalar(d/2);
 solid([1,-1].flatMap(s=>[[a,-1],[a,1],[b,1],[b,-1]].map(([p,j])=>V(p).addScaledVector(l,j).addScaledVector(k,s).toArray())),m,step)
}
function rod(a,b,r,m=iron,N=10,end=r,caps=true){
 let n=V(b).sub(V(a)).normalize(),l=n.clone().cross(abs(n.y)>.999?new Vector3(0,0,1):new Vector3(0,1,0)).normalize(),k=n.clone().cross(l);
 // One unwrapped sleeve and two planar end faces, continuous across triangle fans.
 const [sx,sy]=texScale[m[0]]||[1,1],length=V(b).distanceTo(V(a))
 const u0=sin(7.43*a[0]+a[2]),v0=cos(3.13*a[1]+b[0]+b[2])
 const cap=(j,R)=>[u0+R*cos(T*j/N)/sx,v0+R*sin(T*j/N)/sy]
 const side=(j,u)=>[u0+u/sx,v0+j*(r+end)*PI/(sy*N)]
 const P=(p,j,r)=>V(p).addScaledVector(l,r*cos(T*j/N)).addScaledVector(k,r*sin(T*j/N)).toArray();
 for(let i=0;i<N;i++){
  const p=P(a,i,r),q=P(a,i+1,r),s=P(b,i+1,end),t=P(b,i,end)
  face([p,q,s,t],m,null,2.5,[side(i,0),side(i+1,0),side(i+1,length),side(i,length)])
  if(caps){
   face([a,q,p],m,null,fine,[[u0,v0],cap(i+1,r),cap(i,r)])
   face([b,t,s],m,null,fine,[[u0,v0],cap(i,end),cap(i+1,end)])
  }
 }
}
function panel(x,y,z,w,h,m,id,coords,reverse=false){
 const [a,b,c,d]=coords;
 face([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],mat(id,0xffffff,m),[[a,d],[c,d],[c,b],[a,b]],id==='woods'?4:.2)
}
function sides(x0,x1,y0,y1,z,d,outer,inner){
 if(x1<=x0||y1<=y0)return;
 const x=(x0+x1)/2,y=(y0+y1)/2;
 box(x,y,z,x1-x0,y1-y0,d,outer)
 if(inner&&inner!==outer)face([[x1,y0,z-d/2-.003],[x0,y0,z-d/2-.003],[x0,y1,z-d/2-.003],[x1,y1,z-d/2-.003]],inner)
}
function opening(x,w,y,h,d,type){
 const win=type!=='door'&&type!=='gate',m=type==='white'?grey:dark;
 for(let s of [-1,1]){
  const settle=zone==='Místnosti'&&!win?.018:0
  box(x+s*(w/2-.043),y+(h-settle)/2,.016,.085,h+settle,d*.48,m)
  if(win||s===1)box(x,y+h/2+s*(h/2-.042),.016,w,.084,d*.48,m)
 }
 if(!win)return
 box(x,y-.05,d*.38,w+.23,.105,d*.77,rock);
 box(x,y-.04,-d*.39,w+.18,.083,d*.74,grey)
 if(type!=='empty'){
  box(x,y+h/2,0,.048,h,.066,m);
  box(x,y+h*.63,0,w,.048,.064,m);
  if(type==='grid'){
   for(let j=1;j<5;j++)box(x+(j/5-.5)*w,y+h/2,.09,.015,h,.017,black)
   for(let j=1;j<7;j++)box(x,y+h*j/7,.09,w,.016,.017,black)
  }
  if(type==='open'){
   at(x-w/2+.07,-.04,1.18,()=>{for(const t of [0,.5])box(w*t,y+h/2,0,.049,h,.048,old);for(const t of [0,.33,.67,1])box(w/4,y+h*t,0,w/2,.052,.04,old)})
  }
 }
}
// A wall is split at reveals so every opening passes through the full thickness.
function span(left,right,y,h,holes,outer=wall,inner=chalk,d=.42){
 let cur=left;
 // End interior walls inside the 134 mm decking. Keep wall caps off its walking surface.
 const innerWall=zone==='Místnosti'
 function part(a,b,low,hi){
  const upper=innerWall&&hi===h?hi-.061:hi
  sides(a,b,y+low-(innerWall&&low===0?.016:0),y+upper,0,d,outer,inner)
  if(hi>1&&low<1.78)wallBlock((a+b)/2,0,b-a,d,y+low,hi-low)
 }
 for(const [x,w,sill=.83,hh=1.58,type='open'] of holes){
  part(cur,x-w/2,0,h);cur=x+w/2
  if(sill>0){part(x-w/2,cur,0,sill);wallBlock(x,0,w,d,y,sill)}
  if(type==='arch'){
   const A=t=>[x-w*.5*cos(t),y+hh+.51*sin(t)]
   for(let j=0;j<22;j++){
    const l=PI*j/22,r=l+PI/22,[a,b]=A(l),[c,e]=A(r)
    for(const s of [-1,1]){
     const z=s*d/2,f=[[a,b,z],[c,e,z],[c,y+h,z],[a,y+h,z]]
     face(s>0?f:f.reverse(),outer)
     let t=z+s*.009;
     const P=k=>[x-(w*.5+.29)*cos(k),y+hh+.79*sin(k),t];
     const arch=[[a,b,t],[c,e,t],P(r),P(l)]
     face(s>0?arch:arch.reverse(),tint(mat('iron',0xda8665),range(.72,1.26)))
     if(j>0){
      const offset=s*.003
      const joint=[[a,b,t+offset],[...A(l+.012),t+offset],P(l+.012),P(l)]
      for(let k=2;k<4;k++)joint[k][2]+=offset
      face(s>0?joint:joint.reverse(),tint(chalk,.59))
     }
    }
    face([[a,b,-d/2],[c,e,-d/2],[c,e,d/2],[a,b,d/2]],brick)
   }
  }else{
   part(x-w/2,cur,sill+hh,h)
   if(type!=='gap') opening(x,w,y+sill,hh,d,type)
  }
 }
 part(cur,right,0,h)
}
const F=3.32,A=6.42,B=-2.95;
function front(z,ang,fn){at(0,z,ang,fn)}
// Courtyard elevation. The lower roof returns on either side of the entrance
// are visible from the west on the archival photograph of 1960.
const ivory=mat('lime',0xfffefa),gTint=mat('plaster',0xdce9e2),verm=mat('oak',0xffac89,1.34),reveal=mat('oak',0xedad88,.8)
function casement(x,y,w,h,grid=false,arch=false,z=.12){
 let frames=grid?black:reveal
 box(x,y+h/2,z-.048,w-.06,h-.06,.025,mat('pane',0xc2dcff))
 for(let i of [-1,1]){
  box(x+i*(w*.5+.047),y+h/2,z+.129,.107,h+.16,.117,ivory)
  box(x+i*(w*.5-.035),y+h/2,z+.01,.066,h,.095,frames)
  box(x,y+h/2+i*(h/2-.038),z+.004,w,.07,.092,frames)
 }
 if(arch)for(let i=0;i<14;i++){
   const ref=t=>[x+(.5*w+.08)*cos(t*PI/14),y+h+.039+.107*sin(t*PI/14),z+.135]
   beam(ref(i),ref(i+1),.115,.11,ivory,1)
 }
 else box(x,y+h+.056,z+.13,w+.22,.116,.113,ivory)
 box(x,y-.065,z+.173,w+.29,.115,.218,ivory)
 if(grid){
  for(let i=1;i<4;i++)box(x+(i/4-.5)*w,y+.5*h,z+.03,.031,h,.051,frames)
  for(let i=1;i<5;i++)box(x,y+h*i/5,z+.03,w,.037,.053,frames)
 }else{
  box(x,y+h*.34,z+.009,.067,h*.67,.073,frames)
  box(x,y+h*.68,z+.012,w,.076,.08,frames)
  for(let i=1;i<3;i++)box(x,y+h*.68*i/3,z,.74*w+.24,.021,.029,frames)
 }
}
function doorway(x,w,h,turn){
 for(let side of [-1,1])box(x+side*(w/2+.065),h/2,.27,.15,h,.16,ivory)
 box(x,h+.063,.27,w+.39,.161,.185,ivory)
 box(x,h-.16,.135,w,.32,.034,mat('pane'))
 for(let i=0;i<=3;i++)box(x+w*(i/3-.5),h-.162,.165,.053,.324,.08,reveal)
 box(x,h-.344,.167,w,.077,.089,reveal)
 // Leave the door ajar for walking through.
 at(x+turn*(w/2-.07),.218,turn*1.49,()=>{
  const X=-turn*(w-.12)/2
  box(X,(h-.44)/2,0,w-.12,h-.44,.055,reveal)
  for(let s of [-1,1]){
   let a=X+(w-.12)*s*.24
   for(let b of [.47,1.46]){
    let H=b<1?.6:.91
    box(a,b,.032,w*.352,H,.041,old)
    for(let d of [-1,1]){
     box(a+d*w*.177,b,.061,.041,H+.036,.032,wood)
     box(a,b+d*H/2,.061,w*.355,.041,.032,wood)
    }
   }
  }
  rod([X*1.77,.95,-.127],[X*1.77,.95,.132],.033,iron)
  wallBlock(X,0,w-.13,.06,0,h-.44)
 })
}
front(4.7,0,()=>{
 span(-12,5.47,0,F,[[-10.46,1.01,.92,1.42,'gap'],[-8.23,1.04,.92,1.42,'gap'],[-4.5,1.54,0,2.58,'door'],[.38,.46,1.25,.84,'gap']])
 span(5.47,12,0,F,[[6.49,1.14,.91,1.62,'gap'],[8.51,1.16,.91,1.62,'gap'],[10.68,1.44,0,2.72,'door']],gTint)
 span(-6.4,-2.62,F,A-F,[[-4.5,1.27,.81,1.46,'gap']])
 span(5.47,12,F,A-F,[[6.49,1.14,.69,1.53,'gap'],[8.51,1.16,.69,1.53,'gap'],[10.68,1.16,.69,1.53,'gap']],gTint,blue)
 for(let x of [-10.46,-8.23])casement(x,.92,x===-8.23?1.04:1.01,1.42)
 casement(-4.5,F+.81,1.27,1.46);casement(.38,1.25,.46,.84)
 for(let x of [6.49,8.51,10.68]){
  if(x<10)casement(x,.91,x<8?1.14:1.16,1.62,true)
  casement(x,F+.69,x<8?1.14:1.16,1.53,true,true)
 }
 doorway(-4.5,1.54,2.58,-1);doorway(10.68,1.44,2.72,1)
 for(let x of [-6.4,-2.62,5.48,11.86])box(x,3.18,.236,.227,6.42,.155,ivory)
 for(let y of [F,F+.112,6.08,6.22])box(8.72,y,.27,6.58,.096,.136,ivory)
 for(let y of [6.05,6.21])box(-4.5,y,.28,4.04,.124,.181,ivory)
 box(-1.41,.302,.227,1.09,.314,.048,dark)
 for(let x of [-1.76,-1.43,-1.11])box(x,.3,.265,.028,.326,.038,black)
 for(let s of [-1,1])beam([-4.5,8.293,-1.46],[-4.5+s*2.15,6.26,.68],.149,.159,verm)
 for(let s of [-1,1]){
  const p=[[-4.5,8.35,-1.41],[-4.5+s*2.21,6.27,.7],[-4.5+s*2.21,6.27,-1.41]]
  face(s===1?p.reverse():p,tile)
 }
 const hip=(i,j)=>[-4.5+(j?1:-1)*2.21*i,8.35-2.08*i,-1.41+2.11*i]
 for(let j=0;j<12;j++){
  const t=j/12,u=(j+1)/12
  const p=[hip(t,0),hip(u,0),hip(u,1),hip(t,1)]
  const uv=[[.81-.81*t,t],[.81-.81*u,u],[.81+.81*u,u],[.81+.81*t,t]]
  face(j?p:p.slice(0,3),tint(tile,1.21),uv,.3)
 }
 box(-4.5,6.23,.7,4.47,.138,.166,verm)
 wheel(11.53,3.91,.413,.321,.079,black,24,7)
 rod([9.54,5.27,.208],[9.54,5.27,.268],.187,ivory,24)
 rod([9.54,5.27,.27],[9.54,5.27,.285],.129,rock,24)
})
for(let [x0,x1] of [[-12.31,-6.37],[-2.61,5.49]]){
 let p=[[x0,6.84,4.52],[x0,3.07,5.26],[x1,3.07,5.26],[x1,6.84,4.52]]
 face(p,tile,[[0,0],[0,1.25],[(x1-x0)/3.2,1.25],[(x1-x0)/3.2,0]],.46)
 box((x0+x1)/2,3.054,5.245,x1-x0,.154,.135,verm)
 rod([x0,3.063,5.379],[x1,3.063,5.379],.064,iron,9)
 for(let x of [x0,x1]){
  beam([x,6.81,4.52],[x,3.07,5.26],.105,.13,verm)
  face([[x,3.24,4.13],[x,3.24,5.21],[x,6.7,4.49],[x,6.74,4.13]],wall)
 }
 front(4.23,0,()=>span(x0,x1,F,A-F,[],wall,wood,.22))
 for(let x=x0+.34;x<x1;x+=.74)beam([x,6.76,4.395],[x,3.02,5.14],.087,.105,old)
 const Q=(x,y)=>[x,y,5.26-.74*(y-3.07)/3.77+.054]
 if(x0< -5){
  for(let s of [-1,1])for(let t of [-1,1])beam(Q(-9.43,4.69+s*.53),Q(-9.43+t*.423,4.69),.104,.114,verm)
 }else{
  for(let y of [5.36,5.92])beam(Q(-2.01,y),Q(-1.47,y),.06,.08,iron)
  for(let x of [-2.01,-1.47])beam(Q(x,5.36),Q(x,5.92),.06,.08,iron)
  face([Q(-2.01,5.36),Q(-1.47,5.36),Q(-1.47,5.92),Q(-2.01,5.92)],mat('pane'))
 }
}

front(-4.7,PI,()=>{
 span(-12,12,B,-B,[[-9.67,2.15,0,1.91,'arch'],[-6.93,1.08,1.02,1.11,'empty'],[1.4,.84,1.12,.87,'empty']],rock,rock,.55)
 span(-12,12,0,F,[-10,-7.2,-4.4,-1.7,1.5,4.6,9.2].map(x=>[x,1.24,.79,1.73,'grid']),wall,wall)
 span(-12,-5.47,F,A-F,[[-8.23,1.39,.86,1.57,'grid']],wall,chalk)
 span(-5.47,12,F,A-F,[[-3.25,1.22],[-.72,1.1],[4.3,1.26,.83,1.45,'grid'],[9.1,1.3]],wall,wood)
 box(0,.02,.28,24,.18,.25,rock)
 box(0,F,.22,24,.15,.18,wall)
})
for(const s of [-1,1])at(s*12,0,s*PI/2,()=>{
 span(-4.7,4.7,B,-B,s===1?[[1.25,1,.97,1.25,'empty'],[3.04,1.52,0,2.31,'door']]:[[2,.9,1,1.1,'empty']],rock,rock,.49)
 span(-4.7,4.7,0,F,s===1?[[-.5,1.23,.87,1.65,'empty'],[2.98,1.22,.81,1.7,'grid']]:[[-2.3,1.12],[1.77,1.1]],wall,wall)
 if(s===1){
  span(-4.7,0,F,A-F,[[-2.15,1.16,.78,1.42,'gap']],wall,blue)
  span(0,4.7,F,A-F,[[2.15,1.16,.78,1.42,'gap']],wall,chalk)
 }else span(-4.7,4.7,F,A-F,[[-2.59,1.18],[2.67,1.18]],wall,old)
 if(s>0)for(let x of [-2.15,2.15])casement(x,F+.78,1.16,1.42)
 for(const y of [0,F,A])box(0,y,.201,9.55,.13,.15,y===F?ivory:rock)
 for(const z of [-.14,.14]){
  let g=[[-4.89,A,z],[4.89,A,z],[0,A+3.68,z]]
  face(z>0?g:g.reverse(),wall);
 }
 wallBlock(0,0,9.44,.34,A)
 for(let x of [-.72,.72]){
  box(x,A+1.01,.151,.353,.557,.07,dark)
  rod([x,A+1.28,.135],[x,A+1.28,.186],.176,dark,18)
  for(let j=0;j<5;j++)box(x,A+.76+j*.109,.201,.35,.024,.048,old)
 }
 for(let sign of [-1,1])beam([0,10.05,.34],[sign*5.31,6.18,.34],.221,.184,verm)
 box(0,9.18,.33,2.39,.13,.11,wood);box(0,9.537,.342,.127,1.12,.122,wood)
})
// Rear opening and pale window bands visible on photo 28. Keep the centre
// clear between the jambs and set the wooden tie above head height.
front(-4.7,PI,()=>{
 for(const s of [-1,1]){
  const x=-9.67+s*1.003
  box(x,B+1.008,.166,.144,2.035,.162,grey)
  rod([x,B+1.953,.237],[x,B+1.953,.26],.021,iron,8)
 }
 box(-9.67,B+1.953,.165,1.863,.112,.12,old)
 for(const x of [-10,-7.2]){
  for(const s of [-1,1])box(x+s*.676,1.7,.219,.108,1.82,.044,ivory)
  box(x,2.581,.218,1.46,.12,.046,ivory)
 }
})
// Insulator bracket on the gable, photo 13. No conjectural overhead wires.
at(12,0,PI/2,()=>{
 for(const u of [3.11,4.12]){
  box(u,5.08,.321,.054,.072,.296,iron)
  beam([u,4.89,.209],[u,5.08,.445],.031,.034,iron)
 }
 box(3.615,5.119,.454,1.095,.055,.05,iron)
 for(let i=0;i<4;i++){
  const u=3.21+.27*i
  rod([u,5.13,.454],[u,5.31,.454],.018,iron)
  for(const y of [5.188,5.253])rod([u,y,.454],[u,y+.052,.454],.074,ivory,12,.044)
 }
})
// Interior partitions
zone='Místnosti'
at(-6.4,0,PI/2,()=>{span(-4.64,4.64,0,F,[[-.48,1.86,0,2.52,'door']],old,old,.2);span(-4.64,4.64,F,A-F,[[-.52,1.45,0,2.28,'door']],wood,wood,.18)})
at(5.47,0,PI/2,()=>{
 span(-4.67,4.67,B,-B,[[-2.968,.406,.329,.351,'gap'],[.3,1.62,0,2.28,'door']],rock,rock)
 span(-4.67,0,F,A-F,[[-1.17,1.32,0,2.29,'door']],blue,old,.2)
 span(0,4.67,F,A-F,[[2.04,1.28,0,2.28,'door']],chalk,old,.2)
})
span(5.5,11.96,F,A-F,[[8.28,1.37,0,2.26,'door']],blue,chalk,.21)
at(-3.3,0,PI/2,()=>span(-4.6,4.6,B,-B,[[1.8,1.8,0,2.24,'door']],rock,rock))
zone='Trámové stropy'
// Recess for the tailrace under the waterwheel, with no second floor underneath it.
box(0,B-.17,-1.968,24,.34,5.464,soil)
box(-2.8725,B-.17,2.732,18.255,.34,3.936,soil)
box(10.378,B-.17,2.732,3.244,.34,3.936,soil)
for(const [y,st] of [[0,null],[F,stairs[0]],[A,stairs[1]]]){
 const line=(x0,x1,z0,z1)=>{
  let N=Math.ceil((z1-z0)/.245);
  for(let i=0;i<N;i++){
   let z=z0+(i+.5)*(z1-z0)/N,w=(z1-z0)/N
   const holes=y===0?[[1.842,-4.31,.459]]:y===F?[[-.199,-4.028,.393]]:[[3.067,-2.227,.731]]
   if(y!==0)holes.push([-2.977,-.073,.404,.17])
   if(y===F)holes.push([-3.85,-1.91,.132,.153],[-.72,-2.445,.121,.137],[3.09,1.291,.122,.116],[4.424,1.291,.122,.116])
   if(y===A)holes.push([-.715,2.239,.124,.103],[-.043,2.239,.116,.093],[.863,2.239,.109,.089],[-1.921,2.239,.251,.075])
   holes.sort((a,b)=>a[0]-b[0])
   let start=x0
   const piece=end=>{if(end>start)box((start+end)/2,y-.067,z,end-start,.134,w-.003,tint(y===0?grey:old,range(.78,1.3)),.55)}
   for(let [X,Z,h,l=.129] of holes)if(X>x0&&X<x1&&Math.abs(metric(X,z)[1]-Z)<h+w*.65){
    piece(X-l);start=X+l
   }
   piece(x1)
  }
 }
 if(!st)line(-12,12,-4.7,4.7)
 else {
  let z0=st.z-st.w/2,z1=st.z+st.w/2
  line(-12,12,-4.7,z0);line(-12,12,z1,4.7);line(-12,st.a,z0,z1);line(st.b,12,z0,z1)
 }
 for(let x=-11.54;x<12;x+=1.17){
  const joist=(a,b)=>box(x,y-.265,(a+b)/2,.18,.264,b-a,tint(old,range(.68,1.18)),.67)
  if(st&&x>st.a-.1&&x<st.b+.1){joist(-4.6,st.z-st.w/2);joist(st.z+st.w/2,4.6)}
  else if(!y&&x>6.91&&x<7.962)joist(-4.6,1.82)
  else joist(-4.6,4.6)
 }
}
for(const {a,b,z,w,low,high} of stairs){
 const N=17,h=(high-low)/N,v=(b-a)/N;
 for(let j=0;j<N;j++)box(a+v*(j+.5),low+h*(j+1)-.048,z,v+.005,.096,w,wood);
 for(let s of [-1,1]){
  let f=z+s*w/2
  beam([a,low-.04,f],[b,high-.04,f],.11,.22,old)
  beam([a,low+1,f],[b,high+1,f],.083,.076,wood)
  for(let j=0;j<=4;j++){
   let x=a+(b-a)*j/4,y=low+(high-low)*j/4;
   box(x,y+.47,f,.083,1.12,.083,old)
   if(j<4)box(x,high+.43,f,.085,1.07,.085,wood)
  }
  for(const yy of [.47,.95])box((a+b)/2,high+yy,f,b-a,.08,.08,old)
  box((a+b)/2,high-.155,f,b-a,.3,.13,old)
 }
 for(const yy of [.47,.95])box(a,high+yy,z,.08,.08,w,old)
}
for(let x of [-6.4,5.47])for(let i=0;i<14;i++){
   const h=i*.217
   for(let z of [-2.827,2.35]){
    if(x===-6.4)box(x+.11,h+.108,z,z>0?.02:.017,.204,z>0?1.77:3.88,tint(old,range(.8,1.34)))
   }
 }
 for(let y of [B,0,F])for(let z of [-3.23,1.74]){
 let top=y===B?0:y===0?F:A;
 box(0,top-.515,z,23.72,.24,.23,y===B?dark:old)
 if(y===B&&z<0)beam([-3.286,-1.061,z],[-2.11,-.508,z],.118,.099,wood)
 for(let x of [-10.7,-6.42,-2.31,1.23,5.46,9.42]){
  if(x===-2.31&&y===B&&z<0)continue
  if((x===-6.42&&y!==B)||(x>5&&y===F))continue
  if(x===9.42&&y===B||x===1.23&&y===F&&z<0)continue;
  const m=pick([wood,old,grey])
  box(x,(top+y)/2-.23,z,.23,top-y-.46,.23,m)
  box(x,top-.668,z,.55,.13,.32,old)
  box(x,y+.14,z,.31,.28,.31,rock)
  if(y!==B)for(let s of [-1,1])beam([x,y+1.81,z],[x+s*.79,top-.55,z],.142,.145,m)
  wallBlock(x,z,.3,.3,y,top-y)
 }
}
zone='Krov a střecha'
for(let s of [-1,1]){
 const point=(x,z,h=0)=>[x,10.12-z*.736+h,s*z]
 for(let j=0;j<20;j++){
  const z=j*.268;
  for(let [x0,x1] of (s>0&&j>=17?[[-6.59,-2.36],[5.29,12.6]]:[[-12.6,12.6]])){
   let p=[point(x0,z),point(x0,z+.268),point(x1,z+.268),point(x1,z)]
   let roof=s>0?p:p.reverse();
   face(roof,tile,null,.68)
   let inside=roof.map(([x,y,z])=>[x,y-.095,z]).reverse()
   face(inside,tint(old,range(.56,1.24)),null,.6)
   for(let i of [1,3]){let k=(i+1)%4;face([roof[i],roof[k],inside[3-k],inside[3-i]],dark,null,1)}
  }
 }
 for(let i=0;i<=22;i++){
  const x=-12.17+i*1.107
  beam(point(x,.03,-.21),point(x,s>0&&(x< -6.4||x> -2.63&&x<5.4)?4.5:5.32,-.21),.155,.183,tint(wood,range(.57,1.06)),.58)
  if(s>0&&i%3===0)box(x,8.85,0,.135,.16,2.77,old)
 }
 for(let z of (s>0?[1.73,3.8]:[1.73,3.8,5.27]))box(0,10.12-z*.736-(z===5.27?.1:.39),s*z,25.22,.19,.175,dark)
}
box(0,9.78,0,25.22,.26,.24,old)
box(-4.5,6.24,4.7,4.06,.27,1.11,wall)
rod([-12.61,10.1,0],[12.61,10.1,0],.123,brick,9)
for(let x of [-9.1,-3.3,3.3,9.1]){
 for(let s of [-1,1]){
  box(x,7.44,s*1.73,.177,2.07,.177,old)
  beam([x,7.72,s*1.73],[x+.76,8.47,s*1.73],.12,.12,old)
  wallBlock(x,s*1.73,.18,.18,A)
 }
}
box(-5.72,8.67,-1.7,.74,4.5,.81,brick);box(-5.72,10.93,-1.7,.87,.19,.94,brick);wallBlock(-5.72,-1.7,.74,.81,A)
rod([5.62,10,0],[5.62,12.22,0],.025,black,8,.01)
rod([5.45,10.31,0],[5.79,10.31,0],.023,black)
for(let x of [5.26,12.54])beam([x,10.124,0],[x,6.192,5.36],.105,.13,verm)
box(8.91,6.15,5.36,7.36,.137,.126,verm)
box(8.59,6.29,5.36,7.35,.105,.104,iron)
// Wheels, feed funnels and the roller stands.
function funnel(x,z,y,h,w,d,a,b,m,open=false){
 const rim=(k,i)=>[x+(i===1||i===2?1:-1)*.5*(a+k*(w-a)),y+k*h,z+(i<2?1:-1)*.5*(b+k*(d-b))]
 for(let i=0;i<4;i++){
  let j=(i+1)%4
  face([rim(0,i),rim(0,j),rim(1,j),rim(1,i)],m)
  beam(rim(1,i),rim(1,j),.059,.063,open?iron:old)
  if(!open){beam(rim(.73,i),rim(.73,j),.05,.05,iron);beam(rim(0,i),rim(1,i),.033,.036,old)}
 }
 if(open)box(x,y,z,a,.036,b,black);
}
function wheel(x,y,z,r,w,m,N=24,spokes=6){
 const P=(i,t=1)=>[x+r*t*cos(i*T/N),y+r*t*sin(i*T/N),z]
 for(let i=0;i<N;i++)beam(P(i),P(i+1),w,.116*r,m,2)
 for(let i=0;i<spokes;i++)beam([x,y,z],P(i*N/spokes),w*.48,r*.092,m,1)
 rod([x,y,z-w],[x,y,z+w],r*.217,m,12)
 rod([x,y,z+w],[x,y,z+w*1.34],r*.098,black,8)
}
zone='Zásobníky'
for(let x of [-5.639,3.97]){
 let z=x>0?-2.76:-3.24
 box(x,1.1,z,.91,2.2,.77,wood);
 for(let s of [-1,1])box(x+s*.413,1.035,z+.392,.06,2.03,.095,old)
 for(let y of [.23,1.76,2.07])box(x,y,z+.401,1.01,.108,.089,old);
 funnel(x,z,1.85,1.03,1.49,1.34,.83,.68,iron)
 box(x,3.03,z,1.48,.29,1.34,old)
 wallBlock(x,z,1.21,1.14)
}
at(-4.088,1.611,-.319,()=>{
 funnel(0,0,.51,.465,1.28,.85,.82,.59,iron,true)
 for(let s of [-1,1]){
  beam([-.63,.44,s*.22],[1.317,.81,s*.392],.051,.046,old)
  beam([.44,.034,s*.244],[.31,.514,s*.213],.042,.042,iron)
 }
 wheel(-.57,.304,0,.29,.098,black,19,7)
 wallBlock(.1,0,1.6,.89)
})
zone='Zařízení a sklad'
function stack(x,y,z,N){
 for(let j=0;j<N;j++)at(x+range(-.16,.16),z+range(-.16,.16),R()*.22,()=>box(0,y+.04+j*.083,0,range(2.4,4.52),.08,.295,pick([old,grey,wood,dark])))
 wallBlock(x,z,3.8,.47,y,N*.083)
}
stack(-8.98,0,-1.95,13);stack(-9.07,0,-2.61,8);stack(-8.42,0,-3.35,6)
wheel(-9.22,.71,-1.42,.701,.099,old,28,12)
for(let i=0;i<6;i++)beam([-11.26,.005,2.23+i*.27],[-11.67,range(1.43,2.53),2.23+range(.04,.26)+i*.27],.213,.058,pick([grey,wood,old]))
wallBlock(-11.46,2.98,.49,1.76,0,2.53)
for(let z of [-2.37,2.37])stack(-7,A,z,4)
// Keep the removable wooden tub beside the mill, clear of the conveyor.
zone='Stolice a díže'
at(-1.775,1.321,0,()=>{
 for(let t of [0,.16,.32])rod([0,t,0],[0,t+.161,0],.302+.039*t,old,18,.308+.039*t,false)
 for(let t of [.06,.342])rod([0,t,0],[0,t+.027,0],.312+.039*t,black,16,.312+.039*t,false)
 for(let s of [-1,1])box(.306*s,.512,0,.048,.224,.117,wood)
 wallBlock(0,0,.65,.65,0,.64)
})
// Adapt the first hand-built mill to its surveyed map outline in local metres.
for(const g of groups.values()){
 for(let j=0;j<g.pos.length;j+=3){
  let [x,y,z]=g.pos.slice(j,j+3)

  const m=motions.get(g.zone)
  let [X,Z]=metric(x,z)
  if(m){
   // Keep round wheels round even when the building is warped to the survey.
   const [u,h,v]=m.pivot,[cx,cz]=metric(u,v)
   g.pos[j]=m.axis[0]===1?X:cx+(x-u)*.94
   g.pos[j+2]=m.axis[2]===1?Z:cz+(z-v)*.94
  }else{g.pos[j]=X;g.pos[j+2]=Z}
  g.pos[j+1]=vertical(y)
 }
 const P=i=>new Vector3().fromArray(g.pos,i*3)
 for(let j=0;j<g.idx.length;j+=3){
  const [a,b,c]=g.idx.slice(j,j+3),p=P(a),n=P(b).sub(p).cross(P(c).sub(p))
  if(n.lengthSq()<1e-14)continue
  n.normalize()
  for(let i of [a,b,c])n.toArray(g.norm,3*i)
 }
}
for(let m of motions.values()){
 const [x,y,z]=m.pivot,[a,b]=metric(x,z)
 m.pivot=[a,vertical(y),b]
}
// The new fittings are modelled in metres. Only navigation uses the inverse wall mapping.
function furnishingBlock(x,z,w,d,y,h){
 const a=world([x,y,z]),c=abs(cos(rot)),s=abs(sin(rot)),hw=(w*c+d*s)/2,hd=(d*c+w*s)/2
 const b=[-1,1].flatMap(k=>[-1,1].map(j=>original(a.x+hw*k,a.z+hd*j)))
 const [x0,z0]=[0,1].map(i=>min(...b.map(v=>v[i]))),[x1,z1]=[0,1].map(i=>max(...b.map(v=>v[i])))
 const inv=t=>t<=0?t:t/vertical(1)
 blocks.push([(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,inv(y),inv(y+h)])
}
const machineKit={drive,at,box,beam,rod,face,world,wheel,funnel,panel,block:furnishingBlock,zone:n=>{zone=n},
 mat,tint,old,wood,fresh,dark,grey,iron,black,rock,rust,lamps,range}
let power
{
 const saved=[seed,fine,zone]
 fine=.52
 furnish({drive,at,box,beam,rod,face,wheel,funnel,block:furnishingBlock,zone:n=>{zone=n},
  mat,tint,old,wood,fresh,dark,grey,iron,black,cloth,rock,ivory,rust,world,
  F:vertical(F),A:vertical(A),B,range,pick})
 power=install(machineKit)
 ;[seed,fine,zone]=saved
}
const trees=[]
zone='Pilnice · plášť'
const siding=mat('oak',0xffb49a,1.05),coal=tint(black,.72)
function roofFace(a,b,c,d,w,h,m=tile){
 let pts=[a,b,c,d],uv=[[0,0],[0,h],[w,h],[w,0]]
 if(V(b).sub(V(a)).cross(V(c).sub(V(a))).y<0){pts.reverse();uv.reverse()}
 face(pts,m,uv,.74)
 face(pts.map(([x,y,z])=>[x,y-.087,z]).reverse(),old,null,.81)
 for(let i=0;i<4;i++)beam(pts[i],pts[(i+1)%4],.133,.131,verm)
}
at(21.56,5.91,.535,()=>{
 for(let s of [-1,1]){
  const m=3.48*s
  roofFace([0,5.88,7.44],[m,3.35,7.44],[m,3.35,-7.44],[0,5.88,-7.44],4.4,1.37)
  for(let j=0;j<=7;j++){
    const v=-7+2*j
    beam([0,5.68,v],[m,3.15,v],.143,.162,old)
    if(s===1)box(0,3.23,v,6.32,.194,.162,old)
    if(s<0&&v===5)continue
    box(s*3,1.77,v,.177,3.06,.166,wood)
    beam([s*3,2.4,v],[s*2.19,3.25,v],.125,.132,old)
  }
  for(let j=0;j<68;j++){
   let z=-6.895+.2059*j
   if(s<0&&abs(z-4.92)<1)continue
   let mat=tint(siding,range(.64,1.12))
   if(abs(z-1.6)<.65||abs(z+3.1)<.64){
    box(s*3.121,.997,z,.075,1.32,.202,mat)
    box(s*3.121,2.976,z,.075,.756,.202,mat)
   }else box(s*3.121,1.85,z,.075,3.01,.202,mat)
  }
  for(let z of [1.6,-3.1])at(s*3.129,z,s*PI/2,()=>{
   for(let j of [-1,0,1])box(j*.608,2.13,0,.066,1.02,.148,dark)
   for(let j of [1.65,2.12,2.59])box(0,j,0,1.33,.069,.151,wood)
  })
  for(let h of [.46,3.21])box(s*3.0,h,0,.15,.156,14,old)
  for(let j=-15;j<=15;j++){
   let u=j*.202,top=5.81-.729*abs(u),base=.353
   if(abs(j)<=2){
    box(u,1.256,s*7,.197,1.8,.089,siding)
    base=3.34
   }
   box(u,(top+base)/2,s*7,.196,top-base,.094,tint(siding,range(.68,1.17)))
  }
  box(0,3.34,s*7.046,6.52,.146,.119,verm)
  for(let d of [-1,1]){
   box(d*.53,2.74,s*7.057,.097,1.21,.114,wood)
   box(0,2.74+d*.59,s*7.054,1.21,.091,.119,wood)
  }
 }
 for(let z of [3.89,5.96])box(-3.1,1.81,z,.18,2.92,.17,old)
 box(-3.12,2.88,4.92,.195,.16,2.36,wood)
 box(-3.1,3.157,4.92,.066,.45,2.21,siding)
 for(let j=0;j<10;j++)box(-3.219,1.57,1.72+j*.21,.074,2.39,.206,tint(siding,range(.69,1.02)))
 for(let y of [.51,2.71,2.98])box(-3.265,y,2.745,.091,.112,2.21,dark)
 zone='Pilnice · podkolí'
 for(let j=0;j<64;j++){
  const z=(j-31.5)*.21875
  if(z<.055&&z> -3.32){
   box(-1.81,.293,z,2.56,.145,.215,tint(wood,range(.66,1.08)))
   box(2.45,.293,z,1.27,.145,.215,tint(wood,range(.67,1.15)))
  }else box(0,.293,z,6.21,.145,.215,tint(wood,range(.66,1.08)))
 }
 for(let j of [-6.83,-5,-3.42,-.33,2,4,6.8]){
  if(j===-.33){
   box(-.941,.086,j,4.33,.25,.19,old)
   box(2.371,.086,j,1.48,.25,.19,old)
  }else if(j===-3.42||j===-5)box(-.828,.086,j,4.58,.25,.19,old)
  else box(0,.086,j,6.23,.25,.19,old)
 }
 for(let x of [-2.95,-.577,1.81,3.01])box(x,-.135,0,.22,.21,14.01,old)
 box(-.812,-3.28,-3.87,4.676,.22,6.47,rock)
 box(1.84,-3.28,-1.315,1.31,.22,1.414,rock)
 box(2.121,-3.28,-6.76,1.35,.22,.71,rock)
 box(-.993,-1.61,-.58,4.263,3.28,.43,rock)
 box(2.548,-1.61,-.58,1.154,3.28,.43,rock)
 box(1.555,-2.143,-.58,.836,2.213,.43,rock)
 box(2.987,-2.61,-3.8,.40,5.32,6.39,rock)
 box(-3,-1.94,-1.83,.32,4.12,3,rock)
 box(0,-2.656,1.42,6.24,5.112,2.52,rock)
 box(2.182,-3.678,-6.843,1.956,1.016,.364,rock)
 for(let x of [-1.23,1.82,-2.97,2.86]){
  for(let v of [-2.01,-6.8]){
   if(x===-1.23&&v< -4||x===1.82&&v>-4)continue
   box(x,-1.633,v,.236,3.17,.23,old)
   box(x,-3.09,v,.34,.22,.347,rock)
   beam([x,-1.16,v],[x,-.21,v+.86],.13,.14,wood)
  }
 }
 sawmill(machineKit,power)
})
zone='Dvorek · přístřešek a vrata'
const shedEdge=groups.size
for(let s of [-1,1]){
 const w=s<0?13.5:18.43
 box(w,-.606,5.7,.095,5.115,3.39,siding)
}
box(15.96,-1.27,5.69,5,4.35,3.21,rock)
for(let j=0;j<28;j++){
 let x=13.534+j*.179
 box(x,.59,7.36,.174,1.18,.096,tint(siding,range(.6,1.04)))
 box(x,2.016,7.36,.173,.352,.096,tint(siding,range(.72,1.07)))
}
for(let j=0;j<=2;j++)box(13.45+2.5*j,1.1,7.39,.154,2.23,.156,old)
for(let x of [14.709,17.19]){
 box(x,1.52,7.316,2.39,.782,.071,mat('pane'))
 for(let i=-2;i<3;i++)box(x+i*.46,1.5,7.391,.044,.74,.072,dark)
 for(let y of [1.16,1.514,1.86])box(x,y,7.433,2.44,.064,.071,old)
}
for(let s of [-1,1]){
 roofFace([13.21,3.228,5.64],[13.21,2.181,5.64+2.16*s],[18.79,2.181,5.64+2.16*s],[18.79,3.228,5.64],1.7,.75)
 face([[s<0?13.45:18.46,2.01,3.98],[s<0?13.45:18.46,3.23,5.64],[s<0?13.45:18.46,2.01,7.39]],siding)
}
for(let g of [...groups.values()].slice(shedEdge)){
 for(let i=0;i<g.pos.length;i+=3)g.pos[i]=12.57+(g.pos[i]-13.43)*.696
}
for(let x of [-12.29,-15.99,-20.3]){
 box(x,1.01,5.86,.47,3.39,.48,brick)
 box(x,2.731,5.86,.55,.151,.57,rock)
}
box(-18.13,.718,5.86,3.93,2.72,.38,rock)
for(let j=0;j<20;j++)box(-15.68+j*.163,1.21,5.86,.157,2.41,.131,tint(old,range(.58,1.11)))
for(let x of [-14.951,-13.328])for(let y of [.5,1.985])box(x,y,5.944,1.614,.101,.063,dark)
zone='Podezdívka a schody'
box(0,-.585,5.81,24.24,1.173,.28,rock,.38)
for(let j=0;j<3;j++)box(10.646,-.114-j*.141,6.195+j*.378,1.82,.198,.392,rock)
zone='Vantroky · interpretace obrazu'
const trough=t=>[7.35-.77*t,.15+.164*t,5.85+8.76*t]
at(7.35,5.98,0,()=>{
 // Masonry arch at the mouth, within the plinth.
 const pt=(i,d,z)=>[(1.026+d)*cos(PI*i/24),-.324+(.892+d)*sin(PI*i/24),z]
 for(let j=0;j<24;j++){
  face([[0,-.324,.023],pt(j,0,.024),pt(j+1,0,.024)],coal)
  face([pt(j,0,.052),pt(j,.157,.052),pt(j+1,.157,.052),pt(j+1,0,.052)],tint(brick,range(.64,1.2)))
  beam(pt(j,.168,.034),pt(j+1,.168,.034),.084,.061,ivory)
 }
})
for(let j=0;j<5;j++){
 const a=trough(j/5),b=trough((j+1)/5)
 for(let s of [-1,1]){
  const offset=p=>[p[0]+s*.461,p[1]-.114,p[2]]
  beam(offset(a),offset(b),.074,.527,tint(old,range(.69,1.14)))
  let [x,y,z]=offset(b)
  box(x+s*.092,y-.28,z,.126,.953,.136,wood)
  box(x+s*.095,y+.091,z,.136,.045,.147,iron)
 }
 beam(a,b,.871,.033,mat('sluice'));beam([a[0],a[1]-.34,a[2]],[b[0],b[1]-.34,b[2]],.94,.064,dark)
}
// Inlet through the dam. The upstream run is buried.
at(6.578,14.61,-.0875,()=>{
 for(let s of [-1,1]){
  box(s*.662,.272,0,.303,1.05,1.077,rock)
  box(s*.626,.913,-.354,.138,1.824,.149,old)
  box(s*.682,.821,.016,.401,.126,1.21,rock)
 }
 box(0,.202,.232,1.188,.574,.126,dark)
 box(0,.653,.197,1.288,.336,.284,rock)
 box(0,1.653,-.351,1.579,.168,.218,wood)
 for(let i=-3;i<=3;i++)box(.125*i,.295,.144,.031,.424,.06,iron)
 zone='Vantroky · hradítko'
 box(0,.756,-.376,1.108,.637,.093,wood)
 for(let s of [-1,1])box(s*.403,.758,-.44,.053,.619,.034,iron)
 rod([0,1.058,-.355],[0,2.073,-.355],.032,black)
 zone='Vantroky · interpretace obrazu'
 box(0,1.498,-.371,.265,.279,.184,iron)
 rod([0,1.498,-.456],[0,1.498,-.511],.041,black,16)
 zone='Vantroky · ruční kolo'
 wheel(0,1.498,-.548,.236,.065,rust,23,6)
 rod([.23,1.498,-.552],[.23,1.498,-.719],.021,wood,12)
})
zone='Řemenice a kameny na dvoře'
for(let [x,z,r,a] of [[-3.63,12.77,.416,-.39],[-2.91,12.77,.492,.28],[-1.98,13.69,.706,.11],[-.81,12.71,.343,.76]]){
 let h=ground(x,z)+r
 at(x,z,a,()=>{
   wheel(0,h,0,r,.164,mat('iron',0xff774a,1.46),32,6)
   rod([0,h,-.33],[0,h,.32],.067,iron)
 })
}
for(let [x,z] of [[-.48,12.21],[-3.38,13.54]]){
 const y=ground(x,z)+.346
 rod([x,y,z-.213],[x,y,z+.217],.36,rock,26)
 rod([x,y,z+.218],[x,y,z+.264],.16,iron,14)
 rod([x,y,z+.259],[x,y,z+.43],.052,old,10)
}

zone='Zadní přístavek'
let [u,v,w,q]=extras[0]
const P3=(p,h)=>[p[0],h,p[1]]
const lerp=(p,q,t)=>p.map((x,i)=>x+t*(q[i]-x))
function facadeEdge(p,q,base,top,m,mode,insidePoint){
 const a=P3(p,base),b=P3(q,base),c=P3(q,top),d=P3(p,top)
 let n=V(b).sub(V(a)).cross(V(d).sub(V(a))).normalize()
 if(insidePoint&&n.dot(V(P3(insidePoint,base)).sub(V(a)))>0)n.negate()
 face(n.dot(V(b).sub(V(a)).cross(V(d).sub(V(a))))>0?[a,b,c,d]:[b,a,d,c],m,null,.62)
 if(!mode)return
 const l=hypot(q[0]-p[0],q[1]-p[1]),s=Math.atan2(p[1]-q[1],q[0]-p[0])
 const side=n.x*sin(s)+n.z*cos(s)>0?1:-1
 at((p[0]+q[0])/2,(p[1]+q[1])/2,s+(side<0?PI:0),()=>{
  box(0,top-.12,.04,l,.19,.09,old)
  for(let dx of [-1,1])box(dx*(l/2-.078),(base+top)/2,.041,.14,top-base,.11,old)
  if(mode==='boards'){
   for(let j=0;j<l/.248-1;j++){
    const dx=(j+.5)*.248-l/2
    box(dx,top-1.6,.062,.229,3.22,.066,tint(pick([grey,old]),range(.47,.86)),1.6)
   }
   for(let h of [top-.51,top-2.27])box(0,h,.112,l,.098,.072,dark,1.3)
   // Courtyard wing, photos 26–27. Stone socles, brickwork and a timber leaf.
   if(l>11&&top===4.59){
    for(const s of [-1,1]){
     const x=s*(l/2-.3)
     box(x,.004,.094,.657,3.54,.47,rock)
     box(x,3.108,.099,.568,2.668,.393,brick)
     box(x,4.462,.1,.646,.077,.457,rock)
    }
    const x=l/2-1.42
    for(let i=0;i<8;i++)box(x+(i-3.5)*.177,2.22,.155,.171,2.86,.088,tint(grey,.68+.13*Math.cos(i*13.9)))
    for(const h of [1.01,2.24,3.44]){
     box(x+.05,h,.214,1.337,.047,.034,iron)
     rod([x+.71,h-.09,.21],[x+.71,h+.09,.21],.036,iron,8)
    }
   }
  }
  if(mode==='gate'){
   const bot=top-3.23
   box(0,bot+1.53,.022,3.31,3.06,.062,dark)
   for(let i=0;i<16;i++)box((i-7.5)*.195,bot+1.52,.089,.188,2.96,.07,tint(old,range(.56,1.01)))
   for(let j of [-1,1]){
    for(let h of [.26,2.79])box(j*.786,bot+h,.134,1.56,.112,.054,old)
    beam([j*.062,bot+.26,.161],[j*1.52,bot+2.81,.161],.063,.11,old)
   }
  }
  if(mode==='windows'||mode==='gate'){
   const count=mode==='gate'?2:Math.max(1,Math.floor(l/2.95))
   for(let i=0;i<count;i++){
    const x=mode==='gate'?(i-.5)*l*.69:(i+.5)*l/count-l/2
    if(mode==='gate'&&l<7.7)continue
    box(x,top-1.25,.04,1.13,1.32,.06,black)
    for(let sign of [-1,0,1]){
     box(x+sign*.55,top-1.25,.114,.06,1.39,.097,grey)
     box(x,top-1.25+sign*.65,.118,1.15,.064,.11,grey)
    }
    box(x,top-1.97,.13,1.35,.098,.24,rock)
   }
  }
 })
}
for(let [a,b] of [[u,v],[v,w],[w,q]]){
 facadeEdge(a,b,-2.62,3.65,wall,a===v?'windows':'boards',[1,-7.4])
 const f=x=>3.65+max(0,(x[1]+9.8)*.385)
 if(a!==v)face([P3(a,3.65),P3(b,3.65),P3(a===u?a:b,5.25)],old)
}
let roof=[[u[0]-.27,5.26,u[1]+.34],[v[0]-.27,3.7,v[1]-.29],[w[0]+.28,3.7,w[1]-.29],[q[0]+.28,5.26,q[1]+.34]]
face(roof.slice().reverse(),tint(tile,.66))
for(let i=0;i<4;i++)beam(roof[i],roof[(i+1)%4],.13,.14,dark)
for(let t of [.18,.51,.83])beam(lerp(roof[0],roof[3],t),lerp(roof[1],roof[2],t),.082,.071,old)
zone='Vedlejší stavby'
function gable(p,h,r,m){
 let [a,b,c,d]=p
 let ab=lerp(a,d,.5),cd=lerp(b,c,.5)
 let ends=[P3(ab,h+r),P3(cd,h+r)]
 for(let [i,j] of [[a,b],[d,c]]){
  const e=P3(i,h),f=P3(j,h)
  const slab=[e,...ends,f]
  if(V(ends[0]).sub(V(e)).cross(V(f).sub(V(e))).y<0)slab.reverse()
  face(slab,m,null,.81);beam(e,f,.193,.18,dark,1.32)
  for(const [t,k] of [[e,0],[f,1]])beam(t,ends[k],.118,.144,old,.98)
 }
 beam(...ends,.173,.123,dark)
 face([P3(a,h),P3(d,h),ends[0]],old);face([P3(c,h),P3(b,h),ends[1]],old)
}
for(const [i,p] of site.others.entries()){
 if(i===0){
   const saved=[seed,fine,zone]
   fine=1.1;seed=1926
   buildBarn({...machineKit,brick})
   ;[seed,fine,zone]=saved
   continue
 }
 const h=i===1?4.59:3.47,center=[0,1].map(k=>p.reduce((v,t)=>v+t[k],0)/p.length)
 for(let j=0;j<p.length;j++){
  const modes=[[],['boards','', 'windows','windows','boards','','','windows','gate','boards'],['','boards','windows','']][i]
  if(i===2&&j===2)continue
  facadeEdge(p[j],p[(j+1)%p.length],-2.4,h,i===2?old:tint(wall,.75),modes[j],center)
 }
 const pts=p.map(([x,z])=>new Vector2(x,z))
 for(let tri of ShapeUtils.triangulateShape(pts,[]))face(tri.map(j=>P3(p[j],h-.016)),dark)
 if(i===1){
  gable([p[4],p[5],p[8],p[9]],h,1.91,tint(iron,1.29))
  gable([p[0],p[1],p[3],p[4]],h,1.24,tint(iron,.87))
 }else{
  // Open bay of the small store. The loft, battens and yellow wooden case
  // follow photo 41. The precise bay where they stood is uncertain.
  gable(p,h,1.18,tint(tile,.92))
  const [a,b,c,d]=p
  const [x,z]=lerp(c,d,.5)
  at(x,z,Math.atan2(d[1]-c[1],c[0]-d[0]),()=>{
   box(0,-.12,-1.92,4.24,.34,3.8,soil)
   box(0,.137,-.09,4.31,.29,.26,rock)
   for(const u of [-2.025,-.67,1.99]){
    box(u,1.805,-.1,.177,3.368,.192,old)
    const s=u<0?1:-1
    beam([u,2.603,-.1],[u+s*.74,3.337,-.1],.113,.119,wood)
   }
   box(0,3.33,-.105,4.39,.18,.198,old)
   for(let j=0;j<4;j++)box(-1.35,2.13,-.32-j*1.04,1.38,.14,.164,wood)
   for(let j=0;j<8;j++)box(-1.975+.171*j,2.242,-1.98,.16,.083,3.77,grey)
   for(let j=0;j<6;j++)box(-1.31,2.36+.087*j,-1.6,.88+j*.045,.075,2.62-.13*j,wood)
   for(let j=0;j<5;j++)box(.62,.251,-.86-j*.285,2.39,.13,.243,old)
   const mustard=mat('oak',0xffda49,1.68)
   box(.58,.803,-1.38,1.39,.99,.886,mustard)
   for(let j=0;j<3;j++){
    box(.58,.527+j*.311,-.923,1.29,.253,.044,grey)
    box(.58,.527+j*.311,-.885,.164,.042,.044,iron)
   }
   for(let j=0;j<10;j++)for(let s of [-1,1]){
    const v=-j*.383
    beam([0,4.537,v],[s*2.08,3.34,v],.071,.079,wood)
   }
  })
 }
}
// Old timber at the edge of the service yard.
seed=232
for(let j=0;j<9;j++){
 let a=-12.3+R(),b=-6.66+j*.14,h=ground(a,b)
 beam([a-1.42,h+.19,b],[a+1.31,h+.07,b+.31],.13,.124,pick([old,grey,dark]),1)
}
zone='Svah a hráz'
fine=50
const grass=mat('grass'),water=mat('water')
const grid=(bounds)=>{
 let a=[...bounds]
 for(let j=-64;j<=64;j+=1)if(bounds.every(v=>abs(j-v)>.26))a.push(j)
 return a.sort((a,b)=>a-b)
}
const X=grid([-12.03,12.03]),Z=grid([-4.72,4.72])
// Return to an orthogonal boundary to join the larger valley mesh.
const land=Z.map(z=>X.map(x=>{
 const t=min(1,max(0,(57-max(abs(x),abs(z)))/20))
 const [mx,mz]=metric(x,z),a=x+(mx-x)*t,b=z+(mz-z)*t
 const [u,v]=sawLocal(a,b)
 const bed=u>.41&&u<3.96&&v<.09&&v>-6.918?-4.69:ground(a,b)-.019
 return [a,bed,b]
}))
function material(x,z){
 if(x<-25+z*.149&&z>-38||x<-34&&z< -37)return tint(grass,1.15)
 if(z>14&&distance(x,z,path,false)<1.86)return soil
 if(z>7&&z<48&&x>0&&distance(x,z,site.pond)<3)return grass
 if(x>-14&&x<14&&z>5&&z<14)return tint(leaves,1.14)
 return raw(x,z,site.canopy)<2.7&&abs(z)>17?grass:leaves
}
for(let j=1;j<Z.length;j++)for(let i=1;i<X.length;i++){
 if(X[i]<=12.03&&X[i-1]>=-12.03&&Z[j]<=4.72&&Z[j-1]>=-4.72)continue
 let p=land[j][i-1],q=land[j][i],a=land[j-1][i],b=land[j-1][i-1]
 let x=(p[0]+a[0])*.5,z=(p[2]+a[2])*.5
 if(inside(x,z,site.pond)&&distance(x,z,site.pond)>1.3)continue
 let turf=true
 let texture=turf?'meadow':'leaves'
 const base=groups.get(zone+' / '+texture)?.col.length||0;
 face([p,q,a,b],mat(texture))
 let col=groups.get(zone+' / '+texture).col
 for(const [k,f] of [p,q,b,a].entries()){
   const [u,,v]=f
   let green=Math.min(1,Math.max(0,(6-raw(u,v,site.canopy))/5,(v+5)/10))
   let dirt=Math.min(1,Math.max(0,1.6-distance(u,v,[[10.7,5.8],[11.3,11],[9,17],[2,22],...path.slice(1)],false),1.69-distance(u,v,[[-4.51,5.8],[-4.34,8],[.66,11],[2,16],[2,22]],false),1.38-distance(u,v,[[11,11],[16,12],[21,12]],false)))
   if(v< -22&&u< -8){
    const [dx,dz]=toBarn(u,v)
    const lane=abs(dx+.51-.023*max(0,dz-4)**2)
    if(dz<31&&dz> -6)dirt=max(dirt,min(1,2.72-lane,(31-dz)/3))
   }
   if(!turf)dirt=0
   if(v>6&&u<17&&u> -17&&v<31){
    dirt=Math.max(dirt,Math.min(1,2.32-distance(u,v,[[-14,6],[-12,8.66],[-8.23,11.27],[-5.6,15.8],[-1.11,18.64],[3.3,19.5],[9.1,17.4],[14.14,16.3],[21.5,12]],false)))
   }
   let fader=.89+.079*cos(.8*u+.3*v)+sin(.69*v-.32*u)*.069+.085*cos(u*.32)*cos(v*.13)
   for(let j=0;j<3;j++)col[base+3*k+j]=fader*((1-dirt)*((1-green)*[.46,.326,.33][j]+green*[.52,.74,.368][j])+dirt*[1.74,1.01,.92][j])
 }
}
zone='Rybník a odtok'
const shore=site.pond
for(let f of ShapeUtils.triangulateShape(shore.map(([x,z])=>new Vector2(x,z)),[])){
 let p=f.map(i=>P3(shore[i],lake));if(V(p[1]).sub(V(p[0])).cross(V(p[2]).sub(V(p[0]))).y<0)p.reverse()
 face(p,water)
}
for(let i=1;i<site.stream.length;i++){
 let a=site.stream[i-1],b=site.stream[i],N=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/.5)
 const edge=(t,s)=>{
  let [x,z]=lerp(a,b,t),l=hypot(a[0]-b[0],a[1]-b[1]),r=s*.86/l
  return [x+r*(b[1]-a[1]),riverY(x,z),z+r*(a[0]-b[0])]
 }
 for(let j=0;j<N;j++)face([edge(j/N,-1),edge((j+1)/N,-1),edge((j+1)/N,1),edge(j/N,1)],water)
}
// Timber access to the small outlet structure seen along the dam in the drone views.
// Exact width and position along the bank are estimates.
zone='Rybník · lávka a výpust'
at(48.2,6.03,-.444,()=>{
 const rails=mat('iron',0x448892,1.22)
 for(let i=0;i<32;i++)box(0,1.08,-1.23+i*.226,1.32,.095,.217,tint(grey,.83+.14*cos(i)),1)
 for(const s of [-1,1]){
  box(.54*s,.96,2.24,.115,.179,7.36,dark,1)
  for(let i=0;i<6;i++){
   const z=-1.24+i*1.41
   if(i%2===0)box(s*.529,.177,z,.136,1.6,.141,old)
   rod([s*.61,1.1,z],[s*.61,1.99,z],.024,rails,7)
  }
  for(const y of [1.56,1.987])rod([s*.61,y,-1.24],[s*.61,y,5.84],.026,rails,7)
 }
 box(0,.255,5.52,1.76,1.52,1.58,rock)
 box(0,1.061,5.71,1.91,.132,1.35,grey)
 box(0,.595,6.33,.81,.62,.094,dark)
 for(let j=-3;j<=3;j++)box(j*.105,.613,6.39,.035,.64,.036,iron)
 rod([-.615,1.989,5.81],[.615,1.989,5.81],.024,rails)
})
zone='Porost'
function tree(x,z,size,near){
 if(z<-31&&x<-12){
  let [u,v]=toBarn(x,z)
  if(abs(u)<12.5&&abs(v)<10.3){
   if(abs(u)>7.8&&abs(v)<6.31)u+=Math.sign(u)*3.94
   else if(v<0)v-=4.36
   ;[x,z]=fromBarn(u,v)
  }
 }
 let y=ground(x,z)-.35,rad=range(.133,.308),seg=near?8:5;if(x===-2.01)rad=.452
 const P=[x,y,z],D=[x+range(-.69,.69),y+size*.54,z+range(-.68,.64)];if(x===-2.01){D[0]=x+.25;D[2]=z-.47}
 const trunk=t=>P.map((p,i)=>p+t*(D[i]-p));
 rod(P,D,rad,tint(bark,range(.73,1.18)),seg,rad*.58,false)
 trees.push([x,z,rad])
 if(near){
  for(let j=0;j<4;j++)rod(trunk(.089),[x+.71*sin(j*1.57),y+.21,z+.71*cos(j*1.57)],.109,bark,5,.051,false)
 }
 function fork(p,a,len,r,depth){
  let b=[p[0]+len*cos(a)*.64,p[1]+len*range(.43,.97),p[2]+len*sin(a)*.64]
  if(depth===(near?1:0)){
   const span=(x===-2.01?size*.41:size*.354)*range(.86,1.12)
   for(let j=0;j<2;j++)at(b[0],b[2],a+j*PI/2,()=>{
    const k=span/2,h=b[1]+.28*span
    face([[-k,h-.38*span,-.5],[k,h-.38*span,-.5],[k,h+.39*span,.5],[-k,h+.39*span,.5]],mat('crown',pick([0xd4e675,0xf3ed98,0xb7d3ae,0xf6ffdb]),1.2),[[0,1],[1,1],[1,0],[0,0]],5)
   })
  }
  if(depth>0){rod(p,b,r,bark,depth>1?5:3,r*.58,false);for(let i=0;i<2;i++)fork(b,a+(i?1:-1)*range(.44,1.66),len*range(.47,.89),r*.57,depth-1)}
  else{
   let u=[p[0]-.018,p[1],p[2]-.019],v=[p[0]+.018,p[1],p[2]+.019]
   face([u,v,b],dark)
   if(R()<.054){
    const c=cos(a),s=sin(a),h=range(1.7,3.2);
    const Q=(u,v)=>[b[0]+u*h*c+v*.49*s,b[1]+v*h,b[2]+u*h*s-v*.49*c]
    face([Q(-.5,0),Q(.5,0),Q(.5,1),Q(-.5,1)],mat('twig'),[[0,1],[1,1],[1,0],[0,0]])
   }
  }
 }
 for(let j=0;j<(near?6:4);j++)fork(trunk(j===0?1:range(.57,.98)),j*2.4+R(),size*range(.16,.33),rad*range(.211,.484),near?2:1)
}
const open=(x,z)=>x> -16&&x<28&&z>0&&z<31||abs(x)<12.91&&abs(z)<6.45||extras.some(p=>inside(x,z,p)||distance(x,z,p)<.96)||inside(x,z,shore)||distance(x,z,site.stream,false)<1.34||distance(x,z,path,false)<2||x>4.4&&x<24&&z>1&&z<11||x>7&&x<16&&z> -13&&z<0
seed=138
for(let [x,z] of [[-13.47,-2.09],[-4.3,-9.6],[8.9,-12.86],[2.45,-13.82],[-16,15],[26,15],[27,11],[29,7],[-18,9]])tree(x,z,range(11,17),true)
zone='Strom z obrazu'
tree(-2.01,12.76,13.2,true)
for(let j=0;j<9;j++){
 const az=j*2.39,dist=2.28+R()*1.23,h=5.1+j*.53,b=[-2.01+.12,2.38+j*.43,12.6],m=[b[0]+dist*.6*cos(az),h-.67,b[2]+dist*.6*sin(az)],tip=[b[0]+dist*cos(az),h+.3,b[2]+dist*sin(az)]
 rod(b,m,.173,bark,7,.099,false)
 rod(m,tip,.11,bark,6,.037,false)
 for(let k=0;k<3;k++){
  const y=tip[1]+.13*k
  at(tip[0],tip[2],.873*k+j,()=>{
   face([[-2.21,y-1.42,.51],[2.21,y-1.42,.51],[2.21,y+1.67,-.51],[-2.21,y+1.67,-.51]],mat('crown',pick([0xd4e697,0xd1dcb9,0xc3e6ba])),[[0,1],[1,1],[1,0],[0,0]],5)
  })
 }
}
for(const g of groups.values())if(g.zone==='Strom z obrazu'||g.zone==='Řemenice a kameny na dvoře'){
 for(let j=0;j<g.pos.length;j+=3){g.pos[j]+=1.95;if(g.zone.includes('kameny'))g.pos[j+1]-=.021}
}
trees[trees.length-1][0]+=1.95
zone='Porost'
for(let j=0;j<660;j++){
 let x=range(-57,60),z=range(-61,56),h=raw(x,z,site.canopy)
 if((z>27&&z<39&&x>8&&x<23)||h<3.4||open(x,z)||(z>6&&z<24&&x>-8&&x<10)||trees.some(([u,v])=>hypot(u-x,v-z)<2.57))continue
 if(abs(x)<6&&z< -11&&z> -34)continue
 tree(x,z,min(21,max(6,h*1.12)),abs(x)<21&&abs(z)<24)
}
for(let i=0;i<1550;i++){
 let x=range(-26,38),z=range(-35,45)
 if(open(x,z))continue
 let y=ground(x,z)-.059
 let a=range(.04,.18)
 face([[x-a,y+.05,z],[x,y+.09,z+a],[x+a,y+.072,z],[x,y+.062,z-a*.62]],mat('lime',pick([0x886532,0xab7d3b,0x885327,0x674428])))
 if(i%4===0)for(let j=0;j<5;j++){
  const h=range(.12,.56)
  face([[x-.036,y-.041,z],[x+.036,y-.04,z],[x+h*sin(j*2.5),y+h,z+h*cos(j*2.5)]],mat('lime',pick([0x727443,0x707431,0x97934e])))
 }
}
for(let i=0;i<410;i++){
   let x=range(3,47),z=range(6,47);
   if(inside(x,z,shore)||distance(x,z,shore)>4||open(x,z))continue
   let y=ground(x,z)-.095
   for(let k=0;k<6;k++){
    const dx=range(-.34,.34),dz=range(-.28,.28)
    face([[x-.026,y,z],[x+.026,y+.02,z+.03],[x+dx,y+range(.19,.62),z+dz]],mat('lime',pick([0x77633a,0x737642,0x998956,0x9a8d59])))
   }
 }
 for(let i=40;i<54;i++){
 let a=shore[i],b=shore[i+1]
 for(let j=0;j<24;j++){
  let [x,z]=lerp(a,b,R());x+=range(-.63,.43);z+=range(-.9,.27)
  for(let k=0;k<4;k++){
   let h=range(.19,.88),r=range(-.32,.32),t=range(-.22,.22)
   face([[x-.026,lake-.14,z],[x+.025,lake-.14,z],[x+r,lake+h,z+t]],mat('lime',pick([0x737043,0x777e37,0x92844a,0xc0a256])))
  }
 }
}
import {write} from './write.mjs';
fs.writeFileSync('build/lamps.json',JSON.stringify(lamps))
fs.writeFileSync('build/blocks.json',JSON.stringify(blocks))
fs.writeFileSync('build/trees.json',JSON.stringify(trees))
// Bed the entry steps against the plinth. Frame the short attic boards by the belt slot.
zone='Podezdívka a schody'
for(let j=0;j<3;j++)box(10.646,-.69-j*.07,6.167+j*.378,1.633,.985-.142*j,.426,rock)
box(10.646,-.156,5.975,1.77,.22,.15,rock)
zone='Trámové stropy'
// Carry the short floorboards between the two outlets on a framed trimmer.
for(let z of [1.737,2.733])box(-.425,5.836,z,1.176,.154,.103,old)
for(let x of [-.548,-.204])box(x,5.836,2.235,.098,.154,.9,old)
box(2.824,5.838,-2.253,.191,.157,2.187,old)
for(let z of [-1.221,-3.32])box(3.095,5.839,z,1.033,.16,.129,old)
import {consolidate} from './surfaces.mjs'
consolidate(groups.values())
write([...groups.values()].filter(g=>g.idx.length))
