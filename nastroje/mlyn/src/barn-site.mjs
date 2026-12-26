import site from './site.json' with {type:'json'}

// st. 192. Use the mean direction of the two long walls so the roof, collision
// planes, floor grading and photo cameras share one rigid coordinate frame.
const corners=site.others[0]
const [a,b,c,d]=corners
const center=k=>corners.reduce((sum,p)=>sum+p[k],0)/4
const length=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
export const barn={
 x:center(0),z:center(1),angle:Math.atan2(a[1]-b[1]+d[1]-c[1],b[0]-a[0]+c[0]-d[0]),
 w:(length(a,b)+length(c,d))/4, d:(length(a,d)+length(b,c))/4,
 floor:1.09, ridge:10.08, edge:6.82, door:[-2.81,1.63]
}
const C=Math.cos(barn.angle),S=Math.sin(barn.angle)
export const fromBarn=(u,v)=>[barn.x+C*u+S*v,barn.z-S*u+C*v]
export const toBarn=(x,z)=>[C*(x-barn.x)-S*(z-barn.z),S*(x-barn.x)+C*(z-barn.z)]
export function barnWall(x,z,r){
 const [u,v]=toBarn(x,z),{d,w,door}=barn
 if(Math.abs(v)>d+.24+r||Math.abs(u)>w+.24+r)return false
 if(Math.abs(u)>w-.22-r||Math.abs(v)>d-.24-r)return u<door[0]+r+.12||u>door[1]-r-.12
 // Raised storage decks flank the open threshing floor. The front opening
 // into the hayloft has a high sill and cannot be entered from outside.
 return u<door[0]+.13+r||u>door[1]-.14-r
}
export function barnView(u,v,az,pitch){
 return [...fromBarn(u,v),az-barn.angle,pitch]
}
