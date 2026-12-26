import {barn,barnView,toBarn} from './barn-site.mjs'
import {sawFloor,sawLocal,millToWorld,site,ys,metric,original,ground,vertical,forbidden} from './ground.mjs'
export const stairs=[
 {a:-1.85,b:2.85,z:3.37,w:1.42,low:0,high:3.32},
 {a:-1.85,b:2.85,z:-1.22,w:1.45,low:3.32,high:6.42}
];
// Floor height and collision model used by the desktop and XR cameras.
const base=[
 ['Mlýnice','Přízemí',-.21,0,2.14,-.522,-.052,[16,17,19]],
 ['Válcové stolice','Přízemí',-2.37,0,.63,.24,-.05,[3,4]],
 ['Dřevěný sklad','Přízemí',-8.97,0,2.59,-.267,-.117,[10]],
 ['Spodní síň','Suterén',7.05,-2.95,.49,.59,.041,[15,14]],
 ['Dřevěná chodba','Patro',-2.142,3.32,-1.633,-1.283,-.278,[6,5]],
 ['Bílý pokoj','Kuchyň v patře',8.37,3.32,-.27,.065,-.145,[8,9]],
 ['Modrý pokoj','Ložnice v patře',8.28,3.32,.27,-.095+Math.PI,-.159,[7]],
 ['Podkroví','Krov',1.7,6.42,.51,-1.37,.012,[2,1]],
 ['Pohled z obrazu','Před mlýnem',14.73,0,29.28,-.401,.06,[18,11]],
 ['U vantroků','Mlýnice',10.19,0,12.71,-.513,.025,[18,12]],
 ['Zadní přístavek','Exteriér',5.65,0,-20.56,-2.78,.149,[28,13]],
 ['Dvůr','Hospodářské křídlo',-5.8,0,-10.85,-1.24,.15,[27,26,20]],
 ['Stodola','Ze dvora',0,0,0,0,0,[24,22,21,25]],
 ['Závršský rybník','Hráz',12.17,0,33.47,.815,-.073,[11]],
 ['Od meze','Podle snímku z roku 1960',-12.72,0,17.92,1.038,-.135,[18]],
 ['Pilnice','Pracovní podlaha',-1.54,.37,4.87,-.189,-.138,[10]],
 ['Podkolí pily','Spodní pohon',-1.05,-3.17,-5.84,2.185,.016,[10]],
 ['Reforma','Patro',4.235,3.32,-1.565,-1.096,-.151,[5,6]],
 ['Vážení mouky','Přízemí',7.51,0,1.321,.243,-.151,[17,19]],
 ['Mlynářova kancelář','Patro',-8.47,3.32,.58,-.042,-.16,[5,6]],
 ['Transmise','Suterén',-2.617,-2.95,-1.061,.554,-.234,[14,15]],
 ['Vodní kolo','Lednice mlýna',10.951,-2.95,.683,-2.202,-.221,[15,14,18]],
 ['Mlat a seník','Uvnitř stodoly',0,0,0,0,0,[30,25]],
 ['Cihlový oblouk','Pod mlýnicí',9.01,0,-10.68,3.015,-.051,[28,13,15]]
]
export const views=base.map(([n,l,x,y,z,a,b,r],i)=>{
 if(i===12||i===22){
  ;[x,z,a,b]=i===12?barnView(1.71,17.15,-.117,.122):barnView(-1.85,2.88,1.195,.352)
  y=i===12?ground(x,z):barn.floor
 }else if(i===23)y=ground(x,z)
 else if(i===15||i===16){[x,z]=millToWorld(x,z)}else if(i<8||i>=17){[x,z]=metric(x,z);y=vertical(y)}else y=ground(x,z)
 return [n,l,x,y,z,a,b,r]
})
for(const s of stairs){s.low=vertical(s.low);s.high=vertical(s.high)}

