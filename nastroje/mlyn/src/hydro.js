import * as T from 'three'
import {wheelCentre,buckets,outlet,sawCentre,radius} from './waterworks.mjs'
import {period} from './motion.mjs'

export function hydraulicScene(scene,belts) {
 const time={value:0}, head={value:1}, drive={value:0}
 let gate,handwheel
 const centre=new T.Vector3(6.578+.548*Math.sin(.0875),1.498,14.61-.548*Math.cos(.0875))
 const axle=new T.Vector3(-Math.sin(.0875),0,Math.cos(.0875))
 const wetGroup=new T.Group()
 scene.add(wetGroup)
 // World-space ripples keep their direction through the different launder meshes.
 const vertexShader=`
 varying vec3 wp;
 varying vec2 st;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   wp=p.xyz;st=uv;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`
 const noise=`
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float n(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
 }`
 const shader=(body,blend=false)=>new T.ShaderMaterial({vertexShader, uniforms:{t:time,flow:head},side:T.DoubleSide,
  transparent:blend,depthWrite:!blend,fragmentShader:`varying vec3 wp;varying vec2 st;uniform float t,flow;`+noise+'void main(){'+body+`
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
 const sluice=shader(`
  float tail=step(wp.y,-2.);
  float outside=step(5.8,wp.z)*step(wp.x,14.);
  vec2 local=wp.x>14.?mat2(.86027,.50984,-.50984,.86027)*(wp.xz-vec2(21.56,5.91))+vec2(5.39,7.315):wp.xz;
  float x=local.x-mix(7.48,7.35-.0879*(local.y-5.85),outside);
  vec2 uv=vec2(x,local.y+t*mix(1.62,.82,tail));
  float s=n(uv*vec2(8.,3.));
  float b=n(uv*vec2(28.,6.)+vec2(s,t*.56));
  float d=n(uv*vec2(53.,18.)+b);
  float spec=pow(max(0.,.39*s+.4*b+.21*d),5.);
  float foam=pow(max(0.,1.-abs(x-.03)*1.25),2.)*(1.-smoothstep(1.72,3.12,wp.z));
  float fringe=smoothstep(.316,.45,abs(x))*outside;
  float turbulence=tail*(1.-smoothstep(.0,.85,abs(wp.z-2.03)))+outside*.14+fringe*.25;
  vec3 c=mix(vec3(.016,.064,.066),vec3(.11,.33,.365),s);
  c+=vec3(.65,.82,1.)*spec*(1.14+outside*.44);
  c*=.53+.47*outside;
  c+=vec3(.56,.74,.72)*smoothstep(.54,.87,b*.64+d*.36)*(.28+1.38*turbulence)*flow;
  c+=tail*vec3(.08,.123,.119)*foam*flow;
  gl_FragColor=vec4(c*(.56+.44*flow),1.);
 `)
 const sheet=shader(`
  vec2 coord=vec2(st.x*14.,(1.-st.y)*2.7-t*5.);
  float ripple=n(coord);
  float f=n(coord*vec2(2.4,1.6)+ripple);
  float light=pow(f,4.)+pow(ripple,3.);
  vec3 c=mix(vec3(.028,.171,.19),vec3(.48,.78,.81),ripple);
  c+=vec3(.73,.76,.81)*light;
  gl_FragColor=vec4(c,flow*(.46+.47*f));
 `,true)
 const [cx,cy,cz]=wheelCentre
 // A ballistic sheet leaves the lip with horizontal velocity. The second layer
 // breaks into streams as the rotating buckets move past the point of impact.
 const ribbons=[]
 function ribbon(width,slices,steps,point,offset){
  const g=new T.PlaneGeometry(1,1,slices,steps),a=g.attributes.position
  const mesh=new T.Mesh(g,sheet)
  mesh.frustumCulled=false;mesh.renderOrder=1;wetGroup.add(mesh)
  ribbons.push(t=>{
   let k=0
   for(let j=0;j<=steps;j++)for(let i=0;i<=slices;i++){
    const u=i/slices,v=j/steps
    const x=offset+width*(u-.5)+.011*Math.sin(u*37+v*5-t*11)
    const [y,z]=point(v,t,x)
    a.setXYZ(k++,cx+x,y,z)
   }
   a.needsUpdate=true
  })
 }
 ribbon(.452,22,10,(v,t,x)=>{
  const d=.344*v
  return [outlet[1]-.02-4.9*d*d+.019*Math.cos(21*x+13*t-4*v),outlet[2]-d*1.873]
 },0)
 for(let j=0;j<8;j++){
  ribbon(.034+.011*(j%3),2,8,(v,t,x)=>{
   const a=2.073+.064*Math.sin(17.5*t+j*1.87)
   const d=v*(.263+.059*Math.sin(t*7+j))
   return [cy+1.913*Math.sin(a)-.618*d-4.905*d*d,cz+1.913*Math.cos(a)-1.116*d+.024*Math.sin(19*t-5*v+j)]
  },(j-3.5)*.055)
 }
 const N=825
 const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({transparent:true,opacity:.625,depthWrite:false}),N)
 spray.frustumCulled=false;spray.renderOrder=2;wetGroup.add(spray)
 const obj=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 let seed=9421
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const seeds=Array.from({length:N},(_,i)=>{
  spray.setColorAt(i,new T.Color().lerpColors(new T.Color(0x71a1ae),new T.Color(0xfffdf2),rnd()))
  return Array.from({length:6},rnd)
 })
 function splashes(t,phase){
  const rate=6*Math.PI/period,interval=2*Math.PI/buckets
  for(let i=0;i<N;i++){
   let [r,b,c,m,q,f]=seeds[i]
   let x,y,z,vy,vz,size=.0024+.0071*f
   if(i<236){
    const age=(t*.91+r)%1*.561
    x=cx+(b-.5)*(.45+.78*age)
    y=-.69+age*(1.28*c-4.905*age)
    z=2.36-age*(.63+.72*m)
    vy=c*1.28-9.81*age;vz=-.63-.72*m
   }else if(i<589){
    // Each bucket sheds droplets in phase with its actual angular position.
    const age=(r+phase/(interval*2))%1*interval*2/rate
    const a=2.28+1.635*c
    x=cx+(b-.5)*(.461+.341*age)
    vy=1.283*Math.cos(a);vz=-1.283*Math.sin(a)-.263*m
    y=cy+1.913*Math.sin(a)+age*(vy-4.905*age)
    z=cz+1.919*Math.cos(a)+age*vz
    vy-=9.81*age
   }else{
    const age=(r+t*1.93)%1*.48
    x=cx+(b-.5)*(1.08+age+.125*q)
    y=-4.295+age*(.49+1.568*c-4.905*age)
    z=1.51+m*1.196-age*(.23+q)
    vy=.49+1.568*c-9.81*age;vz=-.23-q
    size=.005+.009*f
   }
   if(y< -4.32||x>8.242||x<6.712||z<1.004)size=0
   obj.position.set(x,y,z);obj.quaternion.setFromUnitVectors(up,v.set(0,vy,vz).normalize())
   obj.scale.set(size,size*(1+Math.abs(vy)*.95),size)
   obj.updateMatrix();spray.setMatrixAt(i,obj.matrix)
  }
  spray.instanceMatrix.needsUpdate=true
 }
 // The saw pit has its own inlet and a rigid transform into its local mill frame.
 const plant=new T.Group(),other=wetGroup.clone()
 plant.position.set(21.56,0,5.91);plant.rotation.y=.535
 const factor=1.825/radius
 other.scale.set(1.145,factor,factor)
 other.position.fromArray(sawCentre).sub(new T.Vector3(cx,cy,cz).multiply(other.scale))
 const droplets=other.children.find(o=>o.isInstancedMesh)
 droplets.instanceMatrix=spray.instanceMatrix;droplets.instanceColor=spray.instanceColor
 plant.add(other);scene.add(plant)
 function strap(m){
  m.onBeforeCompile=s=>{
   s.uniforms.advance=drive;s.uniforms.turnTime={value:belts}
   s.fragmentShader='uniform float advance;uniform float turnTime['+belts.length+'];\n'+s.fragmentShader.replace('#include <map_fragment>',`
     int id=int(floor(vMapUv.x*.5+.01));
     float u=vMapUv.x-2.*float(id);
     float phase=fract((vMapUv.y-advance)/turnTime[id]);
     float edge=smoothstep(.376,.494,abs(u-.5));
     float seam=abs(phase-.5)*8.;
     float stitch=step(seam,.062)*smoothstep(.48,.65,sin(37.7*u));
     diffuseColor.rgb*=texture2D(map,vec2(phase*6.,u*.23)).rgb*vec3(.69,.424,.289)*(1.+(1.-smoothstep(.026,.05,seam))*1.41+edge*.72)+vec3(.43,.29,.154)*stitch;
   `)
  }
 }
 return {
  surface:sluice,strap,time,setGate(node){gate=node},setHandwheel(node){handwheel=node},
  step(dt,speed,flow,clock,pos){
   drive.value+=dt>0?dt*speed:clock-drive.value;head.value=flow;time.value+=dt*flow
   if(gate)gate.position.y=(flow-1)*.434
   if(handwheel){
    handwheel.quaternion.setFromAxisAngle(axle,(1-flow)*.434/.058)
    handwheel.position.copy(centre).applyQuaternion(handwheel.quaternion).negate().add(centre)
   }
   wetGroup.visible=flow>.012&&pos.y<-.3&&Math.hypot(pos.x-cx,pos.z-cz)<14
   plant.visible=flow>.012&&pos.x>12&&Math.hypot(pos.x-21,pos.z-3)<14
   if(wetGroup.visible||plant.visible){for(const update of ribbons)update(time.value);splashes(time.value,6*Math.PI*clock/period)}
  }
 }
}
