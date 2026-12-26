import {lake,site,inside} from './ground.mjs'

// Positions are in metres in the same local S-JTSK basis as the mill.
// name, X, height above lake, Z, aim X/Y/Z, suggested gallery image
export const aerial=[
 ['Mlýn a rybník',-44,86,-103,25,0,27,40],
 ['Nad dvorem',40,53,21,-8,2,-12,42],
 ['Hráz',131,55,123,45,1,13,32],
 ['Nad hladinou',109,11,97,225,2,292,34],
 ['Závršský rybník',228,78,324,113,0,154,31],
 ['U přítoku',258,39,391,208,0,278,37],
 ['Celý areál',337,154,-9,115,0,159,35]
]
export const ceiling=165
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
// Derive a clearance surface once from mesh vertices, including roofs, tree
// crowns and the dam. Two distance sweeps provide gentle approaches to trees
// while still allowing skimming over the centre of the water.
export function clearance(root){
 const x0=-168,z0=-168,nx=144,nz=160,step=4
 const grid=new Float32Array(nx*nz).fill(lake+.92)
 root.traverse(o=>{
  if(!o.isMesh)return
  const p=o.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   const x=Math.round((p.getX(i)-x0)/step),z=Math.round((p.getZ(i)-z0)/step)
   if(x<0||x>=nx||z<0||z>=nz)continue
   const j=z*nx+x
   grid[j]=Math.max(grid[j],p.getY(i)+4.2)
  }
 })
 // Water mesh vertices lie on the margin. Submerged bed samples are
 // excluded from the clearance calculation in open water.
 for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){
  const j=x+nx*z
  if(grid[j]<lake+4.3&&inside(x0+x*step,z0+z*step,site.pond))grid[j]=lake+.92
 }
 for(const s of [1,-1]){
  for(let j=s>0?0:grid.length-1;j>=0&&j<grid.length;j+=s){
   const col=j%nx
   if(col-s>=0&&col-s<nx)grid[j]=Math.max(grid[j],grid[j-s]-2.45)
   const prev=j-s*nx
   if(prev<0||prev>=grid.length)continue
   grid[j]=Math.max(grid[j],grid[prev]-2.45)
   if(col)grid[j]=Math.max(grid[j],grid[prev-1]-3.46)
   if(col<nx-1)grid[j]=Math.max(grid[j],grid[prev+1]-3.46)
  }
 }
 return (x,z)=>{
  const u=clamp((x-x0)/step,0,nx-1.01),v=clamp((z-z0)/step,0,nz-1.01)
  const a=Math.floor(u),b=Math.floor(v),i=b*nx+a
  return ((1-u+a)*grid[i]+(u-a)*grid[i+1])*(1-v+b)+((1-u+a)*grid[i+nx]+(u-a)*grid[i+nx+1])*(v-b)
 }
}

export function flyer(height){
 const vel=[0,0,0]
 const stop=()=>vel.fill(0)
 function place(index){
  stop()
  const [,x,h,z,dx,dy,dz]=aerial[index]
  const y=Math.max(h+lake-1.62,height(x,z))
  return {pos:{x,y,z},yaw:Math.atan2(dx-x,z-dz),pitch:Math.atan2(dy-y-1.62,Math.hypot(dx-x,dz-z))}
 }
 function step(p,dt,angle,side,forward,rise,fast,vr){
  const maxSpeed=vr?(fast?13:5.8):fast?39:15
  const speed=maxSpeed/Math.max(1,Math.hypot(side,forward)),c=Math.cos(angle),s=Math.sin(angle)
  const target=[(side*c+forward*s)*speed,clamp(rise,-1,1)*maxSpeed*.68,(side*s-forward*c)*speed]
  const ease=1-Math.exp(-dt*(vr?5:8))
  for(let j=0;j<3;j++){
   vel[j]+=(target[j]-vel[j])*ease
   if(Math.abs(vel[j])<.001)vel[j]=0
  }
  p.x=clamp(p.x+vel[0]*dt,-124,365)
  p.z=clamp(p.z+vel[2]*dt,-125,432)
  p.y=clamp(p.y+vel[1]*dt,height(p.x,p.z),ceiling+lake-1.62)
 }
 return {place,step,stop,floor:height}
}

// A screen-only circuit. Position and aim follow separate paths. No roll
// or forced camera movement in WebXR, manual movement cancels the circuit.
const route=[
 [-44,86,-103,25,0,27],[-26,59,-48,32,1,37],
 [4,43,1,68,1,74],[48,32,49,114,1,126],
 [94,19,88,157,1,193],[132,13,142,201,1,269],
 [165,23,199,217,1,307],[201,42,252,205,1,315],
 [239,65,306,211,0,314],[226,76,366,199,0,290],
 [175,75,324,168,0,229],[145,73,263,141,1,152],
 [117,66,196,98,1,79],[92,56,131,45,1,17],
 [70,43,79,12,2,6],[48,36,39,-4,3,-7],[30,35,20,-7,4,-10],
 [16,49,8,-10,2,-15]
]
export const duration=71.2
export function circuit(seconds){
 // Turn back towards the dam on the spoken cue at 23 s, then linger
 // above the mill while the narrator explains the wheel and tailrace.
 const t=1-(1-clamp(seconds/duration,0,1))**1.76
 const s=(route.length-1)*(t-Math.sin(2*Math.PI*t)*.38/(2*Math.PI))
 const i=Math.min(Math.floor(s),route.length-2),u=s-i
 const [x,h,z,tx,ty,tz]=route[i].map((b,j)=>{
  const a=route[Math.max(i-1,0)][j],c=route[i+1][j],d=route[Math.min(i+2,route.length-1)][j]
  return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
 })
 // As the aircraft banks back, lead the eye down the whole pond to the
 // dam, then keep the flume and mill in view above the subtitle panel.
 const y=h+lake,heading=Math.atan2(tx-x,z-tz),pitch=Math.atan2(ty-y,Math.hypot(tx-x,tz-z))
 const ease=v=>{const f=clamp(v,0,1);return f*f*(3-2*f)}
 const aim=ease((seconds-22.8)/3.3),near=ease((seconds-32)/17)
 const dz=z-(16-9*near),dx=7-x
 const delta=Math.atan2(dx,dz)-heading
 const yaw=heading+aim*Math.atan2(Math.sin(delta),Math.cos(delta))
 const tilt=Math.atan2(-y,Math.hypot(dx,dz))+.1-.22*(1-near)
 return {pos:{x,y:y-1.62,z},yaw,pitch:pitch+ease((seconds-21.4)/3.6)*(tilt-pitch)}
}