export function level(y){return y<-1.47?-2.95:y<1.56?0:y<4.58?vertical(3.32):vertical(6.42)}
export function identify(X,y,Z){
 if(X>13){const [u,v]=sawLocal(X,Z);if(Math.abs(u)<3.32&&Math.abs(v)<7.23)return y< -1.32?16:15}
 let [x,z]=original(X,Z)
 if(Math.abs(x)>12.02||Math.abs(z)>4.71){
  if(Z>30)return 13
  if(X< -5&&Z>11)return 14
  if(X>8&&Z>6&&Z<17)return 9
  if(Z< -31){
   const [u,v]=toBarn(X,Z)
   return Math.abs(v)<barn.d&&Math.abs(u)<barn.w?22:12
  }
  if(Z< -6.2&&Z> -12.8&&X>6.9&&X<12.5)return 23
  if(Z< -6.2||X< -13)return X< -4.5?11:10
  return X>12.2?9:8
 }
 if(y< -1.47)return x<5.47?20:z>.61?21:3;
 if(y<1.56)return x>5.47?18:x< -6.4?2:x> -5.42&&x<.62&&z<.92?1:0;
 if(y<4.58)return x< -6.4?19:x<5.47?(x>0&&z< -1.52?17:4):z<0?5:6;
 return 7;
}
export function nav(blocks,trees=[]){
 const bins=new Map(),key=(x,z)=>Math.floor(x/4)*100+Math.floor(z/4)
 for(let t of trees)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
  const k=key(t[0]+4*i,t[1]+4*j)
  if(!bins.has(k))bins.set(k,[])
  bins.get(k).push(t)
 }
 const fixed=blocks.map(([u,v,w,d,a,b])=>[u,v,w,d,vertical(a),vertical(b)])
 function walk(X,y,Z,r=.215){
  if(X>12){const f=sawFloor(X,Z,y,r);if(f!==undefined)return f===null||Math.abs(f-y)>.21?null:f}
  if(forbidden(X,Z,r))return null
  for(let [a,b,t] of bins.get(key(X,Z))||[])if(Math.hypot(X-a,Z-b)<t+r)return null
  const [x,z]=Math.abs(X)>16||Math.abs(Z)>12?[X,Z]:original(X,Z)
  let out=Math.abs(x)>12.02||Math.abs(z)>4.71
  let floor=out?ground(X,Z):level(y);
  if(Z<-35&&X<-15){
   const [u,v]=toBarn(X,Z)
   if(Math.abs(u+.59)<2.33&&Math.abs(v)<barn.d+.12)floor=barn.floor
  }
  if(out&&Math.abs(floor-y)>.21)return null
  if(!out&&floor>2.91&&floor<4.2&&z>3.78&&(x< -6.4||x> -2.63&&x<5.4))return null
  if(Math.abs(x)>13.25||Math.abs(z)>6.94)return floor
  for(const s of stairs){
   let dz=Math.abs(z-s.z);
   if(x>s.a-r&&x<s.b+r&&dz<s.w/2+r&&y>=s.low-.16&&y<s.high+.16){
    let h=s.low+(s.high-s.low)*Math.min(1,Math.max(0,(x-s.a)/(s.b-s.a)));
    if(dz>s.w/2-r&&x>s.a-r&&x<s.b+r)return null;
    if(x<s.a&&y>s.high-.18)return null;
    if(x>=s.a&&x<=s.b)floor=h;
    if(x>s.b&&y<s.high-.38)return null
   }
  }
  if(Math.abs(y-floor)>.21)return null;
  if(!out&&floor>5.68&&Math.abs(z)>1.98)return null;
  for(let i=0;i<fixed.length;i++){
   const [u,v,w,d,a,b]=fixed[i];
   if(a>floor+1.86||b<floor+.17)continue;
   if(Math.abs(x-u)<w*.5+r&&Math.abs(z-v)<d*.5+r)return null
  }
  return floor
 }
 function move(p,dx,dz,slide=true){
  let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.058))
  for(let j=0;j<n;j++){
   let x=p.x+dx/n,z=p.z+dz/n;
   let y=walk(x,p.y,z);
   if(y!==null){p.x=x;p.z=z;p.y=y;continue}
   if(!slide)return false
   y=walk(x,p.y,p.z);if(y!==null){p.x=x;p.y=y}
   y=walk(p.x,p.y,z);if(y!==null){p.z=z;p.y=y}
  }
  return true
 }
 return {walk,move}
}
