import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const V=(...a)=>new T.Vector3(...a),Y=V(0,1,0),{PI,sin,cos,sqrt,max,min}=Math
const TAU=2*PI
export function group(parent,name){
 const g=new T.Group();g.name=name;parent.add(g);return g
}
// Build one coloured surface per rigid limb. Profiles use height, breadth, depth
// and forward offset. All work poses face +Z in the character's local space.
function sculpt(parent,name,material){
 const node=group(parent,name),parts=[]
 function add(g,c,x=0,y=0,z=0,a=0,b=0,d=0){
  if(g.index)g=g.toNonIndexed()
  const p=g.attributes.position
  g.rotateX(a);g.rotateY(b);g.rotateZ(d);g.translate(x,y,z)
  const rgb=new T.Color(c),v=[]
  for(let i=0;i<p.count;i++){
   const h=p.getY(i),z=p.getZ(i),x=p.getX(i)
   const cloth=/Košile|zástěra|Nohavice|Lýtko|rukáv/.test(name)
   const k=cloth?.94+.054*sin(111*h+20*x+10*z)+.039*sin(166*h+19*x-32*z)+.045*sin(22*h+18*x):1+.012*sin(128*h+9*x)
   v.push(rgb.r*k,rgb.g*k,rgb.b*k)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(v,3));g.deleteAttribute('uv');parts.push(g)
 }
 function egg(c,x,y,z,w,h,l,a,b,d,n=12){
  add(new T.SphereGeometry(1,n,8).scale(w,h,l),c,x,y,z,a,b,d)
 }
 function line(c,r,start,end,r2=r,n=8){
  const u=V(...start),v=V(...end),dist=u.distanceTo(v)
  const g=new T.CylinderGeometry(r2,r,dist,n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,v.clone().sub(u).normalize()))
  add(g,c,...u.lerp(v,.5).toArray())
 }
 function profile(c,rows,wrinkle=0,n=16){
  const p=[],idx=[]
  for(let [j,[y,w,r=w,z=0]] of rows.entries()){
   for(let i=0;i<n;i++){
    const a=TAU*i/n,k=1+wrinkle*(.64*sin(7*a+j*.61)+.36*cos(4*a-j*1.41))
    p.push(w*sin(a)*k,y+.043*wrinkle*sin(4*a+.8*j),z+r*cos(a)*k)
    const b=j*n+i,e=j*n+(i+1)%n
    if(j)idx.push(b-n,e-n,b,e-n,e,b)
    if(i>0&&i<n-1){
     if(!j)idx.push(0,e,b)
     if(j===rows.length-1)idx.push(j*n,b,e)
    }
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals()
  add(geo,c)
 }
 function box(c,x,y,z,w,h,l,a,b,d){add(new T.BoxGeometry(w,h,l),c,x,y,z,a,b,d)}
 function finish(){
  const o=new T.Mesh(mergeGeometries(parts),material);o.receiveShadow=true;o.name=name;node.add(o)
  return node
 }
 return {node,egg,line,profile,box,add,finish}
}
export function daylight(m){
 const old=m.onBeforeCompile
 m.onBeforeCompile=(s,r)=>{
  old.call(m,s,r)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 normW=inverseTransformDirection(normal,viewMatrix);
   float key=max(0.,dot(normW,normalize(vec3(-.72,.92,.6))));
   float bounce=max(0.,dot(normW,normalize(vec3(.74,.32,-.61))));
   float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   outgoingLight*=vec3(.39,.36,.33)+key*vec3(1.05,.99,.91)+bounce*vec3(.76,.823,.95);
   outgoingLight+=edge*diffuseColor.rgb*(.18+.59*key);
   #include <opaque_fragment>
  `)
 }
}
function shade(f){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 clothPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n clothPoint=position;')
  s.fragmentShader='varying vec3 clothPoint;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 q=clothPoint;
    float d=length(fwidth(q));float k=1.-smoothstep(.0008,.004,d);
    float weave=cos(q.y*2000.)+sin((q.x+q.z)*1800.);
    float fleck=fract(sin(dot(floor(q*420.),vec3(3.43,17.29,53.79)))*1248.32);
    float fuzz=sin(39.*q.y+18.*q.x-4.*q.z)*sin(74.*q.y-48.*q.x+21.*q.z);
    float dust=smoothstep(.64,.99,fuzz+.43*(fleck-.5))*(1.-smoothstep(.002,.011,d));
    diffuseColor.rgb+=dust*.012;
    diffuseColor.rgb*=${f}*(.96+.067*weave*k+.16*(fleck-.5)*(1.-smoothstep(.002,.011,d)));
  `)
 }
 daylight(m)
 return m
}
const looks=[
 [0x829695,0x444846,0x605144,0x824733,0x623720,0xcd916a],
 [0xbdb7a1,0x555346,0x465964,0x435967,0x36261e,0xb87a52],
 [0x9caab1,0x393e43,0x3f4547,0x823c2a,0x4c3021,0xc58a60],
 [0xe8dbc0,0x505054,0xf5ebd4,0x8c3323,0x5b4639,0xc48b69]
]
function face(body,id,mat){
 const [,,hat,,hair,skin]=looks[id],boss=id===3
 const {node,egg,profile,line,finish}=sculpt(body,'Tvář a čepice',mat)
 const eyes=sculpt(node,'Oči',mat),brows=sculpt(node,'Obočí',mat)
 eyes.node.position.y=.036;brows.node.position.y=.057
 profile(skin,[[-.081,.034,.044,.049],[-.064,.065,.076,.029],[-.026,.083,.087,.015],[.033,.092,.102,.008],[.061,.09,.102],[.096,.089,.092],[.133,.075,.08],[.16,.024,.025]],0,22)
 egg(hair,0,.068,-.034,.095,.105,.094)
 for(const s of [-1,1]){
  egg(skin,s*.091,.016,-.001,.018,.033,.02,0,0,s*.14)
  egg(0xa5654d,s*.099,.018,.007,.012,.02,.012)
  egg(hair,s*.081,.068,.015,.013,.043,.049,-.27)
  egg(skin,s*.04,.007,.072,.036,.027,.023,0,s*.41)
  brows.line(hair,.0058,[s*.013,-.001,.108],[s*.049,.004,.094],.005)
  brows.line(hair,.005,[s*.049,.004,.094],[s*.067,-.002,.08],.002)
  eyes.egg(0xe4c3a2,s*.036,0,.098,.0165,.0067,.007,0,s*.33)
  eyes.egg(id===0?0x46534a:0x493227,s*.034,-.0005,.104,.006,.006,.0038)
  eyes.egg(0x261d1b,s*.034,-.001,.107,.0038,.004,.002)
  eyes.egg(0xffe6c1,s*.033,.001,.109,.0013,.0013,.001)
  eyes.line(0x604030,.0022,[s*.019,.004,.106],[s*.052,.004,.099],.0016)
  line(0x946043,.0017,[s*.022,.029,.106],[s*.054,.032,.096],.0012)
  egg(0x75402d,s*.0081,-.002,.122,.004,.0026,.004)
  if(boss){
   for(let j=0;j<4;j++)line(0x746451,.002,[s*(.07+j*.003),.065,.047],[s*(.088+j*.001),.016+j*.007,.033],.001)
   for(let j=0;j<6;j++)line(j%2?0x44342b:0x6a594b,.0028,[s*.004,-.009-j*.002,.116],[s*(.052-j*.002),-.024-j*.002,.096],.0016)
   line(0x935e40,.0012,[s*.021,-.004,.116],[s*.039,-.026,.098],.0004)
  }
  egg(skin,s*.01,.001,.114,.009,.008,.01)
  if(id===1||boss){
   egg(hair,.018*s,-.018,.107,.025,.01,.009,0,s*.36,-s*.3)
   line(hair,.008,[.029*s,-.02,.105],[.046*s,-.036,.092],.002)
  }
 }
 egg(skin,0,.027,.107,.012,.036,.015,-.26)
 egg(skin,0,.003,.121,.014,.012,.014)
 egg(0x743c2e,0,-.029,.099,.026,.003,.007)
 egg(0xb47056,0,-.035,.098,.021,.005,.006)
 if(id===2)profile(0x503a2e,[[-.086,.034,.048,.045],[-.074,.058,.068,.031],[-.05,.073,.079,.019],[-.041,.07,.07,.016]],.05)
 if(boss){
  profile(hat,[[.088,.103,.119],[.131,.109,.123],[.155,.123,.13,-.01],[.212,.132,.133,-.03],[.236,.109,.104,-.041],[.24,.046,.054,-.045]],.055,24)
  profile(0xcabda6,[[.084,.105,.12],[.098,.106,.12],[.105,.105,.12]],.02)
 }else{
  profile(hat,[[.082,.098,.109],[.104,.106,.119],[.12,.126,.142,.017],[.145,.123,.129,.001],[.179,.092,.091,-.019],[.185,.033,.035,-.028]],.034,24)
  egg(hat,0,.094,.1,.102,.011,.077,.121)
  egg(hat,0,.188,-.029,.012,.006,.012)
  line(0x443626,.002,[0,.184,-.03],[0,.152,.106])
 }
 eyes.finish();brows.finish()
 node.scale.set([.969,1.012,.954,1.04][id],[1.028,.989,1.034,.982][id],1)
 node.userData.expression=p=>{
  const delta=(p.time+id*1.173)%14
  const blink=Math.min(...[1.46,5.51,8.724,12.08].map(t=>Math.abs(t-delta)))
  eyes.node.scale.y=.035+.965*Math.min(1,blink/.094)*(1-.215*p.effort)
  brows.node.position.y=.057-.006*p.effort+.0017*sin(p.breathe)
 }
 return finish()
}
function jacket(root,id,mat){
 const [shirt,trouser,,scarf,,skin]=looks[id],boss=id===3
 const {profile,egg,box,line,finish}=sculpt(root,'Košile a šle',mat)
 profile(trouser,[[-.086,.131,.098],[-.032,.176,.129],[.098,.168,.117],[.145,.157,.115]],.034)
 profile(shirt,[[.102,.157,.107],[.136,.174,.123],[.161,.179,.137],[.178,.166,.128],[.192,.18,.141],[.21,.171,.129],[.231,.181,.14],[.244,.173,.132],[.31,.185,.135],[.357,.193,.139],[.401,.201,.137,.007],[.47,.207,.124],[.515,.182,.097],[.55,.091,.088]],.043,22)
 profile(0x533627,[[.081,.175,.128],[.132,.175,.126]],.025)
 box(0xc6a069,0,.105,.13,.06,.037,.009);box(0x573f2d,0,.105,.136,.045,.025,.007)
 profile(skin,[[.49,.073,.076],[.658,.06,.064,.017]])
 profile(shirt,[[.506,.112,.099],[.565,.084,.085]],.03)
 profile(scarf,[[.514,.116,.107],[.536,.113,.113],[.557,.104,.101]],.05)
 egg(scarf,.011,.505,.108,.031,.023,.022)
 line(scarf,.022,[.008,.5,.122],[-.026,.415,.151],.013)
 for(const s of [-1,1]){
  const strap=boss?0xc1b294:0x5a4030
  for(let [y,z,x,a,l] of [[.23,.127,.123,-.13,.207],[.391,.12,.143,0,.134],[.491,.095,.15,-.55,.102],[.53,.014,.15,-1.47,.122],[.49,-.084,.137,.55,.124],[.307,-.118,.113,0,.355]]){
   box(strap,s*x,y,z,.037,l,.013,a,0,-.084*s)
   if(l>.13)for(let edge of [-1,1])box(boss?0xe3d5bd:0x957151,s*x+edge*.014,y,z+Math.sign(z)*.0069,.0017,l,.0014,a,0,-.084*s)
  }
  box(0x987143,s*.137,.327,.134,.047,.041,.009)
  box(strap,s*.137,.328,.14,.032,.025,.007)
  egg(0xaf9260,s*.118,.15,.142,.009,.009,.005)
 }
 if(!boss){
  // Linen placket and work shirt with a soft patch pocket.
  box(shirt,0,.312,.138,.027,.247,.008,-.027)
  box(shirt,.063,.355,.14,.088,.088,.01,0,.174)
  box(0xc9c5b5,.063,.394,.145,.085,.006,.003,0,.174)
  egg(0xdac99f,.064,.382,.15,.006,.006,.003)
 }
 for(let y of [.222,.299,.374])egg(0xefdfbd,0,y,.142,.008,.008,.005)
 if(boss){
  profile(0xe0d4b8,[[.12,.181,.144],[.148,.183,.143]],.011)
  box(0xe4d4b8,0,.285,.149,.275,.3,.013)
  for(const s of [-1,1])box(0xbdaa8a,.131*s,.285,.156,.005,.298,.002)
  box(0xc9baa1,0,.244,.16,.135,.091,.008)
  box(0xf4e8d0,0,.292,.164,.14,.013,.007)
 }
 return finish()
}
function limbs(root,id,s,mat){
 const [shirt,pant,,,hair,skin]=looks[id]
 const piece=(n,p,f)=>{const a=sculpt(root,n,mat);if(p)a.profile(...p);if(f)f(a);return a.finish()}
 const thigh=piece('Nohavice',[pant,[[-.043,.061,.064],[0,.094,.092],[.12,.102,.101],[.252,.09,.093],[.302,.083,.086],[.329,.087,.089],[.342,.078,.079],[.37,.084,.085],[.419,.076,.08],[.463,.058,.06],[.49,.029,.037]],.046])
 const calf=piece('Lýtko',[pant,[[-.067,.044,.053],[-.016,.07,.074],[.028,.076,.08],[.051,.065,.071],[.106,.075,.08],[.17,.071,.074],[.209,.067,.073],[.23,.075,.075],[.251,.065,.067],[.269,.069,.067],[.279,.064,.067],[.294,.071,.07],[.309,.065,.064],[.32,.052,.054]],.052],o=>{
  o.profile(0x473126,[[.304,.066,.072],[.321,.067,.071],[.339,.062,.067],[.383,.059,.067],[.399,.062,.065],[.425,.059,.065],[.45,.055,.064]])
  o.profile(0x6a4830,[[.305,.069,.073],[.32,.069,.074],[.323,.067,.072]])
 })
 const boot=piece('Kožená bota',null,({egg,box,line})=>{
  egg(0x2d211b,0,-.067,.048,.067,.023,.146)
  egg(0x503629,0,-.036,.053,.065,.047,.138)
  egg(0x503629,0,-.005,0,.061,.071,.089)
  box(0x2e2117,0,-.071,-.034,.102,.032,.082)
  egg(0x3c2b21,0,-.05,.113,.057,.032,.083)
  egg(0x523722,0,-.045,.121,.056,.034,.074)
  for(let k=0;k<4;k++){
   const h=.046-k*.013,r=.066+.011*k
   for(const a of [-1,1])line(0x916b46,.0028,[a*.027,h,r],[-a*.025,h-.012,r+.011],.0025,5)
  }
 })
 const sleeve=piece('Vyhrnutý rukáv',[shirt,[[-.081,.043,.048],[-.044,.084,.085],[.025,.091,.096],[.079,.089,.092],[.133,.082,.084],[.154,.075,.077],[.165,.081,.08],[.181,.073,.072],[.206,.079,.078],[.224,.073,.072],[.238,.08,.08],[.258,.074,.071],[.273,.071,.071]],.071],o=>{
  o.profile(0xd3c5a9,[[.25,.079,.078],[.26,.081,.078],[.27,.078,.075],[.28,.08,.077],[.307,.074,.072],[.316,.064,.066]],.032)
 })
 const fore=piece('Předloktí',[skin,[[-.045,.038,.037],[.022,.058,.059],[.084,.057,.058],[.207,.042,.041],[.287,.035,.034]]])
 const hand=piece('Úchop',null,({egg,line})=>{
  egg(skin,0,-.029,0,.041,.074,.029)
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.019
   const length=[.053,.059,.054,.045][s<0?3-i:i]
   line(skin,.011,[x,.005,.003],[x,length,.01],.01)
   line(skin,.01,[x,length,.01],[x*.96,length+.015,.03],.008)
   egg(skin,x,length,.01,.01,.011,.011,0,0,0,7)
   egg(0xd5a784,x,length-.008,.0003,.006,.008,.0018,0,0,0,6)
  }
  line(skin,.017,[-s*.03,-.05,0],[-s*.049,.006,.024],.012)
  line(skin,.012,[-s*.049,.005,.024],[-s*.046,.028,.04],.01)
 })
 return {s,thigh,calf,boot,sleeve,fore,hand}
}
function join(mesh,a,b,length){
 const d=b.clone().sub(a)
 mesh.position.copy(a);mesh.scale.y=d.length()/length;mesh.quaternion.setFromUnitVectors(Y,d.normalize())
}
// Analytic, two-link hinge with a pole on the outside of each elbow or in front of each knee.
function hinge(start,end,pole,a,b){
 const axis=end.clone().sub(start),d=axis.length();axis.normalize()
 let u=min(d*.96,(d*d+a*a-b*b)/(2*d)),v=sqrt(max(.00014,a*a-u*u))
 return start.clone().addScaledVector(axis,u).addScaledVector(pole.addScaledVector(axis,-pole.dot(axis)).normalize(),v)
}
// The waistband follows the torso, while the loose linen rides over the
// leading knee. A softer arc between the knees and a free hem preserve folds.
function workApron(root,mat){
 const w=42,h=18,geo=new T.PlaneGeometry(1,1,w,h)
 const pos=geo.attributes.position,top=V(),linen=new T.Color(0xe5d6b7),seam=new T.Color(0xb9a68c)
 const mesh=new T.Mesh(geo,mat),rgb=[]
 mesh.name='Plátěná zástěra';mesh.receiveShadow=true;root.add(mesh)
 const cloth=[]
 for(let i=0;i<pos.count;i++){
  const u=pos.getX(i)*2,v=.5-pos.getY(i),hem=Math.abs(u)>.94||v>.997
  const fold=.013*v*sin(14*u+v)+.007*sin(23*u-.7*v)
  cloth.push({u,v,fold,drop:v*v*(3-2*v),flare:sin(v*PI)})
  const tint=(hem?seam:linen).clone().multiplyScalar(.934+3.1*fold+.052*cos(17*u+v))
  rgb.push(tint.r,tint.g,tint.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.deleteAttribute('uv')
 const knees=[V(),V()]
 return ({bend,walk,beat,load,lateral},body,arms)=>{
  mesh.position.copy(body.position)
  for(const [i,arm] of arms.entries())knees[i].subVectors(arm.calf.position,body.position)
  const sway=walk*sin(beat-.35),flutter=walk*cos(beat*2-.45)
  for(let i=0;i<pos.count;i++){
   const {u,v,fold,drop,flare}=cloth[i]
   top.set(.179*u,.136,.16-.049*u*u).applyQuaternion(body.quaternion)
   const x=top.x*(1-v)+v*(.206*u-.019*sway)+.006*u*flare
   let y=top.y-(.579-.216*bend)*v+.01*drop*(flutter+u*sway)-.009*v*cos(13*u)
   let z=.172-.028*u*u+.058*bend+.051*walk+.035*load-.026*u*sway
   for(const knee of knees){
    const dx=knee.x-x
    z=max(z,knee.z+.116-3*dx*dx-.45*max(0,knee.y-y))
   }
   const peak=min(1,(.58+1.23*bend)*v+.69*flare)
   // Below the kneecap the cloth drops vertically again.
   z=top.z+(z-top.z)*peak+fold+.01*drop*flutter-.014*drop*lateral*u-.029*bend*drop
   pos.setXYZ(i,x,y,z)
  }
  pos.needsUpdate=true
  geo.computeVertexNormals()
 }
}
export function worker(parent,id){
 const mat=shade(.79),root=group(parent,['Stárek u násypky','Pomocník u zadní násypky','Pomocník v mlýnici','Mlynář'][id])
 const arms=[-1,1].map(s=>limbs(root,id,s,mat)),body=jacket(root,id,mat),head=face(body,id,mat)
 head.position.set(0,.614,.035)
 const apron=id===3?workApron(root,mat):null
 function pose(p){
  const {x,y,z,angle,bend,grip,feet,targets,walk,beat,look,lookSide,lateral,up,load,effort,reach,tip,settle,low}=p
  root.position.set(x,y,z);root.rotation.y=angle
  const breath=sin(p.breathe),brace=load*(1-Math.min(1,bend)),sway=(.031+.014*load)*lateral
  const stride=walk*(1-.64*load)
  const lean=.862*bend+.061*walk-.136*brace+.083*tip+.019*breath
  const heave=.933-.235*bend-.031*load-.026*walk+.016*up+.005*breath-settle
  body.position.set(sway-.009*low*brace,heave,-.081*bend+.035*brace+reach)
  // Limit pelvis height by leg reach, including planted steps during the turns.
  for(const [k,f] of feet.entries()){
   const dx=body.position.x+(k?1:-1)*.089-f[0],dz=body.position.z-f[2]
   const top=.09+f[1]+sqrt(max(.16,.862**2-dx**2-dz**2))
   body.position.y=min(body.position.y,top)
  }
  body.rotation.set(lean,-.097*stride*cos(beat)+.088*p.turn-.055*low*grip,.048*lateral-.069*low*brace+.016*breath,'YXZ')
  const nod=.028*walk*cos(2*beat-.63)+.026*sin(p.breathe-.34)+.046*effort
  head.rotation.set(look-lean*.792+nod,lookSide+.048*stride*cos(beat),-.73*body.rotation.z+.023*breath,'YXZ')
  head.position.z=.036+.017*load+.011*bend
  head.userData.expression(p)
  for(const {s,thigh,calf,boot,sleeve,fore,hand} of arms){
   const hip=body.position.clone().add(V(s*.089,0,0))
   const foot=feet[s===1?1:0]
   const ankle=V(foot[0],.09+foot[1],foot[2])
   const knee=hinge(hip,ankle,V((.151+.281*bend+.16*load)*s,0,1),.43,.438)
   join(thigh,hip,knee,.43);join(calf,knee,ankle,.438)
   boot.position.copy(ankle);boot.rotation.set(foot[4],foot[3],0,'YXZ')
   const below=s===low,step=-s*cos(beat-.12)*stride
   const shoulder=V(.202*s,.45-.017*effort+(below?-.018:.008)*load,.026*grip+.047*bend+.016*bend*(1-load)).applyQuaternion(body.quaternion).add(body.position)
   const palm=V(.251*s+.021*s*walk+s*.009*breath,.739+.037*walk+.032*step+.033*bend,.118-.236*step+.072*bend)
   const side=targets[s===1?1:0]
   palm.lerp(V(...side),grip)
   // Orient each palm around the cloth. Draw the elbow back to keep the bundle close.
   const dir=palm.clone().sub(shoulder).normalize()
   const curve=V(-s*.253,below?-.14+.32*tip:.132-.24*tip,1).normalize()
   dir.lerp(curve,.71*grip).normalize()
   const wrist=palm.clone().addScaledVector(dir,-.072)
   const elbow=hinge(shoulder,wrist,V((.35+.42*grip)*s,-.69,-1),.322,.286)
   join(sleeve,shoulder,elbow,.322);join(fore,elbow,wrist,.286)
   hand.position.copy(palm)
   const normal=V(-s,below?(.12+.99*load)*grip:-.09,-.18*grip)
   const right=dir.clone().cross(normal).normalize()
   hand.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,dir,right.clone().cross(dir)))
  }
  if(apron)apron(p,body,arms)
 }
 return {root,pose}
}
