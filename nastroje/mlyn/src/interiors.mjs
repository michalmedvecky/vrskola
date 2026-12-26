// Interpretive furniture. The joinery, wares and contents are conjectural.
export const lamps=[]
export function furnish({drive,at,box,beam,rod,face,wheel,funnel,block,zone,mat,tint,old,wood,fresh,dark,grey,iron,black,cloth,rock,ivory,rust,world,F,A,B,range,pick}){
 const {sin,cos,PI,pow,abs}=Math,T=2*PI,S=[-1,1]
 const glaze=(color,k=1.28)=>mat('lime',color,k)
 const cream=glaze(0xfff7df), Delft=glaze(0x295784),red=glaze(0xb33429),fir=glaze(0x416357),sage=glaze(0x80a990),brass=glaze(0xe4ac4f),honey=glaze(0xcb7336),clay=glaze(0xb95334),leaf=glaze(0x50854b)
 const lit=mat('lamp'),pattern=mat('decor',0xffffff,1.22)
 const uv=(n,u,v)=>[(n%4+.008+.984*u)/4,(Math.floor(n/4)+.008+.984*v)/4]
 const print=(p,n,x0=0,y0=0,x1=1,y1=1,k=1)=>face(p,tint(pattern,k),[uv(n,x0,y1),uv(n,x1,y1),uv(n,x1,y0),uv(n,x0,y0)],.31)
 function art(x,y,z,w,h,n){
  print([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],n)
 }
 function spread(x,y,z,w,d,n){
  print([[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]],n)
 }
 function disc(x,y,z,r,n){
  for(let i=0;i<32;i++){
   let a=T*i/32,b=T*(i+1)/32
   face([[x,y,z],[x+r*cos(a),y+r*sin(a),z],[x+r*cos(b),y+r*sin(b),z]],pattern,
     [uv(n,.5,.5),uv(n,.5+.5*cos(a),.5-.5*sin(a)),uv(n,.5+.5*cos(b),.5-.5*sin(b))])
  }
 }
 function lathe(x,y,z,profile,m,N=12){
  for(let j=1;j<profile.length;j++){
   let [h,r]=profile[j-1],[a,b,c=m]=profile[j]
   rod([x,y+h,z],[x,y+a,z],r,c,N,b,false)
  }
 }
 function lid(x,y,z,r,m,N=12){
  for(let i=0;i<N;i++)face([[x,y,z],[x+r*cos((i+1)*T/N),y,z+r*sin((i+1)*T/N)],[x+r*cos(i*T/N),y,z+r*sin(i*T/N)]],m)
 }
 function bend(P,r,m,k){
  for(let j=0;j<k;j++)rod(P(j/k),P((j+1)/k),r,m,6,r,false)
 }
 function vessel(x,y,z,h=.28,m=cream,stripe=Delft,type='jug'){
  const profile=type==='jug'?[[0,.26],[.1,.29],[.39,.42],[.46,.42,stripe],[.69,.32],[.75,.25,stripe],[.9,.215],[.98,.255],[1,.255,stripe]]
   :type==='cup'?[[0,.31],[.09,.36],[.81,.44],[.91,.45,stripe],[1,.45]]
   :type==='bowl'?[[0,.54],[.16,.65],[.74,1.07],[.86,1.11,stripe],[1,1.13]]
   :[[0,.35],[.77,.5],[.82,.55],[1,.55]]
  const r=profile.at(-1)[1]*h
  lathe(x,y,z,profile.map(([a,b,c])=>[a*h,b*h,c]),m)
  lid(x,y+h-.001,z,r,tint(m,type==='pot'?.2:.48))
  if(type==='jug'||type==='cup'){
   const k=type==='jug'?.25:.41
   bend(t=>[x+h*(k+.28*sin(t*PI)),y+h*(.6+.27*cos(PI*t)),z],h*.057,m,7)
  }
 }
 function bloom(x,y,z){
  vessel(x,y,z,.22,clay,clay,'pot')
  for(let i=0;i<7;i++){
   let a=i*2.4,r=i*.026,dx=x+r*cos(a),dz=z+r*sin(a),dy=y+.51-r*1.1
   rod([x,y+.16,z],[dx,dy,dz],.004,leaf,4,.004,false)
   for(let j of S){
    let u=x+(dx-x)*.7,v=z+(dz-z)*.7,t=a+j*.91
    face([[u,dy-.1,v],[u+.04*cos(t+1),dy-.03,v+.04*sin(t+1)],[u+.136*cos(t),dy-.007,v+.136*sin(t)],[u+.042*cos(t-1),dy-.062,v+.042*sin(t-1)]],tint(leaf,j===1?.71:1.15))
   }
   for(let j=0;j<5;j++)rod([dx,dy-.017,dz],[dx+.036*sin(j*T/5),dy+.02,dz+.036*cos(j*T/5)],.009,i%3?red:ivory,5,.021)
   lid(dx,dy+.021,dz,.014,brass,6)
  }
 }
 function lantern(x,y,z,ceiling=0,heavy=false){
  const pos=world([x,y+.203,z])
  lamps.push([...pos.toArray(),ceiling?1.18:.63,ceiling?2.45:1.58])
  const m=heavy?black:brass
  lathe(x,y,z,[[0,.103],[.041,.103],[.081,.049],[.112,.055],[.14,.074,lit],[.253,.074,lit],[.315,.04,lit],[.321,.091,m],[.357,.07,m],[.395,.031,m]],m)
  lid(x,y+.395,z,.031,m)
  for(let s of S)rod([x+s*.083,y+.022,z],[x+s*.083,y+.33,z],.007,m,5)
  if(ceiling){
   rod([x,y+.39,z],[x,ceiling,z],.01,black,6)
   lathe(x,y,z,[[.307,.223],[.328,.223],[.411,.077],[.446,.06]],heavy?fir:cream,18)
   lid(x,y+.448,z,.061,m)
  }
 }
 function curtain(x,z,a,w,high,low,idx=8){
  at(x,z,a,()=>{
   rod([-w*.78,F+high,0],[w*.78,F+high,0],.021,old)
   for(let v of S)rod([v*w*.695,F+high,0],[v*w*.695,F+high,-.31],.023,brass,10)
   for(let sign of S){
    rod([sign*w*.78,F+high,0],[sign*(w*.78+.057),F+high,0],.041,brass,9,.028)
    const p=(u,v)=>{
     const pinch=1-Math.pow(Math.abs(v-.59)/.6,.68)
     return [sign*w*(.485+.085*pinch+(.34-.235*pinch)*(u-.5)),F+high-.004-v*(high-low)+v*.018*cos(u*T*3),.038+.045*cos(u*T*3)+.043*sin(v*PI)]
    }
    for(let i=0;i<12;i++){
     let u=i/12,b=u+1/12
     for(let [v,k] of [[0,.22],[.22,.53],[.53,.61],[.61,.8],[.8,1]]){
      const ps=[p(u,k),p(b,k),p(b,v),p(u,v)]
      if(v===.53)face(ps.map(([x,y,z])=>[x,y,z+.008]),idx===8?Delft:red)
      else print(ps,idx,u,v,b,k,.86+.18*sin(u*T*3+.4))
     }
    }
   }
  })
 }
 function leg(x,y,z,h,w,m=old){
  lathe(x,y,z,[[0,.45],[.09,.46],[.13,.32],[.68,.46],[.75,.61],[.8,.51],[1,.5]].map(([u,r])=>[u*h,r*w]),m,8)
 }
 function table(x,y,z,w,d,h=.8,m=wood){
  for(let s of S)for(let t of S)leg(x+s*(w/2-.09),y,z+t*(d/2-.09),h-.05,.089,m)
  box(x,y+h-.108,z,w-.165,.118,d-.163,old)
  box(x,y+h-.033,z,w,.066,d,m)
  block(x,z,w,d,y,h)
 }
 function chair(x,z,a,m=old){
  at(x,z,a,()=>{
   for(let sign of S){
    leg(sign*.19,F,.18,.45,.055,m)
    beam([sign*.196,F,-.177],[sign*.196,F+1.01,-.262],.046,.043,m)
    beam([sign*.19,F+.2,-.18],[sign*.19,F+.2,.19],.027,.026,m)
   }
   box(0,F+.45,0,.465,.064,.439,m)
   for(let j=-2;j<=2;j++)rod([j*.065,F+.469,-.215],[j*.065,F+.923,-.26],.016,m,7)
   box(0,F+.951,-.26,.46,.115,.049,m)
   block(0,-.02,.459,.495,F,1)
  })
 }
 function drawer(x,y,z,w,h,m=wood){
  box(x,y,z,w,h,.041,m)
  box(x,y,z+.023,w-.052,h-.047,.018,tint(m,.83))
  rod([x,y,z+.025],[x,y,z+.078],.014,brass,8,.029)
 }
 function chest(x,z,a,w,h,m,painted=false){
  at(x,z,a,()=>{
   box(0,F+h*.51,0,w,h-.103,.55,m)
   for(let y of [.054,h-.036])box(0,F+y,0,w+.071,y===.054?.108:.072,.624,old)
   for(let s of S){
    if(painted)art(s*w*.235,F+h*.51,.279,w*.43,h-.18,9)
    else drawer(0,F+h*(s>0?.69:.315),.275,w-.068,.36*h,m)
   }
   block(0,0,w+.06,.61,F,h)
  })
 }
 function book(x,y,z,w,d,h,m=fir){
  box(x,y+h/2,z,w-.014,h-.014,d-.01,cream)
  for(let u of [.005,h-.005])box(x,y+u,z,w,.01,d,m)
  box(x-w/2,y+h/2,z,.012,h,d,m)
 }
 function clock(x,y,z,a){
  at(x,z,a,()=>{
   box(0,y-.179,0,.373,.743,.172,old)
   box(0,y-.33,.096,.275,.406,.03,dark)
   rod([0,y,.07],[0,y,.144],.226,wood,24)
   disc(0,y,.146,.196,4)
   for(let [x,h] of [[.096,.04],[-.105,.096]])beam([0,y,.152],[x,y+h,.152],.012,.013,black)
   rod([0,y-.171,.135],[.03,y-.413,.135],.009,brass,7)
   rod([.03,y-.416,.122],[.03,y-.416,.149],.062,brass,14)
   for(let dy of [-.54,.244])box(0,y+dy,0,.46,.05,.22,wood)
   for(let s of S)leg(s*.16,y-.518,.117,.424,.044,wood)
  })
 }
 zone('Světnice a kuchyň')
 // Walls, panelling and rails follow the two real doorways.
 for(let s of S){
  const z=s===1?5.12:-4.98
  box(8.72,F+.081,z+s*.068,6.1,.16,.053,old)
 }
 for(let [x,z,len] of [[5.61,3.55,3.25],[5.61,-4.02,2.18],[11.68,2.64,4.97],[11.92,-2.47,4.86]]){
  box(x,F+.076,z,.05,.15,len,old)
 }
 for(let x of [6.47,8.48,10.64])curtain(x,5.104,PI,1.17,2.215,.605)
 curtain(11.62,2.15,-PI/2,1.165,2.205,.604)
 curtain(8.36,-4.958,0,1.448,2.374,.655,2)
 curtain(11.72,-2.15,-PI/2,1.15,2.194,.712,2)
 // White room. Painted dresser and separate shelves for crockery.
 at(6.56,-4.734,0,()=>{
  box(0,F+.45,0,1.522,.828,.62,old)
  for(let y of [.065,.866,2.112])box(0,F+y,y>2?-.12:0,1.62,.078,y>2?.433:.69,fresh)
  for(let s of S){
   drawer(s*.366,F+.732,.313,.704,.167)
   drawer(s*.366,F+.379,.313,.704,.508)
   box(s*.707,F+1.47,-.15,.064,1.24,.325,wood)
  }
  for(let y of [1.32,1.704])box(0,F+y,-.135,1.44,.049,.334,wood)
  for(let i=-1;i<=1;i++)for(let j of [1.506,1.889]){
   rod([i*.41,F+j,-.235],[i*.41,F+j,-.19],.162,cream,24)
   disc(i*.41,F+j,-.188,.163,3)
  }
  for(let j=-2;j<=2;j++)vessel(j*.238,F+.906,.056,j%2?.164:.257,j%2?Delft:cream,j%2?cream:Delft,j%2?'cup':'jug')
  block(0,0,1.62,.69,F,2.1)
 })
 clock(9.639,F+1.828,-5.052,0)
 at(10.855,-4.309,0,()=>{
  // Fired ceramic surround, iron hob and oven.
  const tileBox=(x,y,z,cols,rows,deep)=>{
   const a=.23,w=a*cols,d=a*deep
   box(x,y+rows*a/2,z,w,rows*a,d,fir)
   for(let s of S)for(let j=0;j<rows;j++){
    const c=y+(j+.5)*a
    at(x,z+s*(d/2+.002),s===1?0:PI,()=>{for(let i=0;i<cols;i++)art((i-(cols-1)/2)*a,c,0,a,a,7)})
    at(x+s*(w/2+.002),z,s*PI/2,()=>{for(let i=0;i<deep;i++)art((i-(deep-1)/2)*a,c,0,a,a,7)})
   }
  }
  box(0,F+.095,0,1.721,.19,1.31,rock)
  tileBox(0,F+.186,0,7,3,5)
  box(0,F+.901,0,1.699,.066,1.259,black)
  tileBox(.302,F+.932,-.083,4,5,4)
  for(let y of [1.958,2.093,2.162])box(.302,F+y,-.083,1.025,.081,1.024,sage)
  rod([.299,F+2.157,-.184],[.299,F+2.886,-.184],.111,black,14)
  for(let [x,y,z,w,h] of [[-.336,.58,.589,.51,.352],[.31,1.34,.392,.633,.532],[.404,.59,.59,.38,.28]]){
   box(x,F+y,z,w+.055,h+.05,.041,iron)
   box(x,F+y,z+.031,w,h,.048,black)
   box(x,F+y,z+.056,w-.094,h-.105,.01,iron)
   rod([x+w*.21,F+y+.019,z+.092],[x+w*.41,F+y+.019,z+.092],.017,brass,8)
   for(let s of S)box(x-w*.46,F+y+s*h*.331,z+.052,.066,.044,.044,iron)
  }
  for(let i=0;i<2;i++){
   let z=i*.562-.23
   rod([-.47,F+.92,z],[-.47,F+.948,z],.245,iron,20)
  }
  lathe(-.47,F+.95,.301,[[0,.127],[.118,.17],[.207,.128],[.23,.073],[.238,.01]],Delft)
  bend(t=>[-.47+.159*cos(t*PI),F+1.081+.23*sin(t*PI),.301],.015,black,9)
  rod([-.581,F+1.012,.301],[-.718,F+1.173,.301],.063,Delft,10,.041)
  block(0,0,1.75,1.335,F,2.16)
 })
 table(8.487,F,-2.886,1.834,1.052,.788,fresh)
 spread(8.487,F+.790,-2.886,1.18,1.061,1)
 for(let s of S)at(8.487,-2.886+s*.532,s>0?0:PI,()=>print([[-.59,F+.508,.012],[.59,F+.508,.012],[.59,F+.793,0],[-.59,F+.793,0]],1,0,0,1,.28))
 chair(7.245,-2.934,1.35);chair(9.701,-2.895,-1.47);chair(8.257,-3.69,.122)
 lantern(8.38,F+1.97,-2.934,F+2.845)
 bloom(7.907,F+.790,-3.119)
 vessel(8.995,F+.790,-3.11,.295,cream,red)
 vessel(8.884,F+.790,-2.645,.121,cream,red,'cup')
 vessel(7.867,F+.790,-2.667,.131,Delft,cream,'cup')
 rod([8.392,F+.792,-2.799],[8.392,F+.821,-2.799],.249,wood,24)
 lathe(8.392,F+.823,-2.799,[[0,.174],[.046,.193],[.104,.157],[.139,.091],[.146,.001]],honey,16)
 for(let j=-1;j<=1;j++)beam([8.305+j*.041,F+.964,-2.757+j*.068],[8.464+j*.04,F+.964,-2.829+j*.068],.011,.008,cream)
 chest(6.68,-.533,0+PI,1.691,.72,wood)
 vessel(6.93,F+.721,-.529,.219,cream,Delft,'bowl')
 for(let i=0;i<6;i++)lathe(6.93+.116*sin(i*T/6),F+.897,-.529+.116*cos(i*T/6),[[0,.035],[.058,.061],[.11,.025],[.112,.001]],pick([red,brass,clay]),9)
 vessel(6.213,F+.721,-.525,.342,clay,cream)

 // Fuel box beside the stove. A peg rail holds the small iron utensils.
 at(11.407,-2.928,-PI/2,()=>{
  for(let i=0;i<3;i++)for(let s of S){
   box(0,F+.061+.128*i,s*.252,.91,.124,.043,old)
   box(s*.454,F+.064+.128*i,0,.041,.118,.511,wood)
  }
  for(let i=0;i<13;i++){
   let x=(i%5-2)*.159,y=F+.194+Math.floor(i/5)*.136
   rod([x,y,-.211],[x+.026,y+.051,.225],.082,i%2?fresh:wood,7)
  }
  block(0,0,.935,.536,F,.598)
 })
 at(10.93,-.161,PI,()=>{
  box(0,F+1.948,0,1.407,.105,.125,wood)
  for(let j=0;j<5;j++){
   let x=-.543+.271*j,y=F+1.372-.109*cos(j)
   rod([x,F+1.932,.06],[x,F+1.957,.188],.023,wood)
   rod([x,y,.126],[x,F+1.943,.126],.018,black)
   rod([x,y,.112],[x,y,.178],j%2?.114:.078,j%2?iron:brass,18)
  }
 })
 // Duvet and pillows are closed, unevenly filled cloth surfaces.
 function linen(x,y,z,w,h,d,id=-1){
  const pt=(u,v,k)=>{
   const q=sin(u*PI)*sin(v*PI),p=pow(abs(q),.42)
   return [x+w*(u-.5)*(.951+.053*sin(PI*v)),y+k*h*(.13+.37*p)+.013*sin(9*u+7*v)*p,z+d*(v-.5)*(.945+.056*sin(PI*u))]
  }
  for(let i=0;i<12;i++)for(let j=0;j<8;j++){
   let a=i/12,b=a+1/12,c=j/8,d=c+1/8
   const ps=[pt(a,d,1),pt(b,d,1),pt(b,c,1),pt(a,c,1)]
   if(id>=0)print(ps,id,a,c,b,d)
   else face(ps,cream)
   face([pt(a,c,-1),pt(b,c,-1),pt(b,d,-1),pt(a,d,-1)],ivory)
  }
  for(let j=0;j<4;j++)for(let i=0;i<12;i++){
   let P=(u,k)=>j%2?pt(j===1?1:0,u,k):pt(u,j===2?1:0,k)
   face([P(i/12,-1),P((i+1)/12,-1),P((i+1)/12,1),P(i/12,1)],id===2?red:ivory)
  }
 }
 function rug(x,z,w,d){
  box(x,F+.008,z,w,.015,d,dark)
  spread(x,F+.017,z,w,d,0)
  for(let sign of S)for(let j=0;j<59;j++){
   const k=x+w*((j+.5)/59-.5)
   face([[k-.009,F+.016,z+sign*d/2],[k+.009,F+.016,z+sign*d/2],[k+.006,F+.009,z+sign*(d/2+range(.046,.075))]],j%3?cream:red)
  }
 }
 rug(8.82,2.965,1.31,3.027)
 // Blue room. Painted bedstead, turned posts, bedside light.
 at(6.676,3.712,PI,()=>{
  box(0,F+.367,0,1.671,.193,2.105,old)
  box(0,F+.528,0,1.569,.19,2.079,ivory)
  for(let s of S){
   const h=s>0?.704:1.174
   for(let j of S){
    leg(j*.801,F,s*1.065,h+.087,.116,wood)
    lathe(j*.801,F+h+.064,s*1.065,[[0,.047],[.041,.078],[.09,.058],[.137,.005]],wood,9)
   }
   box(0,F+h*.661,s*1.065,1.58,h*.652,.088,fir)
   for(let y of [h,h*.34])box(0,F+y,s*1.065,1.63,.068,.107,fresh)
   for(let i=-1;i<=1;i++)art(i*.483,F+h*.667,s*1.065+.046,.448,h*.484,9)
  }
  linen(0,F+.665,.241,1.647,.225,1.57,2)
  linen(0,F+.751,-.398,1.652,.131,.32)
  for(let s of S)at(.389*s,-.744,-.06*s,()=>linen(0,F+.709,0,.739,.224,.461,8))
  block(0,0,1.73,2.28,F,1.25)
 })
 chest(7.942,4.442,PI,.642,.692,wood)
 lantern(7.88,F+.692,4.51)
 book(8.056,F+.692,4.291,.239,.21,.076,red)
 chest(10.726,3.917,PI-.13,1.482,.608,fir,true)
 at(10.987,3.897,.14,()=>{
  for(let j=0;j<3;j++)linen(0,F+.652+j*.078,0,.652,.114,.39,j===2?11:-1)
 })
 bloom(10.324,F+.608,3.904)
 // Washstand and a dark silvered oval mirror, opposite the bed.
 at(11.286,1.067,-PI/2,()=>{
  table(0,F,0,1.157,.62,.778)
  box(0,F+.95,-.265,1.104,.377,.067,wood)
  vessel(-.151,F+.779,0,.191,cream,Delft,'bowl')
  vessel(.339,F+.779,.036,.325,cream,Delft)
  for(let [r,d,m] of [[.366,-.454,wood],[.329,-.417,brass],[.301,-.402,glaze(0x92b5bb)]]){
   for(let i=0;i<28;i++){
    const P=a=>[r*cos(a),F+1.623+r*1.265*sin(a),d]
    face([[0,F+1.623,d],P(T*i/28),P(T*(i+1)/28)],m)
   }
  }
  art(-.314,F+.477,.318,.314,.53,8)
 })
 chair(10.607,2.413,-1.991)
 // Wardrobe against the partition and a footstool.
 at(6.59,.441,0,()=>{
  box(0,F+.992,0,1.366,1.91,.598,old)
  for(let y of [.054,1.848,1.956])box(0,F+y,0,1.483,y===.054?.108:.072,.69,fresh)
  for(let s of S){
   box(s*.329,F+.988,.314,.634,1.624,.05,wood)
   for(let y of [.68,1.46])box(s*.329,F+y,.342,.516,y>1?.516:.839,.032,old)
   rod([s*.09,F+1.045,.35],[s*.09,F+1.045,.42],.016,brass,8,.029)
  }
  block(0,0,1.42,.66,F,2)
 })
 // West office, facing the back window.
 zone('Mlynářova kancelář')
 rug(-8.989,-1.876,2.32,2.033)
 at(-9.137,-2.433,0,()=>{
  table(0,F,0,2.337,1.074,.832,wood)
  box(0,F+.836,.002,1.632,.016,.852,fir)
  for(let s of S){
   box(s*.869,F+.397,0,.486,.698,.923,wood)
   for(let j=0;j<3;j++)drawer(s*.869,F+.185+j*.204,.468,.449,.189,old)
  }
  at(-.063,.043,.134,()=>{
   book(0,F+.844,0,.802,.564,.052,old)
   for(let s of S)spread(s*.193,F+.897,0,.382,.536,5)
  })
  for(let j=0;j<3;j++)at(-.784,-.123,.07*j,()=>book(0,F+.846+j*.077,0,.35,.48,.077,[Delft,red,old][j]))
  lantern(.886,F+.833,-.201)
  vessel(.475,F+.845,.06,.114,Delft,brass,'cup')
  for(let s of S)rod([.481,F+.908,.052],[.496+s*.069,F+1.156,.098],.009,old,7)
 })
 chair(-9.112,-3.452,.19)
 at(-7.088,-4.88,-.062,()=>{
  box(0,F+1,-.196,1.142,1.95,.069,dark)
  for(let s of S)box(s*.557,F+.995,0,.065,1.99,.471,wood)
  for(let j=0;j<6;j++){
   box(0,F+.092+j*.377,0,1.178,.054,.478,wood)
   if(j===5)continue
   if(j===0||j===3){for(let k=-1;k<=1;k++)drawer(k*.346,F+.273+j*.377,.177,.318,.307,wood);continue}
   for(let i=0;i<(j%2?10:12);i++){
    let h=range(.219,.323),x=-.476+i*.085,y=F+.12+j*.377
    box(x,y+h/2,.016,.079,h,.33,pick([Delft,old,clay,fir,red]))
    for(let v of [.056,h-.048])box(x,y+v,.182,.078,.015,.006,brass)
    box(x,y+h-.095,.184,.051,.041,.006,cream)
   }
  }
  block(0,0,1.19,.47,F,2)
 })
 at(-6.51,-2.27,-PI/2,()=>{
  box(0,F+1.52,-.018,1.68,1.29,.112,dark)
  box(0,F+1.52,.045,1.576,1.197,.042,brass)
  const w=.75,y=F+1.52,h=.5625
  face([[-w,y-h,.068],[w,y-h,.068],[w,y+h,.068],[-w,y+h,.068]],mat('obraz',0xffffff,1.45),[[0,1],[1,1],[1,0],[0,0]],.265)
 })
 // A small waiting area, wall clock and a second bank of files.
 clock(-10.128,F+1.834,-5.378,0)
 chair(-7.37,2.449,-1.871)
 chair(-7.336,3.43,-1.471)
 chest(-9.122,4.238,PI,1.701,.789,wood)
 bloom(-9.672,F+.789,4.236)
 for(let i=0;i<3;i++)book(-8.917,F+.791+.071*i,4.258,.33,.406,.071,[red,Delft,fir][i])
 table(-11.134,F,-.374,.676,2.136,.743)
 for(let i=0;i<5;i++){
  for(let j=0;j<(i%3)+1;j++)book(-11.139,F+.744+j*.072,.405-i*.39,.457,.313,.072,pick([Delft,old,red,fir]))
 }
 lantern(-8.886,F+1.991,.49,F+2.831)
 zone('Váha a obilí')
 function sack(x,y,z,h=.935,stamp=true,m=cloth){
  const ph=range(0,T),N=12
  const p=(j,i)=>{
   let a=T*(i/N-.5),r=[.229,.321,.315,.29,.175,.064,.126][j]*h*(.987+.049*cos(3*a+ph)+.041*sin(a*5+j*.29))
   return [x+r*sin(a)+j*j*.0016*cos(ph),y+h*([.002,.154,.443,.68,.776,.84,.978][j]+(j===6?.039*sin(a*3+ph):.012*sin(a*2))),z+r*.816*cos(a)]
  }
  for(let i=0;i<N;i++){
   for(let j=0;j<6;j++){
    const pts=[p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i)]
    if(stamp&&i>=5&&i<7&&(j===1||j===2))print(pts,10,(i-5)/2,j===1?.46:0,(i-4)/2,j===1?1:.46,.79)
    else face(pts,j===5?tint(m,1.135):m,[[i/6,j*.25],[(i+1)/6,j*.25],[(i+1)/6,(j+1)*.25],[i/6,(j+1)*.25]])
   }
   face([p(6,i),p(6,i+1),[x,y+h*.89,z]],tint(m,.51))
  }
  rod([x+.04*cos(ph),y+h*.826,z],[x+.04*cos(ph),y+h*.868,z],h*.085,dark,10)
 }
 function row(x,y,z,n,d,a=0,stamp=true){
  at(x,z,a,()=>{
   let w=n*.657
   for(let i of S)box(i*w*.366,y+.054,0,.117,.108,d*.569+.21,old)
   for(let j=0;j<d;j++){
    let v=(j-(d-1)*.5)*.569
    for(let k of S)box(0,y+.142,v+k*.146,w+.08,.074,.281,wood)
    for(let i=0;i<n;i++)at((i-(n-1)*.5)*.657,v,range(-.34,.34),()=>sack(0,y+.172,0,range(.79,1.012),stamp,tint(cloth,range(.72,1.32))))
   }
   block(0,0,w+.08,d*.569+.21,y,1.2)
  })
 }
 function barrel(x,y,z,r,h,m=wood){
  const v=(i,k)=>[x+r*(.9+.105*sin(k*PI))*cos(T*i/16),y+k*h,z+r*(.9+.105*sin(k*PI))*sin(T*i/16)]
  for(let i=0;i<16;i++){
   const q=tint(m,range(.68,1.25))
   for(let j=0;j<4;j++)face([v(i+.98,j/4),v(i,j/4),v(i,(j+1)/4),v(i+.98,(j+1)/4)],q)
  }
  for(let t of [.055,.285,.709,.913]){
   let a=r*(.915+.106*sin(t*PI))
   rod([x,y+t*h,z],[x,y+(t+.046)*h,z],a,black,16,a,false)
  }
  lid(x,y+h*.979,z,r*.909,m,16)
  block(x,z,2*r,2*r,y,h)
 }
 function grainBin(x,y,z,w,d,a=0,h=.94){
  at(x,z,a,()=>{
   for(let j=0;j<5;j++)for(let s of S){
    box(0,y+h*(j+.5)/5,s*d/2,w,h/5-.004,.052,tint(fresh,range(.61,.96)))
    box(s*w/2,y+h*(j+.5)/5,0,.061,h/5-.004,d,tint(wood,range(.81,1.2)))
   }
   for(let s of S){
    for(let k of S)box(s*(w/2-.052),y+h*.5,k*(d/2+.043),.081,h+.024,.068,old)
    box(0,y+h+.021,s*d/2,w+.163,.054,.114,wood)
    box(s*(w/2+.019),y+h+.021,0,.116,.054,d,wood)
   }
   for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const P=(u,v)=>[w*(u-.5),y+h-.128+.172*sin(u*PI)*sin(v*PI),d*(v-.5)]
    print([P(i/6,(j+1)/4),P((i+1)/6,(j+1)/4),P((i+1)/6,j/4),P(i/6,j/4)],12,i/6,j/4,(i+1)/6,(j+1)/4)
   }
   beam([-.32*w,y+h-.043,-.19*d],[-.16*w,y+h+.46,-.08*d],.052,.049,old)
   box(-.32*w,y+h-.01,-.19*d,.259,.114,.193,grey)
   block(0,0,w+.14,d+.137,y,h+.12)
  })
 }
 // A cast-metal weighing platform with a large enamel dial and a single flour sack.
 at(8.279,-1.69,-.278,()=>{
  for(let i of S)for(let j of S)rod([.481*i,0,.391*j],[.481*i,.11,.391*j],.079,black,8)
  box(0,.122,0,1.221,.105,1.072,fir)
  box(0,.191,.129,1.121,.064,.785,iron)
  box(0,.229,.129,1.06,.023,.752,grey)
  for(let s of S)beam([s*.221,.181,-.414],[s*.071,1.477,-.414],.084,.111,fir)
  for(let [r,z,d,m] of [[.42,-.467,.213,fir],[.398,-.249,.055,brass],[.366,-.192,.02,black]]){
   rod([0,1.644,z],[0,1.644,z+d],r,m,32)
  }
  disc(0,1.644,-.168,.352,6)
  zone('Zástupné · vážení')
  beam([0,1.644,-.157],[.214,1.823,-.157],.012,.018,red)
  rod([0,1.644,-.157],[0,1.644,-.131],.027,black)
  sack(.023,.247,.155,.909,true)
  zone('Váha a obilí')
  block(0,0,1.222,1.071,0,2.073)
 })
 row(6.141,0,-2.095,2,2,.079)
 row(10.776,0,-3.83,2,2,-.11)
 row(6.782,0,4.031,3,2,PI-.022)
 at(10.971,-1.412,-1.036,()=>{
  table(0,0,0,1.758,.795,.876)
  for(let j=0;j<4;j++){
   let x=.055+j*.211,h=.13+.028*j,r=.054+j*.012
   lathe(x,.876,.04,[[0,r],[h*.66,r],[h*.76,r*.48],[h*.89,r*.48],[h*.904,r*.72],[h,r*.72]],j===3?black:brass)
   lid(x,.876+h,.04,.72*r,j===3?black:brass)
  }
  book(-.411,.878,.027,.483,.447,.044,old)
  spread(-.411,.923,.027,.455,.435,5)
  lantern(-.67,.88,-.211)
 })
 at(11.827,-1.803,-PI/2,()=>{
  box(0,1.649,0,.821,1.014,.06,old)
  art(0,1.642,.032,.751,.915,13)
  for(const s of [-1,1]){
   box(.392*s,1.642,.038,.033,.98,.038,old)
   box(0,1.642+.477*s,.038,.76,.036,.038,old)
   for(let v of [-1,1])rod([s*.391,1.642+v*.476,.056],[s*.391,1.642+v*.476,.065],.008,brass)
  }
 })
 grainBin(8.143,0,-4.217,1.566,.906)
 lantern(6.559,2.047,-2.581,2.998,true)
 // Bag filling chutes beside the mill, with slide gates.
 for(let [x,z] of [[3.09,1.23],[4.424,1.23]])at(x,z,PI,()=>{
  for(let s of S)box(.527*s,1.399,-.291,.095,2.798,.105,wood)
  funnel(0,-.061,1.493,.789,1.075,.874,.273,.275,fresh)
  box(0,2.598,-.061,1.076,.646,.876,wood)
  box(0,1.387,-.06,.266,.248,.251,iron)
  box(.095,1.538,.121,.492,.033,.41,black)
  rod([.277,1.51,.313],[.485,1.728,.401],.016,iron,8)
  box(0,.151,-.061,.841,.302,.728,old)
  // A shaped, open flour sack is installed with the filling system.
  block(0,-.031,1.126,.925,0,2.67)
 })
 // Wheeled hand barrow at the dispatch door, open between the handles.
 at(8.896,3.536,PI-.188,()=>{
  for(let j of S){
   at(j*.445,0,PI/2,()=>wheel(0,.347,0,.329,.065,old,20,9))
   beam([j*.273,.329,.436],[j*.273,.842,-1.076],.076,.076,fresh)
   box(j*.272,.206,-.374,.064,.412,.066,wood)
  }
  rod([-.546,.351,0],[.546,.351,0],.052,black)
  for(let k=0;k<6;k++)box(0,.555,-.464+.163*k,.738,.064,.155,wood)
  for(let j of S)box(j*.319,.878,-.514,.071,.616,.091,old)
  for(let i=0;i<3;i++)box(0,.706+i*.171,-.535,.724,.139,.063,wood)
  zone('Zástupné · rudl')
  sack(0,.587,-.061,.846,false)
  zone('Váha a obilí')
  block(0,-.286,.975,1.581,0,1.46)
 })
 // The supply hoppers are now lined up with the inlets of the roller mills.
 row(-5.621,F,-2.084,3,1,PI/2,false)
 row(-4.664,F,3.356,3,2,PI,false)
 grainBin(-4.47,F,-4.408,2.36,1.114,0,.872)
 grainBin(2.52,F,1.219,1.196,.887,PI)
 // Benches for the next wheat sacks beside the store and the rear wall.
 for(const [x,z] of [[-4.04,2.411],[-1.21,-5.015]]){
  box(x,F+.454,z,.796,.081,.639,old)
  for(const u of S)for(const v of S)box(x+.302*u,F+.208,z+.224*v,.074,.416,.081,wood)
  block(x,z,.796,.639,F,1.18)
 }
 lantern(-2.586,F+1.98,-2.246,F+2.824,true)
 lantern(3.633,F+1.98,.641,F+2.824,true)

 // Under the roof, parallel shafts, timber chutes and the sack hoist.
 zone('Podkroví a pohon')
 for(let x of [-6.053,5.74]){
  grainBin(x,A,2.626,2.694,.843,PI,.512)
  for(let s of S)beam([x+.954*s,A+.619,2.374],[x+.751*s,A+1.274,2.028],.118,.103,old)
  box(x,A+1.216,2.01,2.141,.163,.167,wood)
  at(x,2.061,PI,()=>{
   funnel(0,0,A+.524,.673,.767,.715,.29,.248,wood)
   beam([.132,A+1.18,0],[1.767,A+2.227,.848],.261,.318,fresh)
  })
 }
 at(-4.148,-2.14,PI/2,()=>{
  box(0,A+.93,0,.958,1.866,.754,wood)
  for(let s of S)box(s*.451,A+.925,.406,.077,1.86,.126,old)
  for(let y of [.123,.726,1.45,1.815])box(0,A+y,.397,1.09,.135,.117,old)
  wheel(0,A+1.109,.559,.329,.065,rust,18)
  rod([0,A+1.109,.302],[0,A+1.109,.541],.039,iron,14)
  beam([0,A+1.72,0],[1.312,A+2.248,.064],.281,.346,old)
  block(0,.086,.991,1.281,A,1.95)
 })
 bend(t=>[-.553+.061*cos(PI+t*PI*1.72),A+1.39+.061*sin(PI+t*PI*1.72),-.84],.012,iron,9)
 lantern(-2.181,A+2.037,.624,A+3.156,true)
 row(-9.835,A,-1.682,2,1,-.32,false)
 row(6.777,A,-1.741,4,1,0,false)
 barrel(10.378,A,.713,.365,.89)
 lantern(-1.917,B+2.04,-1.347,B+2.842,true)
 row(-6.977,B,3.955,4,2,PI,false)
 for(let i=0;i<4;i++)barrel(-9.859+i*1.085,B,-3.751,range(.391,.469),range(.849,1.136),old)
 // East cellar. Keep the two exits and the view through the brick arch clear.
 barrel(6.842,B,-4.14,.47,1.09)
 barrel(7.929,B,-4.234,.43,.933,old)
 barrel(7.425,B,-3.148,.415,1.04)
 lantern(7.425,B+1.003,-3.148,0,true)
 barrel(11.309,B,-.554,.442,1.04)
 barrel(10.545,B,-.086,.352,.858)
 for(let j=0;j<5;j++)beam([6.079+j*.169,B+.015,-3.1],[5.806+j*.121,B+1.481+j*.158,-4.17],.171,.066,j%2?fresh:old)
 block(6.289,-3.658,.973,1.184,B,2.12)
 // A view into the wheel pit from the east walk.
 lantern(6.049,B+1.925,2.035,-.115,true)
 lantern(9.539,B+1.992,4.608,-.118,true)
 // Workbench, saw, planes, mallet, square and the cutting trestles in the timber store.
 zone('Truhlářská dílna')
 at(-10.79,-.127,PI/2,()=>{
  table(0,0,0,2.536,.807,.836,old)
  for(let s of S)box(s*.991,1.69,-.637,.153,.357,.33,old)
  box(0,1.698,-.461,2.386,.677,.067,wood)
  for(let s of S)box(0,1.703+s*.317,-.399,2.428,.077,.061,old)
  for(let j=0;j<6;j++){
   let x=-.98+j*.186
   box(x,1.763,-.363,.062,.293,.051,j%2?fresh:old)
   box(x,1.508,-.363,.042,.213,.023,iron)
   box(x,1.735,-.418,.043,.039,.175,black)
  }
  // Saw blade with cut teeth and a wooden grip.
  face([[.181,1.549,-.382],[.998,1.549,-.382],[.998,1.817,-.382],[.181,1.668,-.382]],iron)
  for(let i=0;i<24;i++)face([[.179+i*.034,1.553,-.381],[.197+i*.034,1.522,-.381],[.213+i*.034,1.553,-.381]],iron)
  box(1.043,1.682,-.353,.174,.26,.082,wood)
  rod([.85,1.736,-.464],[.85,1.736,-.346],.014,iron,8)
  box(1.081,1.687,-.306,.071,.167,.017,black)
  box(.022,.883,.06,1.614,.082,.219,fresh)
  box(.336,.986,.042,.372,.128,.116,wood)
  beam([.223,.971,.044],[.314,1.117,.044],.094,.034,iron)
  beam([-.737,.845,.273],[-.41,.869,-.205],.045,.044,fresh)
  beam([-.558,.903,-.26],[-.287,.903,-.078],.119,.11,old)
  // Vise
  box(.728,.732,.483,.425,.218,.204,old)
  rod([.728,.717,.524],[.728,.717,.717],.058,iron)
  rod([.728,.531,.669],[.728,.903,.669],.019,wood)
  lantern(-.99,.836,.01,0,true)
 })
 for(let z of [1.971,3.934])at(-7.627,z,0,()=>{
  for(let s of S)for(let k of S)beam([s*.614,0,k*.176],[s*.431,.787,k*.079],.072,.081,wood)
  box(0,.811,0,1.487,.115,.188,old)
 })
 for(let j=0;j<3;j++)box(-7.58+j*.26,.916,2.976,.247,.097,3.424,pick([wood,fresh,old]))
 block(-7.627,2.963,1.29,3.378,0,.984)
 barrel(-10.964,0,4.328,.381,.834,old)
 block(-9.222,-1.485,1.46,.21,0,1.412)
 lantern(-8.963,2.032,.136,3.008,true)
 lantern(-2.221,2.042,.658,3.013,true)
 lantern(.093,2.02,-.427,3.01,true)
 zone('Světnice a kuchyň')
 at(11.286,1.067,-PI/2,()=>{
  for(let s of S)box(s*.211,F+1.28,-.352,.027,.497,.176,wood)
  rod([0,F+1.623,-.599],[0,F+1.623,-.407],.154,wood,24)
  box(-.314,F+.691,.313,.301,.083,.045,old)
 })
 zone('Váha a obilí')
 box(11.915,1.65,-1.803,.159,.248,.476,old)
 zone('Světnice a kuchyň')
 for(let [x,y,z,w] of [[-.336,.58,.589,.51],[.31,1.34,.392,.633],[.404,.59,.59,.38]]){
  for(let u of [.21,.41])rod([10.855+x+w*u,F+y+.019,z-4.259],[10.855+x+w*u,F+y+.019,z-4.217],.012,brass,8)
 }
}
