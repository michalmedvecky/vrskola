import * as T from 'three'
import {worker,group,daylight} from './hands.mjs'
import {shift,smooth,F,scale,cart} from './shift.mjs'
import {bagPoint,bagState} from './material-route.mjs'
const {cos,sin,PI}=Math
function contact(parent,r,d){
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{amount:{value:.55}},
  vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 p;uniform float amount;void main(){float a=max(0.,1.-dot(p,p));gl_FragColor=vec4(.092,.044,.02,amount*a*a);}'})
 const m=new T.Mesh(new T.PlaneGeometry(r,d),material);m.rotation.x=-PI/2;parent.add(m);return m
}
function bundle(parent,map){
 const g=group(parent,'Přenášený pytel'),n=40,h=28
 const geom=new T.PlaneGeometry(1,1,n,h),p=geom.attributes.position,uv=geom.attributes.uv
 const color=new T.BufferAttribute(new Float32Array(p.count*3),3)
 geom.setAttribute('color',color)
 const cloth=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true})
 daylight(cloth)
 const o=new T.Mesh(geom,cloth);o.frustumCulled=false;g.add(o)
 const rope=new T.Mesh(new T.TorusGeometry(1,.119,7,28),new T.MeshLambertMaterial({color:0x62371f}))
 rope.rotation.x=PI/2;g.add(rope)
 const cap=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshLambertMaterial({color:0x67452a,side:T.DoubleSide}))
 cap.rotation.x=PI/2;g.add(cap)
 const dye=new T.Color(),fibres=[]
 const palms=[new T.Vector3(),new T.Vector3()],inv=new T.Quaternion()
 for(let i=0;i<p.count;i++){
  const q=(i%(n+1))/n,u=1-Math.floor(i/(n+1))/h,a=q*2*PI
  const shade=.556+.236*sin(u*PI)+.121*u,mark=u>.86&&u<.91
  dye.set(mark?0x993927:0xfff0d7).multiplyScalar(shade)
  const fold=.031*sin(5*a+2.6*u)+.016*sin(11*a-u*5)+.013*sin(9*a+12*u)
  const [X,Y,Z]=bagPoint(0,u,a,1,0)
  fibres.push({a,u,fold,ca:cos(a),sa:sin(a),X,Y:Y-.645,Z:Z-1.291,dye:dye.clone()})
  uv.setXY(i,2*q,u)
 }
 return (bag,visible=true)=>{
  g.visible=visible
  if(!visible)return
  const {at,radius:r,height:H,angle,tilt,empty=0,flour=false,close,press,load,hold}=bag
  g.position.set(...at);g.rotation.set(tilt,angle,bag.roll,'YXZ')
  inv.copy(g.quaternion).invert()
  for(let i=0;i<2;i++)palms[i].set(...bag.palms[i]).sub(g.position).applyQuaternion(inv)
  const lifted=load*(1-Math.min(1,press))
  for(let i=0;i<p.count;i++){
   const {a,u,fold,ca,sa,X,Y,Z,dye}=fibres[i]
   const foot=(1-u)**3
   const pinch=smooth(.56,.846,u)-.205*smooth(.85,.998,u)
   let x,y,z
   if(flour){
    // Full sides tighten when tied, with fine gathers under the string.
    const rib=sin(13*a+5*u)+.637*sin(17*a-4*u)
    const radius=(.207+.035*sin(PI*u)-.015*lifted*foot)*(1-.788*pinch)
    const R=radius*(1+fold+.095*pinch*rib+.136*press*foot-.304*(1-smooth(.008,.126,u)))
    x=X+(R*ca-X)*close
    z=Z+(R*sa*.929-Z)*close
    y=Y+close*((u-.5)*H-Y+(.004+.008*u)*sin(6*a+u)+.007*pinch*rib)
   }else{
    const R=r*(.878+.145*sin(u*PI)+fold-.336*smooth(.716,.965,u)+.083*sin(11*a)*empty)
    x=R*sa;z=R*ca*(1-.66*empty)+empty*.026*sin(u*PI)*sin(a*3+u);y=(u-.5)*H
   }
   const d0=palms[0],d1=palms[1]
   const crease=q=>((x-q.x)**2+(y-q.y)**2+(z-q.z)**2)
   const d=Math.min(crease(d0),crease(d1))
   const hand=hold*Math.exp(-d/.007)
   // Folds fan out from the grip. The bottom rounds off when free and
   // compresses on contact, keeping its lowest point fixed to the support.
   const gather=hand*(.115+.056*sin(26*a+16*u))+.052*hold*Math.exp(-d/.029)*sin(21*a-24*u)
   x*=1-gather;z*=1-gather*.64+.035*lifted*sin(8*a+14*u)
   z*=z<0?1-.108*lifted:1+.018*lifted
   const bottom=1-smooth(.006,.092,u)
   y+=.019*hand-.062*press*u*(1-u)*2.5+.009*sin(18*a+18*u)*hand
   y+=bottom*(-H*.5-y+.002+.026*lifted)
   if(u<.001){x=z=0;y=-H*.5-.015*lifted}
   const occlusion=(1-.52*hand)*(1-.34*lifted*Math.max(0,-z/r))*(1-.23*foot)
   color.setXYZ(i,dye.r*occlusion,dye.g*occlusion,dye.b*occlusion)
   p.setXYZ(i,x,y,z)
  }
  color.needsUpdate=p.needsUpdate=true;geom.computeVertexNormals()
  rope.visible=close>.45;rope.position.y=H*.345-.019*press;rope.scale.setScalar(.047+.16*(1-close))
  cap.position.y=H*.337-.018*press;cap.scale.setScalar(r*(flour?.221:.636));cap.scale.y*=1-.66*empty
 }
}
export function staff(scene,root,cloth){
 for(const n of root.children){
  if(n.userData.name?.startsWith('Zástupné'))n.visible=false

 }
 const floor=group(scene,'Vážení mouky'),store=group(scene,'Zásobování')
 const men=[0,1,2,3].map(i=>{
  const w=worker(i<2?store:floor,i),shadow=contact(w.root,1.12,.811),feet=[contact(w.root,.29,.465),contact(w.root,.29,.465)]
  shadow.position.y=.006
  return p=>{
   w.pose(p)
   for(let [k,[x,y,z]] of p.feet.entries()){
    feet[k].position.set(x,.007,z+.047);feet[k].material.uniforms.amount.value=.74-5*y
   }
  }
 })
 const loads=[store,store,floor,floor].map(o=>bundle(o,cloth))
 const dial=group(floor,'Ručka váhy')
 dial.position.set(8.279+.157*sin(.278),1.644,-1.69-.157*cos(.278));dial.rotation.y=-.278
 const pointer=group(dial,'Ukazatel')
 const red=new T.MeshLambertMaterial({color:0x94251a})
 const hand=new T.Mesh(new T.ConeGeometry(.014,.336,7),red);hand.position.y=.127;pointer.add(hand)
 const hub=new T.Mesh(new T.SphereGeometry(.027,12,8),new T.MeshLambertMaterial({color:0x39251a}));dial.add(hub)
 const platform=contact(floor,.85,.67),barrow=contact(floor,.69,.66)
 platform.position.set(scale[0],scale[1]+.003,scale[2]);barrow.position.set(cart[0],cart[1]+.004,cart[2])
 let lowerTime=-1,upperTime=-1,position=null
 function update(t,pos){
  store.visible=pos.y>F-2.85&&pos.y<F+2.87
  floor.visible=pos.y<2.95&&pos.y>-2.73
  // A paused or teleported viewer may reveal the other floor at the same clock time.
  const upper=store.visible&&upperTime!==t,lower=floor.visible&&lowerTime!==t
  if(!upper&&!lower)return
  const state=shift(t),{weight,old,load}=state
  if(upper){
   upperTime=t
   for(let i=0;i<2;i++){men[i](state.crew[i]);loads[i](state.up[i].bag)}
  }
  if(!lower)return
  lowerTime=t
  for(let i=2;i<4;i++)men[i](state.crew[i])
  position=load.at
  const a=state.t,elapsed=Math.max(0,a-7.92)
  // 25 kg on the sixty-division dial with brief, damped overshoot.
  pointer.rotation.z=-weight*(25*PI/30+.143*sin(elapsed*18)*Math.exp(-elapsed*3.4))
  platform.material.uniforms.amount.value=weight*.76
  barrow.material.uniforms.amount.value=.68*smooth(.19,1.21,a)*(1-smooth(11.9,12.4,a))
  loads[2](load,bagState(t,state.j).transferred)
  loads[3](old,a<12.36)
 }
 return {update,load:()=>position}
}
