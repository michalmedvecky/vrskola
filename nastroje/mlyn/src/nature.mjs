import * as T from 'three'
import {site,inside,ground,distance,channel,lake,shed,sawPlan} from './ground.mjs'

// Shore reflections are projected from the mirrored eye onto the moving normal.
// A sky approximation keeps the render to one stereo pass on headsets.
function pond(scene,root,renderer,shared){
 const mirror=new T.PerspectiveCamera(),look=new T.Vector3(),eye=new T.Vector3(),matrix=new T.Matrix4()
 const buffer=new T.WebGLRenderTarget(640,384,{minFilter:T.LinearFilter,depthBuffer:true})
 const reflection={value:0},water=[]
 const surface=new T.ShaderMaterial({side:T.DoubleSide,
  uniforms:{...shared,picture:{value:buffer.texture},mirror:{value:matrix},reflection},
  vertexShader:`varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 p;uniform vec3 lightDir;uniform float airTime,dusk,morning,reflection;uniform mat4 mirror;uniform sampler2D picture;
   void main(){
    vec3 v=cameraPosition-p;
    float d=length(v);v=normalize(v);
    vec2 q=p.xz;float t=airTime;
    float ll=sin(dot(q,vec2(1.7,-2.36))+t*1.013)+.7*cos(dot(q,vec2(2.84,4.173))-1.134*t);
    float rip=sin(dot(q,vec2(-7.3,18.79))-t*3.6+ll)+.68*cos(dot(q,vec2(2.18,30.1))-2.3*t-ll);
    float wave=sin(dot(q,vec2(4.5,35.6))+2.6*t+.6*rip)+.48*cos(q.y*58.+ll+t*4.32);
    // Fade short waves before their footprint becomes smaller than a pixel.
    float closeup=1.-smoothstep(8.,75.,d);
    rip*=closeup;wave*=closeup;
    ll=mix(.35*sin(q.x*.62+q.y*1.04+t*.53),ll, .16+.84*closeup);
    vec3 n=normalize(vec3(.045*ll+.013*rip,1.,.026*rip+.018*wave));
    vec3 r=reflect(-v,n);
    float f=pow(1.-clamp(dot(n,v),.0,1.),3.);
    vec3 base=mix(vec3(.014,.028,.045),vec3(.006,.021,.04),dusk)*(.85+.093*ll);
    float spark=pow(max(0.,dot(r,lightDir)),217.);
    vec3 horizon=mix(vec3(.55,.66,.72),vec3(.8,.583,.346),morning);
    vec3 env=mix(mix(horizon,vec3(.085,.271,.484),max(0.,r.y)),vec3(.056,.097,.168)+vec3(.212,.04,.021)*pow(1.-abs(r.y),9.),dusk);
    vec4 projected=mirror*vec4(p,1.);
    vec2 uv=projected.xy/max(.001,projected.w)*.5+.5;
    uv+=vec2(.004*ll+.002*rip,.009*rip+.002*wave)*smoothstep(0.,7.,d);
    float border=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
    env=mix(env,texture2D(picture,clamp(uv,.002,.998)).rgb,smoothstep(.0,.046,border)*reflection);
    float altitude=smoothstep(4.,38.,cameraPosition.y);
    env=mix(env,env*vec3(.39,.455,.54),altitude);
    vec3 c=mix(base,env,clamp(.13+f*.68+.04*rip+.082*smoothstep(3.,67.,d),.105,.88));
    c+=spark*vec3(1.,.724,.36)*(1.36-dusk)+.042*max(0.,wave)*(.9-.64*dusk);
    float haze=1.-exp(-d*d*.00000185);
    c=mix(c,mix(horizon,vec3(.081,.091,.171),dusk),haze);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`})
 root.traverse(o=>{if(o.isMesh&&o.material.map?.name==='water'){o.material=surface;water.push(o)}})
 let pose=[],last=-1
 return cam=>{
  cam.getWorldPosition(eye)
  const time=shared.airTime.value
  if(renderer.xr.isPresenting||(eye.z<14||eye.x<0)&&eye.y<9||eye.y<=lake){reflection.value=0;return}
  cam.getWorldDirection(look)
  const now=[...eye,...look,cam.fov,cam.aspect,shared.morning.value,shared.dusk.value]
  if(reflection.value&&eye.y>9&&time-last>0&&time-last<.084)return
  if(reflection.value&&now.every((v,i)=>Math.abs(pose[i]-v)<.001)&&Math.abs(time-last)<.25)return
  last=time;pose=now
  mirror.position.copy(eye);mirror.position.y=2*lake-eye.y
  look.y=-look.y;mirror.up.set(0,-1,0)
  mirror.lookAt(look.add(mirror.position))
  mirror.projectionMatrix.copy(cam.projectionMatrix)
  mirror.projectionMatrixInverse.copy(cam.projectionMatrixInverse)
  mirror.updateMatrixWorld()
  matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  const before=renderer.getRenderTarget(),clips=renderer.clippingPlanes
  water.forEach(o=>o.visible=false)
  renderer.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),-lake)]
  renderer.setRenderTarget(buffer);renderer.render(scene,mirror)
  renderer.clippingPlanes=clips;renderer.setRenderTarget(before)
  water.forEach(o=>o.visible=true)
  reflection.value=1
 }
}

