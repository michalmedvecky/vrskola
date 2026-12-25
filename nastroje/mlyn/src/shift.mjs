import {stands,filling,clamp} from './material-route.mjs'
const {cos,sin,PI,atan2,hypot,abs,min,max,sqrt}=Math,T=2*PI
export const F=3.1208,scale=[8.211,.241,-1.471],cart=[8.887,.5873,3.546]
export const plus=(t,n=14)=>((t%n)+n)%n
const mix=(x,y,t)=>x+(y-x)*t,blend=(x,y,t)=>x.map((v,i)=>mix(v,y[i],t))
export const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const range=(t,a,b,c,d)=>smooth(a,b,t)-smooth(c,d,t)
const arc=a=>atan2(sin(a),cos(a)),turn=(a,b,t)=>a+arc(b-a)*t
const pulse=(t,at,width)=>Math.exp(-(((t-at)/width)**2))
// A moving foot is interpolated between two fixed world-space footprints.
// Phase, not elapsed time, sets the spacing. Short steps at a pivot don't slide.
function path(keys,t){
 let j=0
 while(j<keys.length-2&&t>keys[j+1][0])j++
 const [a,x,z,q]=keys[j],[b,X,Z,Q]=keys[j+1],u=clamp((t-a)/(b-a))
 const ramp=.135,w=u<ramp?.5*u*u/ramp:u>1-ramp?1-ramp-.5*(1-u)**2/ramp:u-.5*ramp
 const m=w/(1-ramp)
 const rotateFrom=keys[j+1][4]||0
 return [mix(x,X,m),mix(z,Z,m),turn(q,Q,smooth(rotateFrom,1,u))]
}
function phaseAt(keys,t,inv=false){
 let j=0,i=+inv
 while(j<keys.length-2&&t>keys[j+1][i])j++
 const a=keys[j],b=keys[j+1]
 return mix(a[1-i],b[1-i],(t-a[i])/(b[i]-a[i]))
}
function pose(keys,tempo,t,y,id){
 const [x,z,angle]=path(keys,t)
 const [u,v,a]=path(keys,t-.1),[U,V,A]=path(keys,t+.1)
 const walk=clamp((hypot(U-u,V-v)+.255*abs(arc(A-a)))/.20)
 const cycle=phaseAt(tempo,t),beat=T*cycle
 const feet=[-1,1].map(s=>{
  const shift=s===1?.5:0,phase=plus(cycle+shift,1),m=smooth(.571,1,phase)
  function anchor(phase){
   const time=phaseAt(tempo,phase,true),[X,Z,r]=path(keys,time)
   const [P,Q,before]=path(keys,time-.23),[R,S,after]=path(keys,time+.23)
   const planted=1-clamp(hypot(R-P,S-Q)/.434)
   const pivot=clamp(abs(arc(after-before))/.982)
   const width=.108+planted*(id===3?.032:.046)+.046*pivot,lead=s*planted*(id===2?.071:.042)*(1-pivot)
   return [X+width*s*cos(r)+lead*sin(r),Z-width*s*sin(r)+lead*cos(r),r+s*(.071+.1*planted+.21*pivot)]
  }
  const f=cycle+.28-phase,[X,Z,r]=anchor(f),[X2,Z2,r2]=anchor(f+1)
  const stride=clamp(hypot(X-X2,Z-Z2)*1.13+.336*abs(arc(r2-r)))
  const lift=sin(PI*m)*stride,dir=turn(r,r2,m)
  const dx=mix(X,X2,m)-x+.03*lift*s*cos(dir),dz=mix(Z,Z2,m)-z-.03*lift*s*sin(dir)
  // Roll off the toe, swing, then touch the heel down. Pivot about the sole
  // so the planted part of the boot remains stationary under load.
  let strike=stride
  if(phase<.103){
   const [px,pz,pr]=anchor(f-1)
   strike=clamp(hypot(X-px,Z-pz)*1.13+.336*abs(arc(r-pr)))
  }
  const pitch=.314*stride*range(phase,.404,.623,.648,.825)
    -.135*strike*(phase<.103?1-smooth(0,.103,phase):smooth(.78,.974,phase))
  const c=cos(pitch),s0=sin(pitch)
  const base=max(.087*c-.075*s0,.067*c+.048*s0+hypot(.023*c,.146*s0))
  const roll=.09*s0+(pitch>0?.136:-.075)*(1-c)
  const stepX=dx+roll*sin(dir),stepZ=dz+roll*cos(dir)
  return [stepX*cos(angle)-stepZ*sin(angle),base-.09+.061*lift,stepX*sin(angle)+stepZ*cos(angle),arc(dir-angle),pitch,phase,stride]
 })
 const lateral=-sin(beat)*walk,up=-cos(2*beat)*walk
 return {x,y,z,angle,feet,walk,beat,lateral,up,swing:0,bend:0,look:.13,lookSide:.19*sin(t*.8976),
  grip:0,load:0,effort:0,reach:0,tip:0,settle:0,targets:[[0,0,0],[0,0,0]],breathe:t*T*4/14+id*1.83,
  turn:clamp(abs(arc(A-a))/.45)*Math.sign(arc(A-a)),time:t}
}
const world=(p,[x,y,z])=>[p.x+cos(p.angle)*x+sin(p.angle)*z,p.y+y,p.z-sin(p.angle)*x+cos(p.angle)*z]
const local=(p,[x,y,z])=>[(x-p.x)*cos(p.angle)-(z-p.z)*sin(p.angle),y-p.y,(x-p.x)*sin(p.angle)+(z-p.z)*cos(p.angle)]
// Asymmetric grip. One forearm scoops the low fold, the other steadies the upper half.
function grip(p,bag,low,tie=0){
 const [x,y,z]=local(p,bag.at),{radius:r,tilt,empty=0,flour}=bag
 const roll=bag.roll||0,high=p.tip
 p.targets=[-1,1].map(s=>{
  const below=s===low,strain=p.load*(1-p.bend*.83)
  let dx,dy,dz
  if(flour){
   dx=s*mix((below?.242:.244)-(below?.033:.006)*strain,.076,tie)
   dy=mix(below?-.073-.128*strain:.022+.024*strain,.248,tie)
   dz=mix((below?.016:.035)+.016*strain,-.028,tie)
  }else{
   dx=s*(r+(below?.008:.015)-.005*strain-(below?.01:.009)*high)
   dy=(below?-.106-.054*strain:.074)+(below?-.053:.041)*high
   dz=(below?.009:.029)*(1-empty)
  }
  const X=dx*cos(roll)-dy*sin(roll),Y=dy*cos(roll)+dx*sin(roll)
  return [x+X,y+Y*cos(tilt)-dz*sin(tilt),z+Y*sin(tilt)+dz*cos(tilt)]
 })
 p.low=low;p.tie=tie
 bag.hold=p.grip;bag.palms=p.targets.map(q=>world(p,q));bag.load=p.load
}
export const supplyFlow=(time,j)=>range(plus(time+7*j),5.19,5.52,8.81,9.10)
export function supply(time,j){
 const t=plus(time+7*j),[x,,z]=stands[j],s=j?1:-1
 const X=j?-1.21:-4.04,Z=j?-5.015:2.411,D=z-s*.956,S=Z+s*.729
 const facing=j?0:PI,idle=j?PI:0,walk=atan2(x-X,D-S)
 const keys=[[0,X,S,idle],[1.21,X,S,idle],[2.05,X,S,walk],[4.03,x,D,facing],[10.05,x,D,facing],[10.98,x,D,walk+PI],[13.17,X,S,idle],[14,X,S,idle]]
 const tempo=[[0,0],[1.16,1.17],[2.05,2.94],[4.03,j?4.5:5.5],[10.05,j?10.5:11.5],[11,j?12.25:13.25],[13.21,j?13.75:15.75],[14,j?14.5:16.5]]
 const p=pose(keys,tempo,t,F,j),pick=smooth(.681,1.47,t),put=smooth(13,13.87,t)
 const raise=range(t,3.88,5.02,9.49,10.36),tip=range(t,4.35,5.61,9.08,10.04)
 const empty=smooth(5.47,9.24,t),full=1-empty,held=pick-put
 const shake=(.008+.038*empty)*sin(11.9*t+j*1.9)*tip
 const height=.658-.155*empty,radius=.181-.062*empty
 p.grip=range(t,.011,.59,13.512,13.965)
 p.tip=tip
 p.bend=.534*(1-held)+.147*pulse(t,.714,.252)+.21*pulse(t,3.97,.264)+.192*tip
 p.load=range(t,.585,1.34,9,10)*full
 p.effort=.57*p.load+.46*pulse(t,.82,.238)+.58*pulse(t,4.57,.412)+.22*tip
 p.reach=.082*p.bend+.053*tip
 p.look=.246+.49*p.bend-.28*raise+.17*tip+.044*full+.088*p.walk
 p.lookSide=.125*p.turn+.05*sin(t*1.795+j)
 const tilt=-.21*held*(1-raise)+.43*raise+1.822*tip+1.75*shake
 const roll=held*(s*(.079-.11*tip)+.038*p.lateral*full)
 const bodyY=1.054+.013*p.up-.037*p.walk*full-.099*empty
 const heave=.026*pulse(t,1.404,.166)-.024*pulse(t,1.616,.159)-.044*pulse(t,4.04,.212)
 const target=world(p,[s*.033+.032*p.lateral+.021*tip*sin(6.7*t),mix(bodyY,1.638,raise)+heave+shake,.312+.085*raise+.263*tip-.036*empty+.013*p.up])
 const rest=[X,F+.495+height*.5,Z+s*(.087+.035*empty)]
 const at=blend(rest,target,held)
 const bag={at,angle:p.angle,tilt,roll,radius,height,empty,close:0,press:1-held}
 grip(p,bag,s)
 // Match the exact YXZ rotation of the deformed sack's mouth.
 const h=height/2,dx=-sin(roll)*h,dz=cos(roll)*sin(tilt)*h
 const mouth=[at[0]+cos(p.angle)*dx+sin(p.angle)*dz,at[1]+h*cos(roll)*cos(tilt),at[2]-sin(p.angle)*dx+cos(p.angle)*dz]
 const flow=range(t,5.19,5.52,8.81,9.10)
 const level=-.053+.066*(smooth(5.2,9.3,t)-t/14)
 return {p,bag,mouth,flow,s,level}
}

