import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {sunlight,hours} from './sun.mjs'

// Real surface positions and the observer share the same light field in both eyes.
// Sampling along the viewing ray stops at the fragment, including moving parts.
const field=`
 uniform highp sampler3D transfer;
 uniform vec3 lightDir;
 uniform float dusk,morning,airTime,waterTime,shaftTime;
 vec3 fieldAt(vec3 p){return (p+vec3(13.,4.5,6.5))/vec3(26.,15.,13.);}
 float house(vec3 p){
  vec3 d=abs(p-vec3(0.,2.8,0.))-vec3(12.03,7.,5.73);
  return 1.-smoothstep(-.15,.095,max(max(d.x,d.z),d.y));
 }
 float shaft(vec4 q){return mix(q.a,q.b,morning)*(1.-dusk);}
`
const illumination=`
 vec3 nW=inverseTransformDirection(normal,viewMatrix);
 vec3 toEye=cameraPosition-millP;
 float dist=length(toEye);
 vec3 eyeRay=toEye/max(.0001,dist);
 float indoors=house(millP);
 vec4 incident=texture(transfer,fieldAt(millP+.134*nW))*indoors;
 float spill=incident.r*incident.r;
 float beam=shaft(incident);
 float across=clamp(dot(nW,lightDir),0.,1.);
 float grazing=pow(max(0.,1.-abs(dot(nW,eyeRay))),3.);
 float day=1.-dusk;
 float flutter=.986+.018*sin(airTime*4.9+millP.x)+.022*sin(airTime*8.15+millP.z);
 vec3 amber=vec3(1.,.51,.173);
 vec3 sunlight=mix(vec3(1.,.837,.585),vec3(1.,.65,.304),morning);
 vec3 envTint=mix(vec3(.81,.929,1.08),vec3(.662,.843,1.07),dusk);
 vec3 daylightFill=envTint*incident.g*(.68*day+.165*dusk);
 // Indirect only. Keep the existing high-resolution sun shadow at the surface.
 outgoingLight*=mix(vec3(1.),mix(vec3(.76,.794,.846),vec3(.81,.82,.929),dusk),indoors);
 vec3 lampLight=amber*flutter*spill*(2.85+6.05*dusk);
 outgoingLight+=diffuseColor.rgb*(lampLight+daylightFill+sunlight*beam*(.85+.9*across));
 outgoingLight+=vec3(.03,.024,.016)*grazing*(spill+beam);
 if(millP.y<0.&&millP.x>4.8&&millP.z>-.3&&millP.x<11.95){
  // Moving bands of light reflected from the millrace and the soaked rim.
  vec3 dw=millP-vec3(7.48,-2.445,3.105);
  float nearWater=(1.-smoothstep(2.2,4.6,length(dw)))*(1.-smoothstep(-.97,.18,millP.y));
  float rim=length(dw.yz);
  float wet=nearWater*(.34+.63*smoothstep(.87,1.81,rim))*(1.-smoothstep(.32,.44,abs(dw.x)));
  vec2 phase=vec2(dot(millP,vec3(2.6,.6,1.2)),dot(millP,vec3(1.,.88,-1.7)));
  float bands=sin(phase.x*5.2+1.24*sin(phase.y*2.7+waterTime*1.72)+waterTime*1.81)
             +.77*sin(phase.y*4.3+1.49*sin(phase.x*2.9-waterTime*1.33)-waterTime*.97);
  float caustic=.28+.73*pow(max(0.,1.-abs(bands*.89)),4.);
  vec3 flash=reflect(-eyeRay,nW);
  vec3 lampDir=normalize(vec3(8.11,-.766,1.473)-millP);
  float spec=pow(max(0.,dot(lampDir,flash)),23.);
  float blue=pow(max(0.,dot(flash,normalize(vec3(-.2,.9,.42)))),12.);
  outgoingLight*=1.-.265*wet;
  outgoingLight+=nearWater*(.4+day*.6)*(diffuseColor.rgb*vec3(.086,.346,.494)+vec3(.002,.008,.013))*caustic;
  outgoingLight+=wet*(spec*vec3(.67,.366,.138)+blue*vec3(.21,.306,.407)+grazing*.105);
  // Project the rotor in the direction of the lamp on the opposite wall.
  if(dw.x<-.33){
   vec3 lamp=vec3(1.69,1.515,1.235);
   vec2 proj=mix(dw.yz,lamp.yz,-dw.x/(lamp.x-dw.x));
   float r=length(proj);
   float shadow=1.-smoothstep(.093,.27,abs(sin((atan(proj.x,proj.y)-shaftTime*.673198426)*6.))*r);
   outgoingLight*=1.-.38*nearWater*shadow*(1.-smoothstep(1.43,1.69,r));
  }
 }
 if(dist>1.&&dusk<.99&&abs(cameraPosition.z)<6.65&&abs(cameraPosition.x)<13.){
  float lengthInAir=min(dist,9.);
  float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float mist=0.;
  vec3 start=fieldAt(cameraPosition);
  vec3 travel=eyeRay*lengthInAir/vec3(26.,15.,13.);
  for(int j=0;j<AIR_STEPS;j++){
   vec3 uvw=start-travel*(float(j)+seed)/float(AIR_STEPS);
   vec3 box=abs(uvw-.5);
   float gate=1.-smoothstep(.446,.496,max(box.x,max(box.y,box.z)));
   mist+=gate*shaft(texture(transfer,uvw));
  }
  float forward=pow(max(0.,dot(lightDir,-eyeRay)),4.);
  outgoingLight+=sunlight*mist*lengthInAir*(.045+.23*forward+.033*morning)/float(AIR_STEPS);
 }
 // Haze in low ground, most apparent when looking into the early sun.
 float exterior=1.-indoors;
 float veil=1.-exp(-dist*.0103*exterior*(.62+morning*.96)*exp(-max(0.,millP.y)*.129));
 vec3 mistColor=mix(mix(vec3(.42,.52,.61),vec3(.754,.604,.426),morning),vec3(.086,.12,.199),dusk);
 outgoingLight=mix(outgoingLight,mistColor,veil*mix(.296,.104,smoothstep(8.,37.,cameraPosition.y)));
 if(indoors>.01){
  vec3 equipment=millP-vec3(-1.96,-1.89,-3.56);
  float workLight=exp(-dot(equipment,equipment)*.266);
  outgoingLight+=diffuseColor.rgb*(vec3(.23,.222,.215)+workLight*vec3(1.22,.733,.388)*(.58+.42*nW.y));
  outgoingLight+=vec3(.0072,.0068,.0064)*indoors;
 }
`
const grade=`
 // Gentle film shoulder to retain detail in the bright limewashed walls.
 outgoingLight=max(vec3(.0),outgoingLight);
 outgoingLight=outgoingLight*(1.015+outgoingLight*.38)/(1.+outgoingLight*.64+outgoingLight*outgoingLight*.352);
 outgoingLight+=vec3(.002,.0028,.004)*(1.+.5*dusk);
`
// The mill's high-resolution shadow map covers just the yard. Project crowns
// of the wider valley onto the ground for each sun direction, once on load.
function canopyShadows(root){
 const side=1024,mask=new Uint8Array(side*side*4)
 root.traverse(o=>{
  if(!o.isMesh||o.material.map?.name!=='crown')return
  const p=o.geometry.attributes.position
  for(let i=0;i+3<p.count;i+=4){
   const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2)+p.getX(i+3))*.25
   const z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2)+p.getZ(i+3))*.25
   const r=Math.min(10,Math.hypot(p.getX(i)-p.getX(i+1),p.getZ(i)-p.getZ(i+1))*.77)
   if(r<.4||Math.max(Math.abs(x),Math.abs(z))<22)continue
   for(let j=0;j<2;j++){
    const [sx,,sz]=sunlight[j],k=j===0?4.7:2.81
    const a=1.5*(x+160-sx*r*k),b=1.5*(z+175-sz*r*k)
    for(let v=Math.max(0,Math.floor(b-r));v<Math.min(side,b+r);v++)
     for(let u=Math.max(0,Math.floor(a-r));u<Math.min(side,a+r);u++){
      const d=((u-a)**2+(v-b)**2)/(r*r)
      if(d<1){
       const h=(u+v*side)*4+j
       mask[h]=Math.min(255,mask[h]+155*(1-d))
      }
     }
   }
  }
 })
 const tex=new T.DataTexture(mask,side,side)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