export function seasons(scene,root,renderer,shared){
 let seed=38471
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const plants=new T.Group();scene.add(plants)
 const paths=[[[10.73,5.9],[11.25,10.97],[9.12,17.4],[1.35,22.64],[-2.14,32]],[[-4.42,5.94],[-4.38,10.35],[1.35,22.64]],[[-15,8.15],[-4.38,10.35]]]
 const PI=Math.PI,{cos,sin}=Math
 // Blades and seed heads, with bent tips that share the same breeze.
 const stem=new T.ShaderMaterial({side:T.DoubleSide,uniforms:shared,vertexColors:true,
  vertexShader:`varying vec3 tint;attribute float flex;uniform float dusk,airTime,morning;
   void main(){
    vec3 p=position;
    float wind=sin(p.x*.86+p.z*.59+airTime*2.7)+.42*cos(p.z*2.13-p.x*.86+airTime*4.79);
    p.x+=.103*wind*flex;p.z+=.039*wind*flex;
    float dist=length(cameraPosition-p);
    float light=.62+.16*sin(.59*p.x+.38*p.z)+.1*cos(p.z*1.63-p.x*.74)+.33*min(1.,flex*4.);
    tint=color*light*mix(mix(vec3(1.12,1.,.844),vec3(.75,.72,.68),morning),vec3(.116,.188,.32),dusk);
    tint=mix(tint,mix(vec3(.56,.57,.53),vec3(.042,.065,.114),dusk),smoothstep(8.,65.,dist)*.54);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`varying vec3 tint; void main(){gl_FragColor=vec4(tint,1.);
    #include <colorspace_fragment>
  }`})
 const cells=new Map()
 const colors=[0x697733,0x809146,0x999942,0x839834,0x61743a,0xfffcdb,0xd2991b,0xb7af81,0x78452a,0x8ea1d8].map(x=>new T.Color(x))
 function clump(x,y,z,h,reed){
  const k=Math.floor(x/9)+','+Math.floor(z/9)
  if(!cells.has(k))cells.set(k,{p:[],rgb:[],b:[]})
  const {p,rgb,b}=cells.get(k)
  function pt(dx,dy,dz,c,brightness=1){
   p.push(x+dx,y+dy,z+dz);b.push(Math.max(0,dy)**1.39)
   const {r,g,b:blue}=colors[c]
   rgb.push(r*brightness,g*brightness,blue*brightness)
  }
  for(let j=0;j<(reed?6:5);j++){
   const a=rand()*6.28,r=h*(.12+rand()*.31),w=(reed?.014:.006)+.022*h
   const c=Math.floor(rand()*5),u=cos(a),v=sin(a),yy=h*(.55+.45*rand())
   const X=r*u,Z=r*v
   pt(.38*X+v*w,-.042,.38*Z-u*w,c,.41);pt(.38*X-v*w,-.042,.38*Z+u*w,c,.41);pt(X*1.57,yy,Z*1.57,c,1.57)
  }
  if(reed?rand()<.26:rand()<.186){
   const H=h*1.28,W=reed?.018:.007
   const a=rand()*PI,u=cos(a)*W,v=sin(a)*W
   pt(-u,-.026,-v,1);pt(u,-.026,v,1);pt(.016,H+.005,0,1)
   const c=reed?8:rand()<.46?5:rand()<.65?6:9
   if(reed){
    for(let i=0;i<5;i++){
     const a=i*PI*2/5,u=cos(a)*W,v=sin(a)*W,X=cos(a+1.26)*W,Z=sin(a+1.26)*W
     pt(.015+u,H-.1,v,c);pt(.015+X,H-.1,Z,c);pt(.02+u,H+.065,v,c,1.65)
     pt(.015+X,H-.1,Z,c);pt(.02+X,H+.065,Z,c,1.65);pt(.02+u,H+.065,v,c,1.65)
    }
   }else{
    for(let i=0;i<6;i++){
     const a=i*PI/3,r=.016+h*.036
     pt(.016,H,0,6);pt(.016+cos(a)*r,H+.005,sin(a)*r,c,1.56);pt(.016+cos(a+.83)*r,H+.012,sin(a+.83)*r,c,1.7)
    }
   }
  }
 }
 for(let i=0;i<16300;i++){
  const x=-17+rand()*39,z=6.11+rand()*29
  if(inside(x,z,site.pond)||inside(x,z,shed)||inside(x,z,sawPlan)||distance(x,z,channel,false)<.64)continue
  if(paths.some(p=>distance(x,z,p,false)<.83+rand()*.28))continue
  const patch=.44+.26*sin(x*.93+z*.74)+.23*sin(x*2.32-z*1.76)+.18*cos(z*4.11)
  if(rand()>patch)continue
  const y=ground(x,z)
  clump(x,y-.025,z,(.095+rand()*.213)*(.42+patch*.65),false)
 }
 for(let i=0;i<site.pond.length;i++){
  const [x,z]=site.pond[i],[X,Z]=site.pond[(i+1)%site.pond.length]
  if(Math.min(z,Z)>56||Math.min(x,X)>41||Math.max(x,X)<5)continue
  const steps=Math.ceil(Math.hypot(X-x,Z-z)*31)
  for(let j=0;j<steps;j++){
   const u=x+(X-x)*j/steps+rand()-.5,v=z+(Z-z)*j/steps+rand()-.5
   if(sin(u*1.65+.6*v)+rand()*.61<.05)continue
   clump(u,lake-.09,v,.36+rand()*.61,true)
  }
 }
 for(const {p,rgb,b} of cells.values()){
  const g=new T.BufferGeometry()
  for(const [k,val,size] of [['position',p,3],['color',rgb,3],['flex',b,1]])g.setAttribute(k,new T.Float32BufferAttribute(val,size))
  const mesh=new T.Mesh(g,stem);plants.add(mesh)
 }
 const pts=new T.BufferGeometry(),p=[],r=[]
 for(let i=0;i<5300;i++){
  if(i<4400)p.push(rand()*23-11.5,rand()*11.3-2.67,rand()*10-5)
  else p.push(rand()*37-14,.32+rand()*1.7,6.45+rand()*23)
  r.push(rand()*6.28,rand(),i<4400?0:1)
 }
 pts.setAttribute('position',new T.Float32BufferAttribute(p,3));pts.setAttribute('seed',new T.Float32BufferAttribute(r,3))
 scene.add(new T.Points(pts,new T.ShaderMaterial({uniforms:shared,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:`uniform highp sampler3D transfer;uniform float airTime,dusk,morning;attribute vec3 seed;varying float alpha,bug;
 void main(){
  vec3 p=position;float t=airTime*.43+seed.x,a=seed.y;bug=seed.z;
  p+=vec3(cos(t*1.36+a*2.)+.54*sin(t*.71),sin(t*1.21+a)+.43*cos(t*1.49+a),.61*cos(t-a*3.))*(.103+.49*bug);
  vec4 v=modelViewMatrix*vec4(p,1.);
  vec4 l=texture(transfer,(p+vec3(13.,4.5,6.5))/vec3(26.,15.,13.));
  float sun=mix(l.a,l.b,morning)*(1.-dusk);
  alpha=mix((.04+.48*l.r+.82*sun)*(.5+.5*a),dusk*smoothstep(.33,.995,sin(2.6*t+a*5.)),bug);
  alpha*=smoothstep(.19,.62,-v.z)*(1.-smoothstep(5.+11.*bug,10.+18.*bug,-v.z));
  gl_Position=projectionMatrix*v;gl_PointSize=clamp((1.62+2.7*a+43.*bug)/max(.4,-v.z),1.,9.);
 }`,
 fragmentShader:`varying float alpha,bug;void main(){float a=1.-smoothstep(.015,.5,length(gl_PointCoord-.5));
 gl_FragColor=vec4(mix(vec3(1.,.862,.55),vec3(.91,1.,.341),bug),a*alpha);
 }`
 })))
 const reflect=pond(scene,root,renderer,shared)
 return cam=>{plants.visible=cam.getWorldPosition(eyePos).z>-7||eyePos.y>2.65;reflect(cam)}
}
const eyePos=new T.Vector3()
