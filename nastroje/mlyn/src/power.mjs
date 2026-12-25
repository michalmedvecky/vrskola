// Distances in metres, all drive axes along local +X. A positive angle
// carries the top of a drum towards +Z. One shared clock drives both plants.
import {routePlant} from './material-route.mjs'
import {period,motions} from './motion.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {wheelCentre,sawCentre,waterRotor} from './waterworks.mjs'
const {cos,sin,PI,hypot,sqrt,acos,atan2,tan,abs}=Math,T=2*PI,S=[-1,1]
const X=[1,0,0],Y=[0,1,0]
export function plant(g){
 const {drive,rod,box,beam,at,face,mat,tint,old,wood,dark,iron,black,rock,brass,rust,fresh,zone,block}=g
 const nodes=[],links=[],seats=[]
 const bronze=mat('iron',0xffcc79,1.53),steel=mat('iron',0xe8f2f7,1.2),green=mat('iron',0x719487,.98)
 function shaft(name,y,z,a,b,r,turns){
  assert(Number.isInteger(turns)&&turns!==0,name)
  const d={name,y,z,a,b,r,turns}
  nodes.push(d)
  spin(d,()=>{
   const spans=name==='Klika rámové pily'?[[a,.061],[.251,1.02],[1.21,b]]:name==='Výstředník reformy'?[[a,.281],[.412,1.994],[2.127,b]]:[[a,b]]
   for(const [i,j] of spans)rod([i,y,z],[j,y,z],r,r>.1?old:black,r>.1?16:12)
   for(let x of [a,b])rod([x-.007,y,z],[x+.007,y,z],r*1.14,iron,10)
  })
  return d
 }
 const spin=(d,fn)=>drive(d.name,[0,d.y,d.z],X,d.turns,fn)
 function bearing(d,x,base,under=false){
  const {y,z,r}=d,h=r*1.44,w=base>3?.104:Math.min(2*h+.036,.266,1.62*(x-d.a),1.62*(d.b-x))
  assert(x>=d.a&&x<=d.b)
  const f=under?-1:1,yy=y-f*(h+.05), bolt=Math.max(w*.68,r+.035)
  if(abs(yy-base)>.01){
   const dep=under?.087:base>3?.136:.31
   box(x,(base+yy)/2,z,under?.095:base>3?.104:Math.max(w+.12,.29),abs(yy-base),Math.max(dep,w*1.4),under?old:rock)
  }
  box(x,yy,z,w+.077,.091,w*2.03,old)
  box(x,y-f*(h+.011),z,w+.052,.028,w*1.82,iron)
  ring(d,x,h+.019,r+.006,w,iron,24)
  for(const s of S){
   ring(d,x+s*w*.53,r+.014,r+.002,w*.084,bronze,24)
   rod([x,y-f*h,z+s*bolt],[x,y+f*(.041+h*.35),z+s*bolt],.014,black,8)
   rod([x,y,z+s*bolt],[x,y+f*.036,z+s*bolt],.024,bronze,6)
  }
  for(let s of S)box(x,y,z+s*bolt,w*.98,.032,w*.279,iron)
  rod([x,y+h,z],[x,y+h+.052,z],.024,bronze,10)
 }
 function ring(d,x,r,inner,w,m,n=40){
  const P=(i,t,s)=>[x+w*s/2,d.y+t*cos(T*i/n),d.z+t*sin(T*i/n)]
  const sx=m[0]==='oak'?2.75:1.15,sy=m[0]==='oak'?1.3:1.15
  const side=(i,t,s)=>[x+T*i*t/(n*sx),d.y+s*w/(2*sy)]
  const rim=(i,t)=>[x+t*cos(T*i/n)/sx,d.z+t*sin(T*i/n)/sy]
  for(let i=0;i<n;i++){
   for(let t of [r,inner])face([P(i,t,-1),P(i+1,t,-1),P(i+1,t,1),P(i,t,1)],m,null,undefined,[side(i,t,-1),side(i+1,t,-1),side(i+1,t,1),side(i,t,1)])
   for(let s of S)face([P(i,r,s),P(i+1,r,s),P(i+1,inner,s),P(i,inner,s)],m,null,undefined,[rim(i,r),rim(i+1,r),rim(i+1,inner),rim(i,inner)])
  }
 }
 function web(d,x,r,w,m,n){
  const {y,z}=d,h=Math.max(d.r*1.46,r*.176)
  const axis=(dx,r,a)=>[x+dx,y+r*cos(a),z+r*sin(a)]
  rod([x-w*.62,y,z],[x+w*.62,y,z],h,m,16)
  if(r<.13||r<h*1.68)rod([x-w*.35,y,z],[x+w*.35,y,z],r,m,24)
  else for(let j=0;j<n;j++){
   let a=j*T/n
   const u=axis(0,h*.84,a),v=axis(0,r,a)
   rod(u,v,r*.073,m,7,r*.048)
   for(const s of S)rod(axis(w*.61*s,h*.72,a),axis(w*.69*s,h*.72,a),.008+r*.016,bronze,6)
  }
 }
 function seat(d,x,w,r,kind){
  assert(x-w/2>=d.a-.002&&x+w/2<=d.b+.002,d.name+' mounting '+x)
  for(let s of seats)if(s.name===d.name)assert(abs(s.x-x)>(s.w+w)/2,'overlap on '+d.name+' at '+x)
  seats.push({name:d.name,x,w,r,kind})
 }
 function drum(d,x,r,w,m){
  seat(d,x,w,r,'drum')
  spin(d,()=>{
   const rad=r-.00452-r*.00091
   if(rad>.15){
    ring(d,x,rad,rad*.86,w,m,48)
    web(d,x,rad*.92,w,m,6)
   }else{
    rod([x-w*.5,d.y,d.z],[x+w*.5,d.y,d.z],rad,m,32)
    rod([x-w*.61,d.y,d.z],[x+w*.61,d.y,d.z],rad*.64,bronze,12)
   }
  })
 }
 // Uncrossed flat belt on common tangents. Use one cumulative arc coordinate
 // for both straight runs and both wraps. Its sign follows the driving shaft.
 function belt(a,name,y,z,lo,hi,r,x,R,w,axle=.046,m=iron){
  const b=shaft(name,y,z,lo,hi,axle,Math.round(a.turns*r/R))
  const D=hypot(b.y-a.y,b.z-a.z),alpha=atan2(b.z-a.z,b.y-a.y)
  assert(D>r+R+.01&&abs(a.turns*r-b.turns*R)<1e-8,name)
  drum(a,x,r,w+.045,m);drum(b,x,R,w+.045,m)
  const k=acos((r-R)/D),ribbon=mat('strap'),speed=T*r*a.turns/period
  let l=0
  const p=(c,u,d)=>[c.y+cos(u)*d,c.z+sin(u)*d]
  const id=links.filter(l=>l.type==='belt').length*2
  function part(c,u,rr,e,v,RR,len){
   const pt=(j,q,s)=>[x+j*w/2,...(q?p(e,v,RR+s*.004):p(c,u,rr+s*.004))]
   for(let s of S){
    face([pt(-1,0,s),pt(1,0,s),pt(1,1,s),pt(-1,1,s)],ribbon,[[id,l/speed],[id+1,l/speed],[id+1,(l+len)/speed],[id,(l+len)/speed]],.75)
    face([pt(s,0,-1),pt(s,1,-1),pt(s,1,1),pt(s,0,1)],dark,null,.72)
   }
   l+=len
  }
  const span=sqrt(D*D-(r-R)**2)
  function wrap(c,u,h,t){
   let n=Math.ceil(21*h)
   for(let i=0;i<n;i++)part(c,u+i*h/n,t,c,u+(i+1)*h/n,t,h*t/n)
  }
  part(a,alpha-k,r,b,alpha-k,R,span);wrap(b,alpha-k,2*k,R)
  part(b,alpha+k,R,a,alpha+k,r,span);wrap(a,alpha+k,T-2*k,r)
  links.push({type:'belt',from:a.name,to:b.name,r,R,x,w,speed,length:l})
  return b
 }
 // Spur gears. Involute flanks from the base circle, short radial root,
 // 20 degree pressure angle, tip clearance and backlash on both flanks.
 function gear(d,x,n,mod,w,phase,m){
  const r=n*mod/2,root=r-1.25*mod,tip=r+mod,phi=PI/9,base=r*cos(phi)
  seat(d,x,w,tip,'gear')
  spin(d,()=>{
   const count=Math.max(32,n)
   ring(d,x,root,root*.84,w,m,count)
   web(d,x,root*.91,w*.94,m,n<28?6:8)
   const involute=t=>{let a=acos(Math.min(1,base/t));return tan(a)-a}
   const half=t=>(PI/2-.078)/n+involute(r)-involute(t)
   for(let i=0;i<n;i++){
    const a=phase+T*i/n
    let points=[]
    for(let s of [-1,1]){
     let flank=[]
     const bottom=Math.max(root,base)
     if(base>=root)flank.push([root*.992,a+s*half(base)])
     for(let j=0;j<=4;j++){
      const radius=bottom+(tip-bottom)*j/4
      flank.push([j===0&&root>base?root*.992:radius,a+s*half(radius)])
     }
     points.push(...(s<0?flank:flank.reverse()))
    }
    const p=(j,s)=>{let [t,u]=points[j];return [x+s*w/2,d.y+t*cos(u),d.z+t*sin(u)]}
    let material=m===wood?(i%2?wood:fresh):m
    for(let j=0;j<points.length-1;j++){
     face([p(j,-1),p(j+1,-1),p(j+1,1),p(j,1)],material)
    }
    for(let j=0;j<points.length/2-1;j++)for(let s of S){
     const u=points.length-1-j
     face([p(j,s),p(j+1,s),p(u-1,s),p(u,s)],material)
    }
   }
  })
 }
 function mesh(a,name,y,z,lo,hi,x,n,N,w,axle=.054,m=wood){
  let b=shaft(name,y,z,lo,hi,axle,-a.turns*n/N)
  let mod=2*hypot(y-a.y,z-a.z)/(n+N),phi=atan2(z-a.z,y-a.y)
  gear(a,x,n,mod,w,phi,m);gear(b,x,N,mod,w*.96,phi+PI+PI/N,iron)
  links.push({type:'mesh',from:a.name,to:b.name,n,N,x,mod,w,phase:phi})
  return b
 }
 const end=()=>writeFileSync('build/power.json',JSON.stringify({nodes,links,seats},null,1))
 return {shaft,spin,bearing,web,ring,belt,mesh,end,green,steel,bronze,links}
}

