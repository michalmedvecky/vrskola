import {barn,toBarn,barnWall} from './barn-site.mjs'
import site from './site.json' with {type:'json'}
export {site}
const {abs,min,max,hypot}=Math
const clip=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>clip(t)**2*(3-2*clip(t))
const [nw,b,c,d,e,ne,se,sw]=site.main
// Map the west, east and front outer faces, and all four rear wall vertices,
// into the measured local frame without stretching equipment at the centre.
function rear(x){
 const pairs=[[-12.21,nw],[-2.47,b],[5.07,e],[12.21,ne]]
 for(let j=1;j<4;j++)if(x<=pairs[j][0]||j===3){
  let [u,p]=pairs[j-1],[v,q]=pairs[j],t=(x-u)/(v-u)
  return [mix(p[0],q[0],t),mix(p[1],q[1],t)]
 }
}
export function metric(x,z){
 const t=clip((z+4.91)/9.82),q=rear(x),[X,Z]=[mix(q[0],x*se[0]/12.21,t),mix(q[1],se[1],t)]
 const l=clip((abs(z)-2.45)/2.46),k=clip((abs(x)-5)/7)
 return [x+(X-x)*max(k,l),z+(Z-(-4.91+9.82*t))*l]
}
export function original(X,Z){
 let x=X,z=Z
 for(let i=0;i<8;i++){
  const [a,b]=metric(x,z)
  x+=(X-a)*.8;z+=(Z-b)*.7
  if(abs(X-a)+abs(Z-b)<.00001)break
 }
 return [x,z]
}
export const ys=.94, vertical=y=>y>0?y*ys:y
export function inside(x,z,p){
 let hit=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [u,v]=p[i],[a,b]=p[j]
  if(v>z!==b>z&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit
 }
 return hit
}
export function distance(x,z,p,closed=true){
 let dist=1e6
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  if(!closed&&i===0)continue
  const [a,b]=p[j],[c,d]=p[i],u=c-a,v=d-b
  let t=clip(((x-a)*u+(z-b)*v)/(u*u+v*v||1))
  const dx=x-a-t*u,dz=z-b-t*v
  dist=min(dist,dx*dx+dz*dz)
 }
 return Math.sqrt(dist)
}
export const annex=[b,c,d,e],extras=[annex,...site.others]
export function raw(x,z,grid=site.dtm){
 x=min(129.99,max(0,x+65));z=min(129.99,max(0,z+65))
 let i=Math.floor(x),j=Math.floor(z),a=x-i,t=z-j
 return mix(mix(grid[j][i],grid[j][i+1],a),mix(grid[j+1][i],grid[j+1][i+1],a),t)
}
export const path=[[6.3,20.2],[1.5,31],[-3.4,46],[-10,57],[-20,65]]
export const lake=.34
export function riverY(x,z){return min(lake,raw(x,z)/100-.146)}
export function ground(x,z){
 let h=raw(x,z)/100
 if(z<-31&&x<-12){
  const [u,v]=toBarn(x,z)
  // Grade only the threshold area, leaving the measured slope at the gables.
  const k=smooth((3.42-Math.abs(u+.59))/.84)*smooth((6.9-Math.abs(v))/1.68)
  h=mix(h,barn.floor-.058,k)
 }
 if(z>0&&x>0){
  let shore=distance(x,z,site.pond)
  if(inside(x,z,site.pond))return lake-.024-min(.61,.35*shore)
  h=mix(lake+.018,max(h,lake+.04),smooth(shore/1.26))* (1-smooth((shore-2)/2))+h*smooth((shore-2)/2)
 }
 if(x>18&&x<43){
  const u=distance(x,z,site.stream,false)
  if(u<1.68)h=mix(min(h-.42,lake-.26),h,smooth((u-.38)/1.24))
 }
 // Local grading, kept separate from the source DEM. The raster interpolates
 // across the building and cannot resolve individual basement thresholds.
 if(abs(x)<19&&abs(z)<14){
  const front=smooth((z-2.84)/2.42)*smooth((12.3-z)/5.78)*smooth((15-abs(x))/3)
  h=mix(h,-.021,front)
  const cellar=max(smooth((x-5.01)/3.31)*smooth((17.05-x)/4.2)*smooth((z+12.85)/5.96)*smooth((1.66-z)/3.94),smooth((x-9.76)/1.85)*smooth((17.5-x)/4.53)*smooth((z+10.2)/4.61)*smooth((1.2-z)/3.21))
  h=mix(h,-2.962,cellar)
 }
 // Ease the courtyard into the thresholds of both workshops.
 if(z>5&&z<21&&x<15){
  const k=smooth((z-5)/2)*smooth((21-z)/8)*smooth((x+19)/5)*smooth((12-x)/4)
  h=mix(h,-.12+(z-7)*.036,k)
 }
 if(x>4&&x<13&&z>4&&z<15){
  const k=smooth((z-4.75)/1.92)*smooth((14.98-z)/2.75)*smooth((x-4)/1.6)*smooth((13-x)/1.15)
  h=mix(h,-.445+(z-6.46)*.095,k)
  if(abs(x-10.68)<1.01&&z<7.53)h=mix(h,-.021-.43*smooth((z-5.92)/1.33),smooth((1.01-abs(x-10.68))/.21))
 }
 if(x>11&&x<33&&z> -9&&z<22){
   const [u,v]=sawLocal(x,z)
   const top=smooth((v-1.6)/2.35)*smooth((10.42-v)/3.03)*smooth((u+8.41)/3.41)*smooth((5.61-u)/2.76)
   h=mix(h,.315,top)
   let lower=smooth((-v+.61)/.88)*smooth((v+11.5)/3.53)*smooth((u+6.6)/2.46)*smooth((5.94-u)/2.37)
   h=mix(h,-3.36,lower)
 }
 return h
}
export function forbidden(x,z,r){
 if(x<-44||x>42||z< -59||z>52)return true
 if((x>0&&z>0)&&(inside(x,z,site.pond)||distance(x,z,site.pond)<r))return true
 if(z>4&&z<16&&(distance(x,z,channel,false)<.59+r||inside(x,z,shed)||distance(x,z,shed)<r))return true
 if(x< -12.22&&x> -21.2&&Math.abs(z-5.86)<.18+r)return true
 if(z>11.68&&z<14.11&&x>-2.23&&x<1.98)return true
 if(x>18&&distance(x,z,site.stream,false)<.84+r)return true
 if(z< -33&&x< -15&&barnWall(x,z,r))return true
 for(const p of extras)if(p!==site.others[0]&&(inside(x,z,p)||distance(x,z,p)<r))return true
 return false
}

