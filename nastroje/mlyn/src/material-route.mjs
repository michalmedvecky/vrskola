// The same dimensions locate the grain in the viewer and the joinery in the GLB.
// Coordinates refer to the unwarped machinery frame (metres).
export const stands=[[-3.85,-1.91,-1.91],[-.72,-2.21,-2.445]]
export const filling=[3.09,4.424]
export const outlets=[-.715,-.043,.863]
export const pickup=[-2.977,.156,-.882],returnLine=[3.733,5.217,2.239]
export const spout=[[-2.977,8.205,.359],[-2.977,8.149,.615],[-1.79,7.068,2.239],[-1.018,6.948,2.239]]
export const bagsZ=1.291
export const cycle=28
export const share=(t,i)=>((t/cycle+.5*i)%1+1)%1
export const clamp=t=>Math.max(0,Math.min(1,t))
// A single hand-off determines visibility in both the packing and carrier meshes.
export function bagState(t,i){
 const age=share(t,i)*cycle
 const transferred=age>=14.39
 const v=clamp((age-18)/1.5)
 return {transferred,fill:transferred?0:clamp(age/14),
  size:transferred?v*v*(3-2*v):1,back:transferred?1-clamp((age-19.63)/4.66):0}
}
const {sin,cos,PI,abs,hypot}=Math,T=2*PI,S=[-1,1]
export function bagPoint(x,u,a,f,back){
 const r=.194+.052*sin(PI*u)+(.057*f-.032)*(1-u)+.042*(f-.5)*sin(PI*u)
     +(.012*sin(a*7+u*3)+.008*sin(a*13-u*2.7)+.008*sin(3*a+9*u))*(1-.5*f)
     +.016*cos(a*3+u)*u*u+.014*Math.exp(-((u-.97)**2)*730)
 return [x+r*cos(a),.302+u*(.686+.019*sin(5*a)+.014*sin(3*a)),bagsZ+back*.514+r*(.915+.06*u)*sin(a)]
}
export function routePlant(g,p,{base,sieve,loft}){
 const {at,box,beam,rod,face,zone,mat,tint,old,wood,iron,black,block,brass,rust,fresh,funnel}=g
 const {belt,spin,bearing,bronze,steel}=p
 const warm=mat('cloth',0xffdc92,1.42),linen=mat('cloth',0xffefd3,1.45)
 const dark=mat('oak',0xaa8156,.69),oxide=mat('iron',0xb95737,1.35)
 const F=3.1208, A=6.0348
 function chute(a,b,width,h,m=wood){
  const [x,y,z]=a,[X,Y,Z]=b
  let L=hypot(Z-z,X-x),dx=L?(Z-z)/L:1,dz=L?(x-X)/L:0
  const side=(q,s,t)=>[q[0]+s*dx*width/2,q[1]+t,q[2]+s*dz*width/2]
  face([side(a,-1,0),side(a,1,0),side(b,1,0),side(b,-1,0)],m)
  for(let s of S){
   face([side(a,s,0),side(b,s,0),side(b,s,h),side(a,s,h)],mat('pane',0x967144))
   for(let d of [0,h])beam(side(a,s,d),side(b,s,d),.021,.022,d?bronze:old)
  }
 }
 function trunk(x,z,a,b,w,d,m){
  for(let s of S){
   box(x+s*w/2,(a+b)/2,z,.019,b-a,d,m)
   box(x,(a+b)/2,z+s*d/2,w,b-a,.017,m)
  }
 }
 // Two open bins, sacks on tipping racks and small shutters immediately above the rolls.
 zone('Obilí · sypání a záklopky')
 for(let [x,z,z0] of stands){
  at(x,z0,0,()=>{
   for(let v of S)for(let k of S){
    box(v*.559,F+.591,k*.352,.075,1.187,.076,old)
    box(v*.559,F+.051,k*.352,.104,.092,.101,iron)
   }
   funnel(0,0,F+.302,.757,1.114,.716,.227,.197,wood)
   for(let v of S){
    box(v*.55,F+1.141,0,.048,.173,.74,wood)
    box(0,F+1.141,v*.36,1.151,.173,.042,wood)
    box(0,F+1.225,v*.36,1.201,.024,.064,bronze)
    zone('Zástupné · sklopná stolice')
    box(v*.315,F+1.429,-.366,.063,.76,.072,old)
    beam([v*.315,F+1.638,-.314],[v*.315,F+2.202,-.744],.067,.063,wood)
    rod([v*.315,F+1.509,-.446],[v*.315,F+1.509,-.281],.041,iron)
    zone('Obilí · sypání a záklopky')
   }
   zone('Zástupné · sklopná stolice')
   for(let i=0;i<5;i++){
    let u=i/4;box(0,F+1.661+u*.512,-.332-u*.394,.663,.073,.105,old)
   }
   // Creased linen over the rack with the hem projecting over the grain.
   function point(u,a,r=0){
    const R=.103+.181*Math.sin(PI*u)**.62+.016*sin(7*a+.7)*(.3+u)+r
    return [R*cos(a),F+1.597+.956*u+.59*R*sin(a),-.068-.666*u+.81*R*sin(a)]
   }
   for(let i=0;i<14;i++)for(let j=0;j<24;j++){
    const a=T*j/24,b=a+T/24
    face([point(i/14,a),point(i/14,b),point((i+1)/14,b),point((i+1)/14,a)],i===0||i===11?oxide:linen)
    if(i===0)rod(point(0,a),point(0,b),.014,warm,6)
    if(i===13)face([point(1,a),point(1,b),[0,F+2.555,-.666]],linen)
   }
   zone('Obilí · sypání a záklopky')
   trunk(0,0,2.967,F+.319,.213,.186,old)
   box(0,F+.223,0,.392,.042,.335,iron)
   rod([0,F+.236,.132],[0,F+.234,.487],.018,bronze,12)
   rod([-.103,F+.236,.48],[.103,F+.236,.48],.026,wood)
   block(0,0,1.212,.814,F,1.25)
  })
  // Spouts over open machine hoppers with a slot for metering.
  beam([x,3.027,z0],[x,2.865,z+.204],.234,.162,old)
  box(x,2.855,z+.204,.369,.083,.237,iron)
  for(let u of S)box(x+u*.17,2.802,z+.204,.031,.118,.218,bronze)
  for(let y of [2.83,2.894])box(x,y,z+.106,.349,.057,.063,old)
 }
 // Flight edges spin with the same shafts that carry their drive pulleys.
 function flight(d,a,b,lead,r,hand){
  let n=Math.ceil((b-a)*22/lead)
  const pt=(i,t)=>[a+(b-a)*i/n,d.y+t*cos(hand*T*(b-a)*i/(n*lead)),d.z+t*sin(hand*T*(b-a)*i/(n*lead))]
  spin(d,()=>{
   for(let i=0;i<n;i++)face([pt(i,d.r*.9),pt(i,r),pt(i+1,r),pt(i+1,d.r*.9)],steel)
  })
 }
 function trough(d,a,b,w,base,up,hole){
  const {y,z}=d
  for(let v of S){
   if(!up&&v===1){
    for(let [x0,x1] of [[a,hole-.106],[hole+.106,b]])box((x0+x1)/2,y-.032,z+v*w,x1-x0,.158,.026,wood)
   }else box((a+b)/2,y-.032,z+v*w,b-a,.158,.026,wood)
   box((a+b)/2,y+.049,z+v*w,b-a,.021,.033,iron)
  }
  for(let [l,h] of [[a,hole-.084],[hole+.084,b]])if(l<h)box((l+h)/2,y-w,z,h-l,.023,w*2,old)
  for(let x of [a-.052,b+.052])bearing(d,x,base,up)
 }
 zone('Melivo · sběrný šnek')
 let lo=belt(base,'Sběrný šnek',.156,-.882,-4.858,.058,.103,-4.729,.103,.057,.021)
 flight(lo,-4.36,-3.115,.229,.083,-1)
 flight(lo,-2.84,-.238,.229,.083,1)
 trough(lo,-4.479,-.093,.109,0,false,-2.977)
 for(let x of [-4.3,-3.191,-2.239,-.424])box(x,.028,-.882,.078,.054,.293,iron)
 block(-2.282,-.882,4.603,.312,0,.312)
 block(-4.729,-.449,.23,1.128,0,.582)
  block(-3.827,-.073,1.88,.119,0,.534)
  bearing(base,-4.464,0)
 // Boot at the bottom of the elevator. The scoops pick meal up from the well.
 for(let v of S)box(-2.977+v*.108,.173,-.591,.027,.221,.373,wood)
 beam([-2.977,.098,-.793],[-2.977,.065,-.428],.21,.025,old)
 // Open head chute, meeting the intake at the end of the sieve.
 zone('Melivo · hlava výtahu a svod')
 for(let i=1;i<spout.length;i++)chute(spout[i-1],spout[i],.169,.087)
 box(-3.086,8.328,.457,.041,.395,.331,wood)
 box(-2.977,8.298,.635,.252,.283,.033,iron)
 // Flour screw hangs beneath the loft. Coarse stock drops into a separate bin.
 zone('Mouka · podvěsný šnek a rozbočka')
 const hi=belt(sieve,'Moučný šnek',5.217,2.239,-2.075,4.12,.216,-1.921,.072,.064,.023)
 flight(hi,-.912,3.742,.236,.089,-1)
 trough(hi,-1.019,3.952,.115,5.904,true,3.733)
 for(let i=0;i<3;i++){
  const x=outlets[i],u=(i-1)*.889
  beam([u,6.098,2.239],[x,6.017,2.239],.144,.124,old)
  trunk(x,2.239,5.671,6.062,.129,.143,old)
  box(x,5.668,2.239,.156,.044,.171,iron)
 }
 chute([.863,5.635,2.239],[1.161,5.497,1.82],.141,.088)
 chute([1.161,5.497,1.82],[2.485,4.337,1.245],.161,.099)
 // Guides allow room for the leather belt going through the floor.
 for(let s of S)box(-1.921+s*.094,6.079,2.239,.035,.092,.675,old)
 funnel(3.733,2.239,4.911,.158,.314,.371,.211,.174,old)
 for(let [i,x] of filling.entries()){
  const v=i*2-1
  chute([3.733+.051*v,4.924,2.239],[x,3.601,bagsZ],.145,.109)
  trunk(x,bagsZ,2.907,3.621,.162,.148,old)
  box(x,3.616,bagsZ,.216,.072,.197,iron)
  // Static GLB fallback. The viewer deforms the same open linen sack as it fills.
  zone('Plátěný pytel '+(i+1))
  const P=(u,a)=>bagPoint(x,u,a,.48,0)
  for(let n=0;n<36;n++)for(let j=0;j<20;j++){
   const a=T*n/36,b=T*(n+1)/36,u=j/20,v=(j+1)/20
   face([P(u,a),P(v,a),P(v,b),P(u,b)],j===17?oxide:linen,[[n/24,u],[n/24,v],[(n+1)/24,v],[(n+1)/24,u]],1)
  }
  zone('Mouka · podvěsný šnek a rozbočka')
  // Two bag stands. A folded replacement opens at the back between fills.
  for(let s of S){
   box(x+s*.36,.702,bagsZ,.054,.813,.054,old)
   beam([x+s*.345,1.087,bagsZ],[x+s*.238,.98,bagsZ],.032,.03,iron)
   rod([x+s*.234,.938,bagsZ],[x+s*.234,1.066,bagsZ],.013,bronze,9)
   box(x+s*.361,.734,1.822,.048,.913,.633,wood)
   box(x+s*.517,2.749,bagsZ,.056,.39,.584,old)
  }
  box(x,.743,2.139,.693,.865,.036,dark)
  box(x,.183,1.841,.734,.246,.634,old)
  box(x,.751,2.174,.744,.891,.049,old)
  box(x,1.169,1.861,.744,.043,.6,wood)
  block(x,1.859,.788,.653,0,1.16)
 }
}