export function install(g){
 const p=plant(g),{shaft,spin,bearing,belt,mesh,green,steel,bronze,ring,web}=p
 const {drive,rod,box,beam,at,face,mat,tint,old,wood,dark,iron,black,rock,rust,fresh,zone,block,wheel,funnel,panel}=g
 zone('Lednice · zděná komora')
 const water=shaft('Vodní kolo',wheelCentre[1],wheelCentre[2],3.16,8.739,.135,-3)
 waterRotor(g,p,water)
 bearing(water,3.54,-2.95)
 zone('Transmise · ložiska a kožené řemeny')
 // Cross the cellar aisle above head height with a pair of hanger shafts.
 const arm=belt(water,'Předlohový hřídel',-.855,3.105,3.144,5.08,.432,4.489,.144,.199,.055,wood)
 const bridge=belt(arm,'Stropní převod',-.855,-3.11,3.002,4.948,.143,3.956,.143,.165)
 for(let d of [arm,bridge])for(let x of [3.331,4.803])bearing(d,x,-.105,true)
 block(4.115,3.113,2.184,1.305,-2.95,2.862)
 const low=belt(bridge,'Hlavní soukolí',-1.904,-3.11,-1.806,4.421,.209,3.625,.209,.179,.082,wood)
 const high=mesh(low,'Pastorek',-1.904,-4.31,-1.837,4.399,-1.515,80,20,.191,.056)
 for(let d of [low,high])for(let x of [-1.051,.613,3.994])bearing(d,x,-2.95)
 // Double-rimmed flywheel and keyed hub.
 spin(low,()=>{
  ring(low,2.032,.682,.568,.139,iron,56)
  ring(low,2.032,.679,.651,.152,rust,56)
  web(low,2.032,.628,.134,green,8)
 })
 block(1.426,-3.595,6.536,2.94,-2.95,2.665)
 for(let s of S)box(-1.425+s*.518,-2.569,-1.89,.083,.762,.093,old)
 box(-1.425,-2.16,-1.89,1.225,.083,.09,wood)
 block(-1.425,-1.89,1.22,.11,-2.95,.86)
 // Lift the drive through a framed floor opening between the joists.
 const line=belt(high,'Hřídel mlýnice',2.073,-4.31,-5.854,3.27,.45,1.842,.15,.187,.047,wood)
 for(let x of [-5.459,-3.418,-.736,1.269,3.105])bearing(line,x,2.986,true)
 block(1.842,-4.31,.376,1.03,0,2.34)
 function guards(x,y,z,d){
  for(let s of S){
   box(x+s*.16,y+.052,z,.045,.099,d,old)
   box(x,y+.051,z+s*(d/2-.022),.318,.086,.041,iron)
  }
 }
 guards(1.842,0,-4.31,.852)
 // Two pair mills. Rear fast roll and front slow roll, both pull into the nip.
 for(const [x,z,id,m] of [[-3.85,-1.91,'I',rust],[-.72,-2.21,'II',green]]){
  zone('Stolice '+id+' · litinový rám a násypka')
  const roll=belt(line,'Rychlý válec '+id,.843,z-.15,x-.986,x+.866,.30,x-.877,.216,.131,.039,iron)
  const slow=mesh(roll,'Pomalý válec '+id,.843,z+.15,x-.728,x+1.029,x+.761,20,50,.086,.039,iron)
  const meter=belt(slow,'Podávací rýhovaný váleček '+id,1.384,z+.102,x-.714,x+1.079,.054,x+.96,.216,.043,.023,rust)
  for(let d of [roll,slow,meter])spin(d,()=>{
   let r=d===meter?.071:.14955,N=d===meter?20:72
   rod([x-.53,d.y,d.z],[x+.53,d.y,d.z],r,d===roll?iron:steel,64)
   for(let j=0;j<N;j++){
    const a=j*T/N,h=d===meter?.093:.16
    let pt=(s,b)=>[x+.524*s,d.y+(r+.00019)*cos(a+s*h+b),d.z+(r+.00019)*sin(a+s*h+b)]
    // Small helical lands follow the roll surface rather than clipping the other roll.
    const delta=d===meter?.055:.014
    for(let i=0;i<4;i++){
     let u=-1+i/2,v=u+.5
     face([pt(u,0),pt(v,0),pt(v,delta),pt(u,delta)],d===meter?black:iron,null,1)
    }
   }
  })
  at(x,z,0,()=>{
   for(let s of S){
    // Split the cheek plate around all three journal bores.
    const rib=(l,h,a=-.3875,b=.3875)=>box(s*.599,(l+h)/2,(a+b)/2,.104,h-l,b-a,m)
    rib(.078,.765);rib(.921,1.337);rib(1.431,1.626)
    for(let [a,b] of [[-.3875,-.227],[-.073,.073],[.227,.3875]])rib(.765,.921,a,b)
    rib(1.337,1.431,-.3875,.054);rib(1.337,1.431,.15,.3875)
    ring({y:1.384,z:.102},s*.599,.076,.026,.129,iron,20)
    box(s*.601,.071,0,.187,.139,1.032,black)
    box(s*.597,1.642,0,.142,.077,.862,iron)
    for(let a of [-.42,.42])rod([s*.612,.137,a],[s*.612,.176,a],.037,bronze,6)
    for(let v of [-.15,.15]){
     const axle={y:.843,z:v}
     ring(axle,s*.62,.126,.055,.134,iron,28)
     ring(axle,s*.631,.064,.041,.15,bronze,24)
     for(let q of S)rod([s*.679,.843+q*.102,v],[s*.709,.843+q*.102,v],.014,black,6)
    }
    beam([s*.582,.24,.43],[s*.582,.684,.32],.127,.116,iron)
    rod([s*.587,1.172,.205],[s*.587,1.172,.619],.026,black)
    wheel(s*.587,1.172,.629,.131,.03,rust,22,4)
    for(let j=0;j<7;j++)rod([s*.587,1.172,.365+j*.027],[s*.587,1.172,.378+j*.027],.057,steel,10)
    // Adjustable gate, lower spatula, and flared bevels beside the feed window.
    beam([0,.619,s*.321],[0,.729,s*.25],1.037,.018,old)
    beam([0,1.223,s*.205],[0,1.013,s*.022],1.092,.022,iron)
    box(s*.543,1.396,.335,.04,.499,.127,m)
    for(let h of [.512,1.103,1.545,1.863])rod([s*.501,h,.375],[s*.501,h,.422],.019,bronze,6)
   }
   box(0,.122,0,1.135,.103,.75,m)
   box(0,1.132,-.357,1.133,1.642,.044,black)
   for(let h of [.573,1.087,1.248,1.525])box(0,h,.368,1.112,.064,.071,m)
   box(0,1.142,.338,1.05,.129,.072,iron)
   box(0,1.717,.224,1.123,.328,.295,m)
   box(0,1.617,-.115,1.109,.559,.245,old)
   if(id==='II')panel(0,1.729,.374,1.052,.286,1.11,'casting',[0,.36407,1,.63593])
   for(let s of S){
    rod([s*.257,1.715,.369],[s*.257,1.715,.44],.047,black,12)
    rod([s*.257,1.715,.437],[s*.257,1.715,.46],.025,bronze,8)
   }
   for(let h of [1.907,1.98])box(0,h,0,1.292,.063,.915,m)
   box(0,2.1,0,.74,.23,.55,wood)
   funnel(0,0,2.179,.327,1.417,1.072,.75,.55,id==='I'?wood:old)
   for(let s of S){
    box(s*.662,2.695,-.431,.065,.492,.069,old)
    for(let i=1;i<4;i++){
     const u=i/4,X=.375+u*.3335,Z=.275+u*.261
     beam([s*X,2.18+.327*u,-Z],[s*X,2.18+.327*u,Z],.009,.013,dark)
     beam([-X,2.18+.327*u,s*Z],[X,2.18+.327*u,s*Z],.009,.013,dark)
    }
   }
   const reach=-.882-z
   beam([0,.508,-.033],[0,.273,reach],1.029,.036,iron)
   for(let s of S)beam([s*.512,.54,-.033],[s*.512,.301,reach],.034,.095,rust)
   block(.035,.217,2.118,1.803,0,2.92)
   block(-.843,-1.123,.201,1.707,0,2.153)
  })
 }


 zone('Reforma · sání a třídění')
 const F=3.1208,A=6.0348
 const fan=belt(line,'Ventilátor reformy',4.891,-3.485,-.39,3.376,.204,-.199,.136,.096,.037)
 const exc=belt(fan,'Výstředník reformy',3.981,-3.237,-.221,2.978,.105,2.431,.1575,.079,.031)
 guards(-.199,F,-4.028,.682)
 // Fixed scroll casing, six-bladed rotor inside and a guard at the open end.
 const cx=1.123,cz=-3.425
 for(let x of [.145,2.096])for(let s of S){
  box(x,F+.865,cz+s*.644,.094,1.73,.093,old)
  box(x,F+.064,cz+s*.644,.158,.115,.178,iron)
 }
 box(cx,3.569,cz,2.146,.121,1.36,wood)
 for(let x of [.43,1.123,1.816]){
  box(x,4.254,cz,.681,.322,.947,wood)
  box(x,4.25,cz+.495,.567,.282,.076,dark)
  box(x,4.25,cz+.541,.514,.237,.04,old)
  rod([x,4.251,cz+.562],[x,4.251,cz+.604],.033,bronze,10)
  funnel(x,cz+.024,3.312,.296,.622,.645,.194,.197,old)
  box(x,3.209,cz+.024,.188,.194,.196,wood)
 }
 for(let s of S)box(cx,4.46,cz+.482*s,2.157,.118,.292,old)
 spin(fan,()=>{
  for(let i=0;i<6;i++){
   let a=i*T/6
   beam([cx,fan.y+.041*cos(a),fan.z+.041*sin(a)],[cx,fan.y+.357*cos(a),fan.z+.357*sin(a)],1.904,.022,iron)
  }
  for(let x of [.19,2.046]){ring(fan,x,.366,.334,.036,green);web(fan,x,.35,.048,iron,6)}
 })
 for(let i=-6;i<7;i++){
  const t=a=>[cx,fan.y+.424*cos(a),fan.z+.424*sin(a)]
  beam(t(i*.239),t((i+1)*.239),2.047,.048,tint(wood,i%2?.94:1.04))
 }
 for(let x of [.012,2.235]){
  ring(fan,x,.444,.354,.071,old)
  bearing(fan,x,4.521);bearing(exc,x,3.62)
  for(let j of [-3,-2,-1,1,2,3])box(x,fan.y,fan.z+j*.095,.018,2*sqrt(.41**2-(j*.095)**2),.017,iron)
 }
 spin(exc,()=>{
  for(let x of [.254,1.969]){
   rod([x-.045,exc.y,exc.z],[x+.038,exc.y,exc.z],.105,green,28)
   rod([x+.033,exc.y+.019,exc.z],[x+.154,exc.y+.019,exc.z],.029,bronze,14)
   rod([x+.131,exc.y,exc.z],[x+.172,exc.y,exc.z],.091,iron,18)
  }
 })
 // Pin starts above the shaft. Its Z component moves the sieve through a slotted yoke.
 drive('Síta reformy',[cx,3.756,cz],[0,0,1],exc.turns,()=>{
  for(let x of [.344,2.059]){
   for(let u of S)box(x,exc.y-.055,exc.z+u*.046,.053,.273,.031,iron)
   box(x,3.825,exc.z,.074,.065,.132,old)
  }
  for(let s of S)box(cx,3.765,cz+s*.549,2.001,.207,.051,wood)
  for(let x of [.283,.774,1.348,1.928])box(x,3.759,cz,.054,.145,1.084,old)
  box(cx,3.787,cz,1.954,.031,1.043,mat('cloth',0xa2a294))
  for(let i=0;i<13;i++)box(.294+i*.138,3.772,cz+.584,.058,.018,.023,bronze)
 },.019)
 block(1.33,cz,2.911,1.384,F,2.25)
 // Loft shaft, bag hoist with clutch disengaged, and a hexagonal flour dresser.
 zone('Podkroví · předloha a vysévač')
 const loft=belt(fan,'Půdní předloha',8.149,-.073,-4.99,4.652,.117,3.067,.351,.127,.044,wood)
 for(let x of [-4.689,-1.873,1.634,4.368])bearing(loft,x,8.981,true)
 guards(3.067,A,-2.227,1.142)
 block(3.067,-2.855,.43,2.21,F,2.94)
 block(3.067,-2.23,.415,1.532,A,1.96)
 const top=belt(loft,'Půdní rozvod',7.537,1.291,-9.821,9.779,.125,3.889,.225,.113,.048,wood)
 for(let x of [-9.114,-3.308,3.321,9.03]){
  box(x,7.393,1.492,.264,.098,.64,wood)
  bearing(top,x,7.413)
 }
 block(.13,1.588,20.166,.958,A+.31,1.39)
 const sieve=belt(top,'Hranolový vysévač',6.82,2.239,-2.157,2.347,.12,1.721,.30,.103,.039,wood)
 for(let x of [-1.579,1.499]){
  bearing(sieve,x,A)
  for(let s of S)box(x,6.649,2.239+s*.491,.091,1.234,.091,old)
 }
 spin(sieve,()=>{
  const pt=(i,x,r)=>[x,sieve.y+r*cos(T*i/6),sieve.z+r*sin(T*i/6)]
  for(let i=0;i<6;i++){
   beam(pt(i,-1.337,.423),pt(i,1.337,.423),.047,.049,old)
   for(let j=0;j<3;j++){
    const u=-1.324+j*.884
    face([pt(i,u,.415),pt(i,u+.884,.415),pt(i+1,u+.884,.415),pt(i+1,u,.415)],tint(mat('gauze'),.74+j*.17))
   }
   for(let x of [-1.317,-.441,.441,1.317]){
    beam(pt(i,x,.423),pt(i+1,x,.423),.063,.051,fresh)
    if(x>1)beam([x,sieve.y,sieve.z],pt(i,x,.415),.062,.056,wood)
   }
  }
 })
 for(let j of [-1,0,1])funnel(j*.889,2.239,A+.036,.167,.86,.873,.237,.221,old)
 // Bucket conveyor. Four complete passes in the 28 s cycle, no slip at either drum.
 zone('Kapsový výtah')
 const bx=-2.977,by=.453,bz=loft.z,H=loft.y-by,loops=4,rr=H*loops/(PI*(loft.turns-loops))
 const base=belt(loft,'Dolní buben výtahu',by,bz,bx-1.911,bx+.36,rr,bx,rr,.157,.028,wood)
 for(let s of S){
  bearing(base,bx+s*.277,0)
  for(let u of S)box(bx+s*.14,4.312,bz+u*.394,.055,8.61,.062,old)
  for(let [a,b] of s>0?[[.018,7.953],[8.542,8.61]]:[[.018,.074],[.318,8.61]])
   box(bx,(a+b)*.5,bz+s*.394,.241,b-a,.029,wood)
  // Open the east side at eye level to show the buckets on both runs.
  for(let [a,b] of s<0?[[.01,.389],[.517,8.036]]:[[.016,.389],[.517,.656],[2.116,3.874],[5.298,6.65],[7.847,7.91]]){
   box(bx+s*.144,(a+b)/2,bz,.04,b-a,.746,wood)
  }
  for(let y of [.619,2.16,F+.703,F+2.212,A+.578,A+1.841,8.556])
   box(bx+s*.172,y,bz,.029,.067,.844,iron)
 }
 box(bx,8.629,bz,.391,.074,.873,wood)
 box(bx,.024,bz,.389,.038,.863,old)
 block(bx,bz,.42,.851,0,8.625)
 // Model each returning cup in its own local frame at the bottom of the rising span.
 for(let i=0;i<32;i++){
  const name='Kapsa '+(i+1)
  drive(name,[bx,by,bz-rr],X,loops,()=>{
   const z=bz-rr
   box(bx,by,z-.011,.174,.119,.012,iron)
   beam([bx,by-.053,z-.01],[bx,by-.02,z-.113],.169,.012,green)
   beam([bx,by-.022,z-.112],[bx,by+.063,z-.139],.174,.012,rust)
   for(let s of S){
    const t=bx+s*.084
    face([[t,by-.049,z-.014],[t,by-.023,z-.113],[t,by+.062,z-.141],[t,by+.05,z-.014]],iron)
   }
  })
  motions.get(name).cup={H,rr,offset:i/32}
 }
 // Independent rope drum on a stationary spindle so its hook cannot wind through the roof.
 rod([-.994,8.231,-.68],[.124,8.231,-.68],.043,black)
 for(let x of [-.934,.053]){
  box(x,8.64,-.68,.105,.884,.138,wood)
  rod([x-.054,8.231,-.68],[x+.087,8.231,-.68],.168,iron,20)
 }
 rod([-.838,8.231,-.68],[-.034,8.231,-.68],.138,wood,24)
 for(let i=0;i<11;i++)rod([-.764+i*.03,8.231,-.68],[-.742+i*.03,8.231,-.68],.15,mat('cloth'),18,.15,false)
 rod([-.596,8.231,-.83],[-.596,A+1.384,-.83],.014,mat('cloth'))
 // Timber saddles tie the loft hangers to the ridge beam and the hoist to two rafters.
 for(let x of [-4.689,-1.873,1.634,4.368]){
  box(x,9.039,-.073,.205,.157,.29,old)
  for(let u of S)box(x+u*.068,8.981,-.073,.014,.19,.102,iron)
 }
 box(-.493,9.004,-.68,1.623,.149,.153,old)
 for(let x of [-1.10,.007])box(x,8.989,-.68,.128,.16,.212,iron)
 // Tie the end standards of the dresser into the bearing pedestals.
 for(let x of [-1.579,1.499])for(let u of S){
  beam([x,6.446,2.239+u*.036],[x,6.205,2.239+u*.49],.059,.063,wood)
  box(x,6.081,2.239+u*.491,.131,.089,.129,iron)
 }
 // Support the sieve housing between the uprights, clear of the moving yoke.
 for(let u of S)box(cx,4.336,cz+u*.471,2.01,.066,.049,old)
 routePlant(g,p,{base,sieve,loft})
 return p
}

