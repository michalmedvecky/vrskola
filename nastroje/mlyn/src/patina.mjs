// Grazing light in window bays. Use the actual timber/iron grain as relief;
// derivatives are filtered by the same mip chain as the colour (no extra texture).
export function patina(m,type){
 if(type==='casting')type='iron'
 const relief={oak:.88,iron:1.55,cloth:.51,lime:1.44,brick:1.22,stone:1.24,plaster:1.58,bark:1.16,tile:1.2,soil:.81,meadow:.66}
 if(!relief[type])return
 const surface=type==='oak'?'wood':type==='iron'?'iron':type==='cloth'?'cloth':'masonry'
 m.customProgramCacheKey=()=>type
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 joinery;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n joinery=position;')
  const highlights={
   wood:`
    // The worn paths in the mill are soft-edged and run across many floorboards.
    vec2 aisle=vec2(joinery.z+.18*sin(joinery.x*.91),joinery.x-8.31+.25*cos(joinery.z));
    float path=exp(-2.2*min(aisle.x*aisle.x,aisle.y*aisle.y));
    float floorMask=step(.992,N.y)*step(abs(joinery.y),.016)*step(abs(joinery.x),11.9)*step(abs(joinery.z),4.6);
    float wear=path*floorMask*(.22+.48*grain);
    float dust=exp(-dot((joinery.xz-vec2(3.76,1.31))*vec2(.68,1.),(joinery.xz-vec2(3.76,1.31))*vec2(.68,1.)))*floorMask;
    outgoingLight=mix(outgoingLight,outgoingLight.g*vec3(1.59,1.25,1.08)+vec3(.074,.05,.024),wear);
    outgoingLight+=vec3(.067,.058,.044)*dust*(.33+grain)*(.55+.45*sin(6.7*joinery.x+3.1*joinery.z));
    outgoingLight+=vec3(1.,.87,.71)*(.007+.044*wear)*pow(gloss,12.);
   `,
   iron:`
    float oxide=smoothstep(.03,.213,texel.r-texel.b);
    outgoingLight*=.79+.44*keyLight;
    outgoingLight+=(1.-oxide)*vec3(.96,.98,1.)*(.06*pow(gloss,17.)+.02*rim+.035*pow(max(0.,dot(R,normalize(vec3(-.72,.45,-.49)))),12.));
   `,
   masonry:`
    float w=.035*sin(joinery.x*3.1+joinery.z*1.6)+.02*sin(joinery.x*13.7-joinery.z*14.5);
    float damp=(1.-abs(N.y))*(1.-smoothstep(.05,.55,abs(joinery.y)+w));
    outgoingLight*=1.-damp*vec3(.225,.247,.257);
   `,
   cloth:`outgoingLight*=.83+.24*keyLight;outgoingLight+=.021*rim*vec3(1.,.92,.76);`
  }
  s.fragmentShader='varying vec3 joinery;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec4 swatch=texture2D(map,vMapUv);
   vec3 texel=swatch.rgb;diffuseColor*=swatch;
   float grain=dot(texel,vec3(.36,.54,.10));
   `).replace('#include <opaque_fragment>',`
   vec3 V=normalize(vViewPosition);
   vec3 N=inverseTransformDirection(normal,viewMatrix);
   vec3 dN=normalize(normal-vec3(dFdx(grain),dFdy(grain),0.)*${relief[type].toFixed(2)});
   vec3 R=inverseTransformDirection(reflect(-V,dN),viewMatrix);
   vec3 L=normalize(vec3(-.48,.86,.55));
   float keyLight=max(0.,dot(inverseTransformDirection(dN,viewMatrix),L));
   float gloss=max(0.,dot(R,L));
   float rim=pow(1.-clamp(dot(V,dN),0.,1.),3.);
   outgoingLight*=clamp(1.+.64*(keyLight-max(0.,dot(N,L))),.69,1.32);
   ${highlights[surface]}
   #include <opaque_fragment>
  `)
 }
}