// Long axis of the saw building, fitted to the parcel by the dam.
const sa=.535,sc=Math.cos(sa),ss=Math.sin(sa)
export const millToWorld=(u,v)=>[21.56+sc*u+ss*v,5.91-ss*u+sc*v]
export const sawLocal=(x,z)=>[sc*(x-21.56)-ss*(z-5.91),ss*(x-21.56)+sc*(z-5.91)]
export const sawPlan=[[-3.1,-7],[3.1,-7],[3.1,7],[-3.1,7]].map(p=>millToWorld(...p))
export const channel=[[7.35,5.85],[6.58,14.61]]
export const shed=[[12.53,4],[16.18,4],[16.18,7.46],[12.53,7.46]]
export function sawFloor(x,z,y,r){
 const [u,v]=sawLocal(x,z)
 if(abs(u)>3.1+r||abs(v)>7+r)return undefined
 if(y> -1.32){
  if(abs(u)>3.01-r&&!(u<0&&abs(v-4.92)<1.02-r)||abs(v)>6.94-r)return null
  if(abs(u-.69)<1.06+r&&v> -5.57-r&&v<4.13+r||u>2.18-r&&v<6.45)return null
  return .37
 }
 if(v>-.58-r||u>2.78-r||u< -2.96+r&&v> -3.43+r)return null
 if(u>1.396-r&&v>-6.51-r||u>-.746-r&&v>-5.287-r)return null
 if(abs(u+1.23)<.12+r&&abs(v+2.01)<.15+r)return null
 return -3.17
}