export function sawmill(g,p){
 const {drive,rod,box,beam,at,face,mat,tint,old,wood,dark,iron,black,rock,rust,fresh,zone,world}=g
 const {shaft,belt,mesh,spin,web,ring,bearing,green,steel,bronze}=p
 zone('Pilnice · vodní komora')
 const water=shaft('Vodní kolo pily',sawCentre[1],sawCentre[2],-.626,2.773,.116,-3)
 waterRotor(g,p,water,true)
 bearing(water,-.432,-3.17)
 zone('Pilnice · převody a ložiska')
 const counter=mesh(water,'Pastorek pily',-2.12,-3.11,-.618,1.581,.067,72,18,.142,.054)
 for(let x of [-.431,1.374])bearing(counter,x,-3.17)
 const crank=belt(counter,'Klika rámové pily',-1.04,-1.57,-.733,1.809,.525,.769,.105,.119,.047,wood)
 for(let x of [-.492,1.584])bearing(crank,x,-3.17)
 const r=.199,length=2.011,axis=world([1,0,0]).sub(world([0,0,0])).toArray(),side=world([0,0,1]).sub(world([0,0,0])).toArray()
 const a=crank.y+r,z=crank.z,h=a+length
 const rods=[.154,1.114]
 spin(crank,()=>{
  for(let x of [-.195,.441]){
   ring(crank,x,.744,.617,.085,iron,48);web(crank,x,.677,.092,green,9)
  }
  for(let x of rods){
   for(let s of S)rod([x+s*.078,crank.y,z],[x+s*.128,crank.y,z],.275,green,38)
   rod([x-.116,a,z],[x+.116,a,z],.046,bronze,16)
   rod([x-.161,crank.y-r*.689,z],[x-.12,crank.y-r*.689,z],.101,black,16)
  }
 })
 // Crankpin, connecting rod and crosshead use the same angle and centre distance.
 const joints=(name,origin,rod,draw)=>{
  drive(name,origin,X,crank.turns,draw)
  motions.get(name).crank={length,r,up:Y,side,rod}
 }
 joints('Ojnice pily',[0,a,z],true,()=>{
  for(let x of rods){
   beam([x,a+.073,z],[x,h-.073,z],.078,.104,wood)
   for(let q of [a,h]){
    const d={y:q,z}
    ring(d,x,.093,.069,.083,iron,22)
    ring(d,x,.072,.054,.107,bronze,22)
   }
  }
 })
 zone('Pilnice · rám a posuv')
 for(let x of [-.178,1.488]){
  box(x,1.646,z,.176,2.55,.238,wood)
  for(let s of S)box(x,1.746,z+s*.148,.232,2.031,.057,iron)
  box(x,2.811,z,.167,.125,.364,old)
 }
 box(.653,2.925,z,2.037,.152,.298,wood)
 joints('Rámová pila',[0,h,z],false,()=>{
  for(let x of [-.02,1.33])box(x,h+.758,z,.116,1.638,.196,old)
  box(.655,h+1.516,z,1.449,.123,.209,wood)
  for(let [left,right] of [[-.069,.085],[.223,1.045],[1.183,1.379]])box((left+right)/2,h,z,right-left,.123,.209,wood)
  for(let x of rods)rod([x-.144,h,z],[x+.117,h,z],.052,steel,12)
  for(let x of [.527,.659,.791]){
   box(x,h+.758,z,.012,1.446,.134,steel)
   for(let j=0;j<23;j++){
    const y=h+.104+.057*j
    face([[x,y,z+.065],[x,y+.046,z+.065],[x,y,z+.096]],iron)
   }
   for(let q of [h+.073,h+1.44])box(x,q,z,.048,.155,.188,black)
  }
 })
 for(let x of [-.246,1.655]){
  box(x,.49,-.76,.188,.238,9.87,old)
  box(x,.629,-.76,.077,.05,9.87,iron)
  for(let v of [-3.34,-.53,1.77,3.82])box(x,.82,v,.155,.695,.18,wood)
 }
 for(let v of [-3.37,1.77,3.81])box(.7,1.212,v,2.03,.168,.184,wood)
 const slow=belt(crank,'Předloha posuvu',1.092,.047,-.207,1.784,.091,1.337,.364,.099,.037)
 const feed=mesh(slow,'Podávací válec pily',1.092,.832,-.208,1.79,.149,18,90,.091,.045,iron)
 for(let d of [slow,feed]){
  for(let x of [-.043,1.59])bearing(d,x,.373)
 }
 spin(feed,()=>{
  rod([.255,feed.y,feed.z],[1.206,feed.y,feed.z],.191,iron,36)
  for(let j=0;j<22;j++){
   let t=T*j/22,y=feed.y+.194*cos(t),z=feed.z+.194*sin(t)
   rod([.255,y,z],[1.206,y,z],.009,steel,6)
  }
 })
 // Guide rails and sawn timber on the delivery side. No perpetually resetting log.
 for(let i=0;i<8;i++)box(2.57,.42+i*.087,-.61,.51,.079,g.range(7,11),tint(wood,g.range(.71,1.21)))
 p.end()
}