function alter(m,kind,shared,coarse){
 const original=m.onBeforeCompile,key=m.customProgramCacheKey()
 const leaf=['twig','crown','woods'].includes(kind)
 const extra=kind==='meadow'?`
   vec2 land=millP.xz;
   vec2 uvShade=(land+vec2(160.,175.))*1.5/1024.;
   vec2 shade=texture2D(grove,uvShade).rg;
   float shadow=mix(shade.g,shade.r,morning)*(1.-dusk);
   float valley=smoothstep(42.,100.,length(land));
   vec2 crop=land*mat2(.909,-.416,.416,.909);
   float rows=sin(crop.x*2.9+.3*sin(crop.y*.123));
   float lane=abs(fract(crop.x/19.)-.5);
   float vines=smoothstep(.03,.07,lane)-smoothstep(.087,.117,lane);
   outgoingLight*=mix(vec3(1.),vec3(.923,1.08,.94)*(.983+.047*rows-.196*vines),valley);
   outgoingLight*=1.-shadow*.64*smoothstep(.01,.08,min(min(uvShade.x,uvShade.y),min(1.-uvShade.x,1.-uvShade.y)));
   float trackEdge=3.;
   for(int ti=0;ti<7;ti++){
    vec4 route[7]=vec4[7](vec4(10.73,5.9,11.25,10.97),vec4(11.25,10.97,9.12,17.4),vec4(9.12,17.4,1.35,22.64),vec4(1.35,22.64,-2.14,32.),vec4(-4.42,5.94,-4.38,10.35),vec4(-4.38,10.35,1.35,22.64),vec4(-15.,8.15,-4.38,10.35));
    vec2 a=land-route[ti].xy,b=route[ti].zw-route[ti].xy;
    trackEdge=min(trackEdge,length(a-b*clamp(dot(a,b)/dot(b,b),0.,1.)));
   }
   float soil=smoothstep(.02,.38,(.9-trackEdge)+.197*sin(land.x*2.41+land.y*1.1)+.67*texel.g);
   vec3 pathCol=dot(outgoingLight,vec3(.24,.59,.17))*vec3(1.84,1.27,.735);
   outgoingLight=mix(outgoingLight*vec3(.874,.85,.82),pathCol,soil*.87);
  `:kind==='pane'?`
   float glint=pow(.5+.5*sin(millP.x*1.9+millP.y*1.43+millP.z*1.27),2.);
   float fromYard=1.-house(cameraPosition);
   vec3 tint=mix(vec3(.144,.222,.29),vec3(.92,.378,.068),dusk);
   outgoingLight=mix(outgoingLight,tint*(.48+.38*glint),.75*fromYard);
   diffuseColor.a=mix(.16,.29+.57*dusk+.13*grazing,fromYard);
 `:kind==='lamp'?`outgoingLight+=vec3(.43,.2,.04)*flutter;`:leaf?`
   outgoingLight*=vec3(.82,.847,.845);
   outgoingLight+=diffuseColor.rgb*(.18+.36*morning)*day*max(0.,dot(-eyeRay,lightDir));
 `:''
 m.customProgramCacheKey=()=>key+'-mill-light-'+kind
 m.onBeforeCompile=(s,r)=>{
  original.call(m,s,r)
  if(kind==='meadow'){
   s.fragmentShader='uniform sampler2D grove;\n'+s.fragmentShader.replace('vec4 swatch=texture2D(map,vMapUv);',`
    vec2 uv=joinery.xz;
    float blend=smoothstep(23.,77.,length(uv));
    vec4 swatch=texture2D(map,vMapUv);
    vec2 turn=mat2(.85,.527,-.527,.85)*uv;
    vec4 field=texture2D(map,turn*.073)*.46+texture2D(map,uv*.159+sin(turn*.032))*.28+texture2D(map,turn*.0223)*.26;
    swatch=mix(swatch,field,blend);
   `)
  }
  Object.assign(s.uniforms,shared)
  s.vertexShader='varying vec3 millP; uniform float airTime;\n'+s.vertexShader.replace('#include <project_vertex>',`
   ${leaf&&kind!=='woods'?`
    transformed.x+=.049*sin(1.39*airTime+transformed.z*.49+transformed.y*.4)+.027*sin(2.11*airTime+transformed.x);
    transformed.z+=.021*sin(1.172*airTime+transformed.x*1.08);
   `:''}
   millP=(modelMatrix*vec4(transformed,1.)).xyz;
   #include <project_vertex>
  `)
  s.fragmentShader='#define AIR_STEPS '+(coarse?5:10)+'\nvarying vec3 millP;\n'+field+s.fragmentShader.replace('#include <opaque_fragment>',illumination+extra+grade+'\n#include <opaque_fragment>')
 }
}
export function illuminate(scene,root,hemi,sun,source,renderer,packed,hydro,haloMat,glowMat){
 const raw=gunzipSync(Uint8Array.from(atob(packed),c=>c.charCodeAt(0)))
 const tex=new T.Data3DTexture(raw,260,150,130)
 tex.format=T.RGBAFormat;tex.type=T.UnsignedByteType
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 const coarse=matchMedia('(pointer:coarse)').matches||!!navigator.xr&&/Quest/.test(navigator.userAgent)
 const shared={grove:{value:canopyShadows(root)},lightDir:{value:source},transfer:{value:tex},morning:{value:1},dusk:{value:0},waterTime:hydro.time,shaftTime:{value:0},airTime:{value:0}}
 const seen=new Set()
 scene.traverse(o=>{
  const m=o.material
  if(!m||seen.has(m)||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial))return
  seen.add(m)
  alter(m,m.map?.name||'crew',shared,coarse)
 })
 function set(i){
  const [ambient,intensity,tint,watts,fog]=[
   [0xb8d5ff,2.25,0xffcf85,5.1,0xeddeca],
   [0xd6e8ff,2.48,0xffebc5,4.51,0xc0d4df],
   [0x81a8f3,1.34,0xb6d6ff,.87,0x495879]
  ][i]
  hemi.color.set(ambient);hemi.intensity=intensity
  hemi.groundColor.set(i===2?0xa48984:0xffe6c6)
  shared.morning.value=+(i===0);shared.dusk.value=+(i===2)
  source.fromArray(sunlight[i]).normalize()
  sun.color.set(tint);sun.intensity=watts;sun.position.copy(source).multiplyScalar(44)
  renderer.shadowMap.needsUpdate=true
  scene.fog.color.set(fog);scene.fog.density=i===2?.013:i===0?.0088:.007
  haloMat.opacity=i===2?.92:.68;glowMat.opacity=[.56,.36,.078][i]
 }
 return {shared,set,step(t,clock){shared.airTime.value=t;shared.shaftTime.value=clock}}
}
