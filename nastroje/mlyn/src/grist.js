import * as T from 'three'
import {staff} from './crew.mjs'
import {supply,supplyFlow} from './shift.mjs'
import {stands,spout,outlets,filling,bagsZ,cycle,share,bagState,bagPoint,clamp} from './material-route.mjs'
const {cos,sin,PI,sqrt,abs,floor}=Math,tau=2*PI
const fract=x=>x-floor(x)
const mix=(x,y,t)=>x+(y-x)*t
// All motion is a function of the mechanical time. Seeds are stable across pause, XR and cuts.
export function grist(scene,root,linen){
 const crew=staff(scene,root,linen)
 let seed=1276,strength=1,loose=true
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const seeds=Array.from({length:20000},()=>[rnd(),rnd(),rnd(),rnd(),rnd(),rnd()])
 const cups=Array.from({length:32},(_,i)=>root.children.find(o=>o.userData.name==='Kapsa '+(i+1)))
 const point=new T.Vector3()
 const groups=[0,1,2].map((k)=>{
  const o=new T.Group();o.name=['Mlýnice · melivo','Násypky a svody','Prosévání'][k]
  scene.add(o);return o
 })
 // One upload of positions for a whole floor. The kernels have a lengthwise crease,
 // meal is irregular and pale, and flour is rendered at a much smaller grain size.
 // Temporary local section through the right-hand cheek of the second mill.
 const cut=[new T.Plane(new T.Vector3(-1,0,0),-.185)]
 const hopperCut=[new T.Plane(new T.Vector3(0,0,-1),-1.947)]
 const cheek=[],clipped=[],discs=[]
 // Section the stationary casing only. The buckets, shaft and belt remain intact.
 const panels=[
  [6,'Kapsový výtah',new T.Plane(new T.Vector3(-1,0,0),-3.077)],
  [8,'Mouka · podvěsný šnek a rozbočka',new T.Plane(new T.Vector3(0,0,-1),2.336)]
 ].map(([index,name,plane])=>{
  const materials=[]
  for(let n of root.children)if(n.userData.name===name)n.traverse(o=>{if(o.isMesh)materials.push(o.material)})
  return {index,materials,plane}
 })
 for(let node of root.children){
  if(!/^(Stolice II |Rychlý válec II$|Pomalý válec II$|Podávací rýhovaný váleček II$)/.test(node.userData.name||''))continue
  node.traverse(o=>{if(o.isMesh)clipped.push(o.material)})
  if(node.userData.name.startsWith('Stolice')){
   node.traverse(o=>{if(o.isMesh)cheek.push(o.material)})
   continue
  }
  const feed=node.userData.name.startsWith('Podávací'),r=feed?.071:.14955
  const disc=new T.Group()
  disc.visible=false;discs.push(disc)
  node.add(disc);disc.position.x=-.1884
  function mark(r0,r1,color,x,y,z){
   // The section faces use the same local axis as the flutes. Turning marks
   // rotate with the stock while the broad reflection stays in the room.
   const metal=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tint:{value:new T.Color(color)}},
    vertexShader:`varying vec2 plane,lightDir;
    void main(){plane=position.xy;lightDir=(mat3(modelMatrix)*position).yz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 plane,lightDir;uniform vec3 tint;
    void main(){
     float r=length(plane);
     vec2 d=lightDir/max(.00001,r);
     float glint=pow(abs(dot(d,vec2(.8,.6))),6.);
     float lathe=sin(r*1980.)*.078+cos(r*747.)*.069;
     vec2 p=floor(plane*1150.);
     float fleck=fract(sin(dot(mod(p,197.),vec2(12.99,76.4)))*4326.);
     gl_FragColor=vec4(tint*(.53+.27*fleck+.16*d.x+glint*1.12+lathe),1.);
     #include <colorspace_fragment>
    }`
   })
   const o=new T.Mesh(new T.RingGeometry(r0,r1,64),metal)
   o.rotation.y=PI/2;o.position.set(x,y,z);disc.add(o)
  }
  mark(0,r,feed?0x675342:0x626568,0,0,0)
  mark(.78*r,.945*r,0x414446,.0005,0,0)
  mark(.967*r,r,0xafa597,.00055,0,0)
  mark(.765*r,.78*r,0x988b76,.00055,0,0)
  mark(.369*r,.39*r,0x302a1e,.00055,0,0)
  mark(.29*r,.365*r,0xbb8652,.0007,0,0)
  mark(0,.29*r,0x2d2925,.001,0,0)
  for(let i=0;i<5;i++){
   const a=tau*i/5
   mark(0,r*.079,0x27211d,.001,r*.61*cos(a),r*.61*sin(a))
   mark(.059*r,r*.074,0x8c8076,.0012,r*.61*cos(a),r*.61*sin(a))
  }
  mark(0,r*.051,0xe3ad62,.0013,.61*r,0)
 }
 let section=false,mode=-1
 function setCut(stage){
  if(mode===stage)return
  previous=-1
  for(const {index,materials,plane} of panels)if(mode===index||stage===index)
   for(let m of materials){m.clippingPlanes=stage===index?[plane]:null;m.needsUpdate=true}
  mode=stage;section=stage===3
  for(let m of clipped){m.clippingPlanes=section?cut:stage===1&&cheek.includes(m)?hopperCut:null;m.needsUpdate=true}
  for(let o of discs)o.visible=section
 }
 const base=new T.IcosahedronGeometry(1,0)
 const shader=new T.ShaderMaterial({
  vertexShader:`
    attribute vec4 grain;
    attribute vec3 type;
    varying vec3 pigment;
    varying vec3 local;
    varying float whole;
    void main(){
     float a=type.x,b=type.y,c=type.z;
     local=position;whole=1.-step(.5,b);
     vec3 q=position*vec3(1.,.82,1.+.8*whole);
     float u=cos(a),v=sin(a),h=cos(c*12.),j=sin(c*12.);
     q.yz=mat2(u,v,-v,u)*q.yz;
     q.xz=mat2(h,j,-j,h)*q.xz;
     vec3 shade=b<.5?mix(vec3(.44,.16,.031),vec3(1.,.71,.26),c):
                b<1.5?mix(vec3(.45,.235,.069),vec3(1.,.886,.586),c):
                b<2.5?mix(vec3(.75,.643,.45),vec3(1.,.985,.897),c):mix(vec3(.21,.059,.009),vec3(.78,.363,.095),c);
     pigment=shade*(.62+.19*q.y+.063*q.z+.15*c)*(b>.5&&b<1.5?.7:1.);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(grain.xyz+grain.w*q,1.);
    }`,
  fragmentShader:`varying vec3 pigment; varying vec3 local; varying float whole;
    void main(){
      float crease=whole*(1.-smoothstep(.0,.13,abs(local.x+.05*local.z)))*step(.15,local.y);
      gl_FragColor=vec4(pigment*(1.-.49*crease),1.);
      #include <colorspace_fragment>
    }`
 })
 function batch(group,capacity){
  const geom=new T.InstancedBufferGeometry().copy(base)
  const data=new T.InstancedBufferAttribute(new Float32Array(4*capacity),4).setUsage(T.DynamicDrawUsage)
  const attr=new T.InstancedBufferAttribute(new Float32Array(3*capacity),3).setUsage(T.DynamicDrawUsage)
  geom.setAttribute('grain',data);geom.setAttribute('type',attr)
  const o=new T.Mesh(geom,shader);o.frustumCulled=false;o.name='Proud zrn';group.add(o)
  let n=0
  return {start(){n=0},put(x,y,z,r,kind,c,a=0){
   if(loose)r*=strength
   if(r<=0)return
   data.setXYZW(n,x,y,z,r);attr.setXYZ(n,a,kind,c);n++
  },end(){
   if(n>capacity)throw Error('Particle capacity '+n)
   geom.instanceCount=n;data.needsUpdate=attr.needsUpdate=true
  },get count(){return n}}
 }
 const scatter=groups.map((g,i)=>batch(g,[17300,8900,8400][i]))
 // Mounds use a stitched radial grid. The edge follows the hopper or sack.
 function surface(group,mat,rings=12,segments=40){
  const geo=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array((rings+1)*(segments+1)*3),3).setUsage(T.DynamicDrawUsage)
  const idx=[],uv=[]
  for(let i=0;i<=rings;i++)for(let j=0;j<=segments;j++){
   const k=i*(segments+1)+j
   if(i<rings&&j<segments)idx.push(k,k+1,k+segments+1,k+1,k+segments+2,k+segments+1)
   uv.push(j/segments*2,i/rings)
  }
  geo.setIndex(idx);geo.setAttribute('position',p);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const o=new T.Mesh(geo,mat);o.frustumCulled=false;group.add(o)
  return fn=>{
   o.visible=!!fn
   if(!fn)return
   for(let i=0,k=0;i<=rings;i++)for(let j=0;j<=segments;j++){
    const [x,y,z]=fn(i/rings,tau*j/segments)
    p.setXYZ(k++,x,y,z)
   }
   p.needsUpdate=true;geo.computeVertexNormals()
  }
 }
 const powder=(color,grain,slide=false)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tint:{value:new T.Color(color)},grain:{value:grain}},
 vertexShader:`varying vec2 coord;varying vec3 p;void main(){coord=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec2 coord;varying vec3 p;uniform vec3 tint;uniform float grain;
 float rnd(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 void main(){vec3 normal=normalize(cross(dFdx(p),dFdy(p)));float l=abs(dot(normal,normalize(vec3(.48,1.,.15))));
 ${slide?'if(rnd(floor(p.xz*410.)) < .07+.8*smoothstep(.57,1.,abs(cos(coord.x*3.1415926))))discard;':''}
 gl_FragColor=vec4(tint*(.48+.38*l+grain*(rnd(floor(p.xz*410.))-.5)),1.);
 #include <colorspace_fragment>
 }`})
 const gold=powder(0xe4a24f,.44),meal=powder(0xbf905c,.6),flour=powder(0xfff5dd,.144)
 const piles=stands.map(()=>[surface(groups[0],gold),surface(groups[1],gold)])
 const bags=filling.map((x,i)=>{
  const o=root.children.find(k=>k.userData.name==='Plátěný pytel '+(i+1))
  const mesh=[]
  o.traverse(child=>{
   if(!child.isMesh)return
   child.castShadow=false;child.frustumCulled=false
   const g=child.geometry,p=g.getAttribute('position'),uv=g.getAttribute('uv')
   mesh.push({p,g,uv})
  })
  const head=surface(groups[0],flour,14,54)
  return ({fill:f,back,size},t)=>{
   o.visible=size>.02
   if(!o.visible){head(null);return .87}
   o.scale.y=size;o.position.y=.302*(1-size)
   for(let {p,g,uv} of mesh){
    for(let k=0;k<p.count;k++)p.setXYZ(k,...bagPoint(x,uv.getY(k),uv.getX(k)*tau*24/36,f,back))
    p.needsUpdate=true;g.computeVertexNormals()
   }
   const y=.302+size*(.063+f*.509)
   if(f===0){head(null);return y+.077}
   head((r,a)=>{
    const [u,,v]=bagPoint(x,(y-.302)/.686,a,f,back)
    return [mix(x,u,.951*r),y+(.077*(1-r)+.004*sin(6*a)*r+.002*cos(r*24-3*t)*(1-r))*size,mix(bagsZ+.514*back,v,.951*r)]
   })
   return y+.077
  }
 })
 // The floor particles are local to the spouts. Flour dust falls off gently at the edges.
 const smokeGeom=new T.BufferGeometry()
 const smokePos=new T.BufferAttribute(new Float32Array(3*165),3),alpha=new T.BufferAttribute(new Float32Array(165),1)
 smokeGeom.setAttribute('position',smokePos);smokeGeom.setAttribute('opacity',alpha)
 const smoke=new T.Points(smokeGeom,new T.ShaderMaterial({
  transparent:true,depthWrite:false,vertexShader:`attribute float opacity;varying float fade;void main(){
    fade=opacity;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(97./max(-p.z,.1),2.,120.);
   }`,fragmentShader:`varying float fade;void main(){
    vec2 p=gl_PointCoord*2.-1.;float k=max(1.-dot(p,p),0.);
    gl_FragColor=vec4(1.,.94,.83,fade*k*k);
   }`
 }));smoke.frustumCulled=false;groups[0].add(smoke)
 const bed=surface(groups[2],meal,34,32)
 const mound=surface(groups[1],meal)
 const layer=powder(0xbf905c,.74,true)
 const sheets=stands.map(()=>surface(groups[0],layer,27,18))
 const streams=filling.map(()=>surface(groups[0],flour,32,14))
 // A curtain of grain, including a few ricochets off the crown.
 function hopper(k,j,t,batch){
  const [x,z,z0]=stands[k],deck=j===1,Z=deck?z0:z
  const pour=deck?supply(t,k):null
  const lip=deck?pour.mouth[1]:2.821,level=deck?4.132+pour.level:2.331,rx=deck?.466:.504,rz=deck?.281:.353
  const H=(u,v)=>level+(deck?.082:.108)*(1-Math.min(1,Math.hypot(u,v)*.96))+.007*sin(9*u+3*v)+.004*sin(t*tau/7+u*5)*(1-abs(u))
  piles[k][j]((r,a)=>{
   const q=r/Math.max(abs(cos(a)),abs(sin(a))),u=q*cos(a),v=q*sin(a)
   return [x+rx*u,H(u,v),Z+rz*v]
  })
  loose=false
  for(let i=0;i<(deck?1500:1150);i++){
   const [a,b,c,d,e]=seeds[i+k*1471],u=a*1.98-.99,v=b*1.98-.99
   batch.put(x+u*rx,H(u,v)+.004,Z+v*rz,.007+.005*c,0,d,e*6.28)
  }
  loose=true
  for(let i=0;i<(deck?705:510);i++){
   const [a,b,c,d,e,f]=seeds[i+3270+k*741],q=fract(a+t*(deck?77:98)/cycle)
   const hit=.85,r=Math.min(1,q/hit),s=clamp((q-hit)/(1-hit))
   const feed=deck?supplyFlow(t-.246*r,k):1
   if(feed<=0)continue
   const w=sqrt(b)*(.041+.028*r+.119*s),u=(deck?cos(6.28*c)*w+pour.mouth[0]-x:(c-.5)*(.21+s*.217)),v=sin(6.28*c)*w+(deck?pour.mouth[2]-Z+pour.s*.063*r:.209-.12*r)
   const h=mix(lip,H(u/rx,v/rz)+.01,.26*r+.74*r*r)+s*(1-s)*.16*d
   batch.put(x+u,h,Z+v,(.005+.0046*e)*feed,0,d,f*6.28+q*7)
  }
 }
 // Trace material across the actual grist chutes, with vertical drop at both ends.
 function rollers(t,batch){
  for(let [k,[x,z]] of stands.entries()){
   for(let i=0;i<1220;i++){
    const [a,b,c,d,e,f]=seeds[i+112*k],q=fract(a+t*(42+floor(d*4))/cycle)
    const u=(b-.5)*.884+(section&&k&&i%3===0?.503-(b-.5)*.884:0)
    const side=i%2?1:-1,start=.36+.34*c
    if(q<.44){
     const m=q/.44,scatter=clamp((m-.65)/.35)
     // The back of the slow feed roll carries kernels downward.
     batch.put(x+u,mix(1.51,.843+.155*sin(start),m),z+mix(.016+.007*cos(6*m)+.014*(c-.5),side*(.15-.155*cos(start)),scatter),.004+.004*e,0,d,8*f+3*m)
    }else if(q<.68){
     const m=(q-.44)/.24,ang=(1-m)*start,r=.1499+.005*(1-m)
     batch.put(x+u,.843+r*sin(ang),z+side*(.15-r*cos(ang)),(.0033+.003*e)*(1-.82*m),m>.89?1:0,d,m*PI)
    }else{
     const m=(q-.68)/.32
     batch.put(x+u,.84-.297*m*m,z+(c-.5)*m*(.007+m*.053),(.0037+.004*e)*clamp(.12+m*3),1,d,a*12)
    }
   }
   sheets[k]((u,a)=>{
    const l=cos(a),am=.209+.026*cos(25*u-t*8*PI)+.021*sin(22*u+8*l-3*tau*t)+.013*sin(9*u-10*tau*t/7)
    return [x+l*am,.53-.235*u+.002*cos(41*l+38*u-t*tau*2)+.004*sin(a)+.0023*cos(32*l-15*u+t*tau/7),mix(z-.033,-.882,u)]
   })
   for(let i=0;i<1620;i++){
    const [a,b,c,d,e,f]=seeds[i+138+232*k],q=fract(a+t*(31+floor(d*5))/cycle)
    const m=Math.min(1,q/.893),u=m*(.58+.42*m),s=clamp((q-.893)/.107)
    const Y=.536-.235*u+.012*c-.104*s*s
    batch.put(x+(b-.5)*(.878+.041*u),Y,mix(z-.033,-.882,u)+.044*s,.0033+.0048*e,f<.16?3:1,d,6*a+u*14)
   }
  }
  for(let i=0;i<976;i++){
   const [a,b,c,d,e,f]=seeds[i],m=i<294?-3.85:-.72,q=fract(a+t*(i<294?14:5)/28)
   const R=.047+.033*e,v=3.1416+(c-.5)*2.68
   batch.put(m+(-2.977-m)*q,.156+R*cos(v),-.882+R*sin(v),.0058+.004*b,1,f,5*d)
  }
  for(let i=0;i<240;i++){
   const [a,b,c,d,e]=seeds[i],q=fract(a+t*88/28)
   batch.put(-2.977+(b-.5)*.157,.17-.072*q+.01*c,mix(-.83,-.31,q),.0056+.0037*e,1,d,7*a)
  }
 }

 // Each charge uses the exported transform of its own bucket. Project it
 // tangentially as the lip comes over the top, then catch it in the short head box.
 function lift(j,t,batch){
  const track=7,top=8.149,rr=.19597703072563621,v=2*(top-.453+PI*rr)/track
  for(let i=0;i<32;i++){
   const node=cups[i],H=node.position.y
   if(H<j*3-.4||H>j*3+3.46)continue
   const age=fract(t/7+i/32)*7,turn=(age-(top-.453)/v)*v/rr
   if(turn>4.5)continue
   for(let b=0;b<103;b++){
    const [a,c,d,e,f]=seeds[i*116+b],release=1.46+.47*e
    const u=(a-.5)*.136,k=.026+.094*c,h=.038+.015*sin(PI*c)+.011*d
    point.set(u,h,-k)
    if(turn<release){
     point.applyQuaternion(node.quaternion).add(node.position)
    }else{
     const s=(turn-release)*rr/v
     const z=-.073+h*sin(release)-(rr+k)*cos(release)
     const y=top+h*cos(release)+(rr+k)*sin(release)
     point.set(u-2.977,y-(.71+1.3*e)*s-4.9*s*s,Math.min(.599,z+s*(2.88+.67*c)))
     if(point.y<8.173)continue
    }
    loose=turn>=release
    batch.put(point.x,point.y,point.z,.0047+.0031*e,1,f,6*a)
    loose=true
   }
  }
 }
 function run(batch,a,b,t,count,periods,kind,r,width,lag=0,which=-1){
  const dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz)||1
  for(let i=0;i<count;i++){
   const [q,c,d,e,f,g]=seeds[i+4919],u=fract(q+t*periods/28)
   if(which!==-1&&share(t+lag+(1-u)*28/periods,which)>=.5)continue
   batch.put(a[0]+u*dx+(d-.5)*width*dz/L,mix(a[1],b[1],u)+.013+.019*c,a[2]+u*dz-(d-.5)*width*dx/L,r*(.58+.46*f),kind,e,6*g+u*5)
  }
 }
 function sift(t,batch){
  for(let i=0;i<3;i++)run(batch,spout[i],spout[i+1],t,[108,648,247][i],[168,27,73][i],1,.0097,.119)
  const phi=t*12*tau/28
  // A shallow moving bed rides inside the rotating screen. The rib lifts
  // a fraction of the meal, which avalanches back towards the bottom.
  bed((u,a)=>{
   const w=.305*cos(a),h=.216+.08*sin(a)+.045*cos(a+phi*6)*w+.024*u
   return [-1.244+2.505*u,6.82-h+.105*w,2.239+w*.83]
  })
  for(let i=0;i<1430;i++){
   let [a,b,c,d,e,f]=seeds[i],u=fract(a+t/7),fall=fract(c+t*36/28)
   const z=.208*(b-.5)*2-.064*sin(PI*fall)
   let h=.141+.045*abs(z)+.014*d-.154*sin(PI*fall)**2*(b<.34?1:0)
   batch.put(-1.238+2.488*u,6.82-h,2.239+z,.006+.006*e,u>.694?3:1,d,6*f+u*32)
  }
  for(let i=0;i<290;i++){
   const [a,b,c,d,e]=seeds[i+661],q=fract(a+t*71/28)
   batch.put(-1.02+.18*q+(b-.5)*.104,6.981-.302*q*q,2.239+.127*(c-.5),.006+.004*e,1,d,12*a)
  }
  for(let j=0;j<3;j++){
   for(let i=0;i<(j<2?887:486);i++){
    const [a,b,c,d,e,f]=seeds[i+2148+j*1111],p=fract(a+t*(110+floor(e*17))/28),u=p*p
    const z=(c-.5)*.442
    const angle=-Math.asin(z/.39)-phi
    const r=.356/cos(fract(angle/(PI/3))*PI/3-PI/6)
    const y=6.82-Math.sqrt(Math.max(.04,r*r-z*z))
    const x=(j-1)*.889+(b-.5)*.756
    batch.put(x,mix(y-.007,6.228,u),2.239+z+.037*p*(d-.5),.0026+.0036*e,j===2?3:2,f,a*6+5*p)
   }
  }
 }
 function distribution(t,batch){
  for(let x of outlets.slice(0,2))for(let i=0;i<285;i++){
    const [a,b,c,d,e]=seeds[i+521],v=fract(a+t*92/28)
    batch.put(x+(b-.5)*.089,5.651-.398*v*v,2.239+(c-.5)*.093,.005+.004*d,2,e,a*9)
  }
  run(batch,[.863,5.635,2.239],[1.161,5.497,1.82],t,152,126,3,.009,.094)
  run(batch,[1.161,5.497,1.82],[2.485,4.337,1.245],t,393,31,3,.009,.124)
  for(let i=0;i<211;i++){
   let [a,b,c,d,e]=seeds[i],p=fract(a+t*106/28)
   batch.put(2.485+.102*p+.113*(b-.5),4.356-.369*p*p,1.245+.108*(d-.5),.006+.006*c,3,e,a*17)
  }
  mound((u,a)=>[2.592+.29*u*cos(a),4.01+.132*(1-u),1.245+.239*u*sin(a)])
  for(let i=0;i<872;i++){
   let [a,b,c,d,e]=seeds[i],u=fract(a+t*2/28),v=PI+(b-.5)*3.2
   batch.put(mix(-.715,3.737,u),5.217+(.06+.028*c)*cos(v),2.239+(.06+.028*c)*sin(v),.006+.004*e,2,d,6*b)
  }
  for(let [i,x] of filling.entries()){
   run(batch,[3.733+.051*(i*2-1),4.924,2.239],[x,3.601,bagsZ],t,554,34,2,.011,.104,.857,i)
  }
 }
 function packing(t,batch){
  const side=t<14?0:1
  for(let [j,x] of filling.entries()){
   const y=bags[j](bagState(t,j),t)
   // Flow at the spout and arrival on the pile are offset by the drop time.
   const fallTime=(sqrt(1.44+19.62*(1.269-y))-1.2)/9.81
   streams[j]((p,a)=>{
    const s=p*fallTime, on=share(t-s,j)<.5
    const radius=on?.034*strength*(1-.18*p+.085*sin(6*a+7*p-t*tau*1.5)+.1*cos(31*p-t*tau*3)):0
    return [x+radius*cos(a),1.269-1.2*s-4.905*s*s-.016*p,bagsZ+radius*sin(a)]
   })
   for(let i=0;i<1312;i++){
    const [a,b,c,d,e,f]=seeds[i+8071],p=fract(a+t*(92+floor(c*8))/28),s=p*fallTime
    if(share(t-s,j)>=.5)continue
    const r=(.036+.003*sin(18*p-t*tau*2.5)+.014*p)*sqrt(c)
    const h=1.269-1.2*s-4.905*s*s
    batch.put(x+r*cos(tau*b),h,bagsZ+r*sin(tau*b),.0012+.0027*d,2,e,f*6.28+p*7)
   }
   if(j!==side)continue
   for(let i=0;i<321;i++){
    const [a,b,c,d,e]=seeds[i],p=fract(a+t*64/28),r=.137*p
    batch.put(x+r*cos(6.283*b),y+.008+.1*c*p*(1-p)-.047*p,bagsZ+r*sin(6.283*b),.0014+.0011*(1-p),2,e,5*d)
   }
   for(let i=0;i<165;i++){
    const [a,b,c,d]=seeds[i+801],u=fract(a+t*33/28),r=(.032+.127*u)*d
    smokePos.setXYZ(i,x+r*cos(b*6.28),y+.026+.18*u*c,bagsZ+r*sin(b*6.28))
    alpha.setX(i,.062*(1-u)*c)
   }
  }
  smokePos.needsUpdate=alpha.needsUpdate=true
 }
 let previous=-1,live=-1
 function update(t,speed,pos){
  crew.update(t,pos)
  let active=0
  for(let j=0;j<3;j++){
   const show=Math.abs(pos.y-j*3.04)<2.57&&Math.abs(pos.z)<7.2&&Math.abs(pos.x)<12.4
   groups[j].visible=show
   if(show)active|=1<<j
  }
  const fraction=clamp(speed*2)
  if(active===live&&previous===t&&strength===fraction)return
  strength=fraction
  previous=t;live=active
  for(let j=0;j<3;j++){
   if(!groups[j].visible)continue
   const batch=scatter[j]
   batch.start()
   if(j<2)for(let k=0;k<2;k++)hopper(k,j,t,batch)
   lift(j,t,batch)
   if(!j){rollers(t,batch);packing(t,batch)}
   if(j===1)distribution(t,batch)
   if(j===2)sift(t,batch)
   batch.end()
  }
  smoke.visible=speed>.02
 }
 return {update,setCut,load:crew.load,counts:()=>scatter.map((s,i)=>groups[i].visible?s.count:0)}
}