// Allow the mass to lag the shoulders, including a damped rebound after impact.
function flour(p,at,rotation,carry,press,low,close=1,tie=0){
 const tilt=carry*(-.205+.021*p.up-.021*p.walk*sin(p.beat*2)+p.swing*.84)
 const roll=carry*(.097*low+.027*p.lateral-.046*p.turn)
 const bag={at,angle:rotation,tilt,roll,radius:.261,height:.686,close,flour:true,press}
 grip(p,bag,low,tie)
 return bag
}
function carried(p,low,heave){
 return world(p,[low*.023+.026*p.walk*(-sin(p.beat-.34)),1.035+.014*p.up-.021*p.walk+heave,.372+.009*p.up-.019*p.load+p.swing])
}
function porter(time){
 const t=plus(time),j=plus(time,28)<14?1:0,x=filling[j],x2=filling[1-j]
 const wait=.477,ang=atan2(scale[0]-7.815,scale[2]+.857)
 const dir=atan2(7.815-x,-1.022)
 const keys=[[0,x,wait,0],[1.285,x,wait,0],[1.947,x,.161,.04],[2.618,x,.165,dir],[6.71,7.815,-.857,ang,.75],[8.29,7.815,-.857,ang],[8.854,7.766,-.792,-1.82],[9.36,7.405,-.548,-1.371],[12.879,x2,.14,-1.393],[13.491,x2,wait,0],[14,x2,wait,0]]
 // Start the step round the corner before accelerating into the aisle.
 const tempo=[[0,0],[1.18,1.25],[2.56,3],[6.72,j?7:8],[8.27,j?8.6:9.6],[9.13,j?10.3:11.3],[12.88,15.1],[13.49,15.9],[14,16.45]]
 const p=pose(keys,tempo,t,0,2)
 const tie=1-smooth(.805,1.48,t),close=smooth(.227,.999,t)
 const lift=smooth(1.503,2.362,t),set=smooth(6.76,7.857,t)
 p.bend=.776*range(t,.021,.55,1.59,2.399)+.264*pulse(t,1.493,.281)+.966*range(t,6.569,7.868,8.094,8.938)
 p.grip=range(t,.034,.428,7.97,8.427)
 p.load=range(t,1.33,2.207,7.283,7.901)
 p.effort=p.load*.71+.616*pulse(t,1.72,.317)+.263*pulse(t,7.668,.303)
 p.reach=.031*p.bend+.043*tie*p.grip
 p.settle=.027*pulse(t,7.953,.107)
 p.look=.174+.555*p.bend+.12*tie*smooth(0,.35,t)+.14*pulse(t,2.64,.52)+.129*pulse(t,6.49,.6)-.12*pulse(t,8.75,.39)
 p.lookSide=.193*p.turn+.091*sin(t*1.346)+.147*pulse(t,5.947,.723)
 p.swing=.034*pulse(t,6.724,.178)-.014*pulse(t,6.982,.143)-.015*pulse(t,2.52,.194)
 const heave=.032*pulse(t,2.291,.145)-.026*pulse(t,2.501,.143)+.032*pulse(t,6.785,.226)
 const to=carried(p,1,heave)
 const lower=smooth(6.999,7.856,t)
 const from=[x,.645,1.291-.268*smooth(1.032,1.723,t)]
 const at=blend(blend(from,to,lift),[scale[0],scale[1]+.343,scale[2]],set)
 at[1]=mix(mix(from[1],to[1],smooth(1.527,2.29,t)),scale[1]+.343,lower)
 const press=1-lift+smooth(7.735,7.861,t)+.58*pulse(t,7.891,.087)
 const bag=flour(p,at,turn(p.angle,-.278,smooth(7.118,7.86,t)),lift-set,press,1,close,tie)
 return {p,bag,j,t}
}
function miller(time){
 const t=plus(time-7.5)
 const A=9.081,B=-1.172,point=atan2(scale[0]-A,scale[2]-B)
 const keys=[[0,A,B,point],[3.039,A,B,point],[4.024,8.891,-.863,0],[7.324,8.887,2.664,0],[8.406,8.887,2.664,0],[9.435,8.885,2.493,-PI],[12.42,8.99,-.825,-PI],[13.315,A,B,point],[14,A,B,point]]
 const tempo=[[0,0],[3,3],[4,4],[7.37,8],[8.4,9],[9.42,11],[12.41,14.24],[13.37,15.44],[14,16.04]]
 const p=pose(keys,tempo,t,0,3)
 const lift=smooth(2.223,3.126,t),set=smooth(7.085,8.017,t)
 p.bend=.998*range(t,1.121,1.986,2.197,3.208)+.118*pulse(t,2.22,.19)+.68*range(t,7,8.044,8.236,9.041)
 p.reach=.121*p.bend
 p.grip=range(t,1.146,1.925,8.16,8.666)
 p.load=range(t,1.945,3.011,7.446,8.062)
 p.effort=.751*p.load+.678*pulse(t,2.476,.311)+.22*pulse(t,7.775,.27)
 p.settle=.02*pulse(t,8.073,.115)
 const reading=1-smooth(.946,1.418,t)+smooth(12.927,13.67,t)
 p.look=.145+.509*p.bend-.28*reading+.189*pulse(t,6.71,.66)
 p.lookSide=-.414*reading+.173*p.turn+.07*sin(1.346*t)
 p.swing=.031*pulse(t,7.357,.166)-.024*pulse(t,7.581,.155)-.012*pulse(t,3.396,.22)
 const to=carried(p,-1,.056*pulse(t,3.012,.186)-.023*pulse(t,3.28,.173)+.036*pulse(t,7.107,.197))
 const at=blend(blend([scale[0],scale[1]+.343,scale[2]],to,lift),[cart[0],cart[1]+.343,cart[2]],set)
 at[1]=mix(mix(scale[1]+.343,to[1],smooth(2.21,3.023,t)),cart[1]+.343,smooth(7.46,8.012,t))
 const press=1-smooth(2.206,2.438,t)+smooth(7.904,8.03,t)+.68*pulse(t,8.08,.087)
 const bag=flour(p,at,turn(-.278,p.angle,smooth(2.219,3.094,t)),lift-set,press,-1)
 return {p,bag,t}
}
export function shift(time){
 const a=porter(time),b=miller(time),t=a.t,up=[supply(time,0),supply(time,1)]
 const weight=range(t,7.745,7.961,9.73,9.994)
 const load=t<8.57?a.bag:b.bag
 const old=t<2.1?b.bag:{...b.bag,angle:0,tilt:0,roll:0,press:1,hold:0,load:0,at:[cart[0],cart[1]+.343,cart[2]]}
 return {crew:[up[0].p,up[1].p,a.p,b.p],up,t,load,old,weight,j:a.j}
}
