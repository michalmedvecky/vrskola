import {barn} from './barn-site.mjs'

// Square shingles laid corner down. Half-step offsets are in the same grid as
// the grey covering. The left ornament is partly hidden in the drone view.
function ornament(i,j){
 const x=i,y=j-6
 if(y<0||y>10)return false
 if(x<=-6){
   const u=x+16
   return Math.abs(u)+Math.abs(y-5)===5||Math.abs(u+5)+Math.abs(y-5)===5||
     Math.abs(u-4)===Math.min(y,10-y)&&u>=4||u===0&&y%2===0
 }
 const pattern=[
   [0,6,8,10,16,22,24,26],
   [-1,15,17],
   [-2,0,6,10,14,18,22],
   [-3,17],
   [0,6,8,10,18,22],
   [17],
   [0,10,16,22,24,26],
   [15],
   [0,6,10,14,22,26],
   [-1,1,7,9,15,23,25],
   [-2,0,2,8,14,16,18,22,24,26]
 ]
 return pattern[y].includes(x)
}

export function buildBarn({zone,box,at,beam,face,rod,wheel,old,wood,dark,grey,iron,black,rock,brick,tint,mat,range}){
 const {w,d,edge,ridge,floor,door}=barn
 const [L,R]=door
 const {sin,cos,PI,abs}=Math
 const straw=mat('leaves',0xffda83,2.12)
 const shade=()=>tint(old,range(.57,1.05))
 const post=mat('oak',0xe8c5a5,.84)
 const board=(x,y,z,w,h,m=shade())=>box(x,y+h/2,z,w,h,.066,m,1.65)
 const loft=floor+.97,gate=floor+3.06,stick=edge+.18
 at(barn.x,barn.z,barn.angle,()=>{
  zone('Vedlejší stavby · stodola · základy a mlat')
  // Stone plinth and raised bays on each side of the drive-through.
  box((L+R)/2,floor-.13,0,R-L,.26,d*2+.24,mat('soil',0xf3dcad),.59)
  for(const s of [-1,1]){
   const outer=s*w,inner=s<0?L:R,width=abs(outer-inner),x=(outer+inner)/2
   for(const v of [-1,1]){
    const gap=s>0&&v===1
    box(x,loft/2-.16,v*(d-.17),width,loft+.14,.37,rock,.83)
    box(x,loft-.044,v*(d-.15),width,.084,.425,grey,.65)
    if(gap){
     box(4.27,loft-.38,d+.026,.88,.44,.022,dark)
     box(4.27,loft-.137,d+.032,1.16,.122,.11,brick)
    }
   }
   for(const u of [outer-s*.18,inner+s*.19])box(u,.925,0,.37,2.14,2*d-.73,rock,.79)
   for(let j=0;j<23;j++){
    box(x,loft-.19,-d+.245+j*.38,width-.04,.16,.17,old,1.75)
    for(const k of [-1,1])box(x,loft+.024,-d+.245+j*.38+k*.094,width-.06,.063,.184,shade(),2.1)
   }
  }
  zone('Vedlejší stavby · stodola · stěny')
  for(const sign of [-1,1]){
   const z=sign*(d-.082)
   for(const x of [-w+.15,L-.106,R+.106,4.87,w-.15]){
    box(x,(loft+stick)/2,z,.214,stick-loft,.198,post,1.2)
    if(x===L-.106||x===R+.106)box(x,loft-.41,z,.234,.81,.21,old)
    const dir=x<0?1:-1
    beam([x,stick-1.23,z],[x+dir*1.14,stick-.08,z],.148,.147,post,1.46)
   }
   for(const h of [loft+.131,gate-.12])for(const [a,b] of [[-w,L],[R,w]])
     box((a+b)/2,h,z,b-a,.186,.155,post,1.6)
   for(const h of [gate+.093,stick-.098])box(0,h,z,w*2,.183,.201,post,1.8)
   // Uninterrupted boarding above the open passage and a loading hatch to the right.
   for(const [a,b,base] of [[-w,L,loft],[L,R,gate],[R,2.87,loft],[2.87,4.88,5.51],[4.88,w,loft]]){
    const bottom=sign<0&&a===2.87?loft:base
    const n=Math.ceil((b-a)/.228),width=(b-a)/n
    for(let i=0;i<n;i++){
     board(a+width*(i+.5),bottom,sign*(d+.034),width-range(.009,.023),stick-bottom,shade())
    }
   }
   // Timber gable, vent and the cross rails visible through the gaps.
   at(sign*(w-.018),0,sign*PI/2,()=>{
    const n=39,pitch=2*d/n
    for(let i=0;i<n;i++){
     const x=-d+(i+.5)*pitch
     const top=ridge-.192-abs(x)*.638,h=top-loft
     if(abs(x)<.41)board(x,loft,.031,pitch-.036,3.8)
     else board(x,loft,.031,pitch-.036,h)
     if(abs(x)<.41)board(x,loft+5.23,.031,pitch-.036,h-5.23)
    }
    for(const y of [loft+.174,loft+1.57,loft+3.7,loft+5.26]){
     const span=Math.min(2*d,2*(ridge-y-.23)/.638)
     box(0,y,-.078,span,.17,.149,post,1.84)
    }
    for(const x of [-3.88,-1.84,1.84,3.88]){
     const h=ridge-.28-loft-abs(x)*.64
     box(x,loft+h*.5,-.156,.168,h,.145,wood,1.68)
    }
    for(const p of [-1,1])box(p*.453,loft+4.49,-.029,.117,1.56,.14,old)
    for(const p of [-1,1])beam([p*4.09,loft+.22,-.164],[p*1.9,loft+1.64,-.164],.12,.129,old,2)
   })
  }
  for(const x of [2.83,4.91])box(x,3.82,d+.064,.128,3.56,.147,shade(),1.42)
  for(const h of [loft+.121,4.04,5.48])box(3.88,h,d+.06,2.17,.155,.187,wood,1.33)
  beam([2.94,loft+.2,d-.09],[4.77,3.95,d-.09],.103,.118,shade(),2)
  // Two open sliding doors on a rail, with forged hangers and straps.
  box((L+R)/2,gate+.32,d+.18,9.34,.073,.064,black,2)
  for(const s of [-1,1]){
   const u=s<0?L-1.139:R+1.117
   for(let i=-5;i<=5;i++)board(u+.201*i,floor+.119,d+.151,.197,3.018,tint(old,range(.84,1.35)))
   for(const y of [floor+.34,gate-.09])box(u,y,d+.218,2.21,.145,.096,post,1.55)
   beam([u+s*1.02,floor+.395,d+.218],[u-s*1.02,gate-.169,d+.218],.105,.106,old,2.5)
   for(const k of [-1,1]){
    const x=u+k*.78
    box(x,gate+.117,d+.281,.058,.64,.04,black)
    rod([x,gate+.405,d+.154],[x,gate+.405,d+.29],.083,iron,12)
    for(const y of [gate-.089,floor+.34])rod([x,y,d+.248],[x,y,d+.293],.03,black,7)
   }
   const x=u-s*.856
   box(x,2.96,d+.226,.1,.367,.043,black)
   rod([x,2.86,d+.284],[x,3.063,d+.284],.021,iron,8)
   for(const h of [2.86,3.063])rod([x,h,d+.228],[x,h,d+.284],.021,iron,8)
  }
  zone('Vedlejší stavby · stodola · vazby')
  for(const x of [-w+.29,L-.12,R+.12,w-.29]){
   box(x,stick-.091,0,.206,.244,d*2+.45,wood,1.54)
   for(const s of [-1,1]){
    beam([x,stick-.035,s*(d-.23)],[x,ridge-.223,0],.195,.214,post,1.36)
    beam([x,stick-1.23,s*(d-.216)],[x,stick-.221,s*(d-1.32)],.15,.151,wood,1.51)
   }
   box(x,(stick+ridge)/2-.187,0,.184,ridge-stick-.084,.194,post,1.3)
   box(x,stick+1.15,0,.168,.17,4.85,wood,1.56)
  }
  for(const z of [-2.64,0,2.64])box(0,ridge-.492-abs(z)*.64,z,w*2+.32,.174,.196,post,1.55)
  for(const s of [-1,1]){
   for(let j=0;j<18;j++){
    const x=-w+.06+j*(2*w-.12)/17
    beam([x,ridge-.307,0],[x,edge-.314,s*5.09],.142,.166,shade(),1.28)
   }
   for(let j=0;j<23;j++){
    const z=(j+.5)*5.11/23,y=ridge-.169-z*.638
    beam([-w-.37,y,z*s],[w+.37,y,z*s],.218,.111,shade(),2)
   }
  }
  zone('Vedlejší stavby · stodola · krytina s letopočtem')
  const cover=mat('iron',0xf1f4ff,2.54),mark=mat('iron',0xf65e50,2.05)
  const width=8.12,depth=5.1,along=width/15,step=depth/24
  for(const sign of [-1,1]){
   const roof=(u,t,y=0)=>[u,ridge+(edge-ridge)*t/depth+y,sign*t]
   const base=[roof(-width,0),roof(width,0),roof(width,depth),roof(-width,depth)]
   face(sign>0?base.reverse():base,dark,null,2)
   // Inset each diamond above the lining and clip the edge course.
   for(let j=0;j<=24;j++)for(let i=-30+j%2;i<=30;i+=2){
    const u=i*.5*along,t=j*step
    const h=.026+range(-.004,.005),w=.488*along,k=.975*step
    const pts=[roof(u,t-k,h),roof(u+w,t,h+.003),roof(u,t+k,h+.013),roof(u-w,t,h+.003)]
     .filter(([x,y,z])=>abs(x)<width+.005&&z*sign>=-.001&&z*sign<=depth+.001)
    if(pts.length<3)continue
    face(sign>0?pts.reverse():pts,tint(sign>0&&ornament(i,j)?mark:cover,range(.79,1.15)),null,2)
   }
   for(const x of [-width,width])beam(roof(x,0),roof(x,depth,-.035),.108,.163,old,2)
   beam(roof(-width,depth,-.063),roof(width,depth,-.063),.121,.189,post,2)
  }
  rod([-width-.05,ridge+.031,0],[width+.05,ridge+.031,0],.102,iron,9)
  const drain=1.89
  rod([drain,edge+.079,5.14],[drain,ridge+.099,-.03],.035,rustMetal(),8)
  beam([drain,edge+.065,5.14],[drain,edge-.41,d+.337],.069,.074,iron)
  rod([drain,edge-.41,d+.337],[drain,floor+.33,d+.337],.041,iron)
  for(let j=0;j<3;j++)box(drain,2.47+j*1.69,d+.21,.097,.043,.343,iron)
  function rustMetal(){return mat('iron',0xbf7652,1.13)}


  zone('Vedlejší stavby · seník')
  // An uneven hayrick, built as nested rings with individual pieces of straw.
  const hay=(x,z,a,b,h)=>{
   const at=(t,j)=>{
    const angle=Math.PI*j/12,r=(1-.93*Math.pow(t,3.8))*(1+.043*sin(j*13.76+t))
    return [x+a*r*cos(angle),loft+.042+t*h+.063*sin(j*4.11)*t,z+b*r*sin(angle)]
   }
   for(let j=0;j<24;j++)for(let i=0;i<6;i++){
    const t=i/6,r=(i+1)/6
    face([at(t,j),at(r,j),at(r,j+1),at(t,j+1)],tint(straw,range(.88,1.12)),null,2)
    if(i===5)face([at(1,j),[x,loft+h+.094,z],at(1,j+1)],straw)
    for(let k=0;k<8;k++){
     const v=range(t,r),n=range(j,j+1),p=at(v,n),u=range(-.34,.34)
     face([p,[p[0]+.015,p[1]+.027,p[2]+.01],[p[0]+.093*cos(n*PI/12)+u,p[1]+range(.06,.235),p[2]+.148*sin(n*PI/12)-u]],mat('oak',0xffda73,range(.9,2.4)))
    }
   }
  }
  hay(4.79,.23,2.94,3.69,2.04)
  hay(5.83,-1.35,1.52,2.3,2.65)
  // Rails in front of the hay, a timber ladder, and a fork.
  for(const z of [-3.23,.03,3.3])box(R+.222,loft+.75,z,.149,1.5,.142,post)
  for(const h of [.48,1.32])box(R+.145,loft+h,0,.112,.111,7.56,old,1.8)
  for(const x of [R+.352,R+.98])beam([x,loft+.058,3.87],[x+1.348,stick-.156,1.69],.083,.076,wood,.95)
  for(let j=1;j<=13;j++){
   const k=j/14
   rod([R+.352+k*1.348,loft+.058+k*(stick-loft-.214),3.87-k*2.18],[R+.98+k*1.348,loft+.058+k*(stick-loft-.214),3.87-k*2.18],.029,wood,7)
  }
  for(const z of [-2.64,.18,2.64]){
   rod([L-.45,loft+.069,z],[L-3.98,loft+1.64,z],.081,wood,8)
   rod([L-3.98,loft+1.64,z],[L-1.11,loft+.091,z+.56],.061,old,7)
  }
  for(let j=0;j<19;j++){
   const z=-2.13+(j%5)*.49,h=loft+.148+Math.floor(j/5)*.176
   beam([-7.48,h,z],[L-.36,h+.013,z+.15],.212,.163,shade(),1.4)
  }
  at(L-.548,2.66,-1.11,()=>wheel(0,loft+.97,0,.904,.123,wood,36,12))
  rod([L-.273,loft+.09,.694],[L-.45,loft+2.7,.243],.035,wood)
  for(let j=-1;j<=1;j++)rod([L-.45,loft+2.67,.243],[L-.47+j*.125,loft+3.06,.186],.023,black,7,.01)
 })
}
