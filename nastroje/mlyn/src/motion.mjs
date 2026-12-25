// A 28 second closed cycle. All speeds are signed whole turns per cycle.
// The same tracks drive the offline viewer, WebXR and external glTF viewers.
export const period=28
export const motions=new Map()
export function register(name,pivot,axis,turns,stroke){
 if(!motions.has(name))motions.set(name,{pivot,axis,turns,stroke})
 const previous=motions.get(name)
 if(previous.turns!==turns || previous.pivot.some((x,i)=>Math.abs(x-pivot[i])>.001))throw Error('Different axes for '+name)
}
export function animateGLB(json,append){
 const animation={name:'Chod mlýna',channels:[],samplers:[]}
 const inputs=new Map()
 function attribute(values,n){
  const d=Float32Array.from(values)
  return json.accessors.push({bufferView:append(Buffer.from(d.buffer)),componentType:5126,count:d.length/n,type:n===4?'VEC4':n===3?'VEC3':'SCALAR',min:n===1?[0]:undefined,max:n===1?[period]:undefined})-1
 }
 json.nodes.forEach((node,index)=>{
  const motion=motions.get(node.name)
  if(!motion)return
  const {pivot,axis,turns,stroke,crank,cup}=motion,frames=Math.abs(turns)*(cup?896:crank?96:stroke?32:8)
  const times=[],samples=[],swings=[]
  node.translation=pivot
  node.extras={turns,stroke:stroke||0}
  for(let i=0;i<=frames;i++){
   const h=Math.PI*turns*i/frames
   times.push(period*i/frames)
   if(cup){
    const {H,rr,offset}=cup,L=2*(H+Math.PI*rr)
    const s=((i*turns/frames+offset)%1)*L,down=s>=L/2
    const u=s-(down?L/2:0),angle=(down?Math.PI:0)+Math.max(0,u-H)/rr
    const rise=(down?H-Math.min(H,u):Math.min(H,u))+rr*Math.sin(angle)
    samples.push(pivot[0],pivot[1]+rise,pivot[2]+rr*(1-Math.cos(angle)))
    swings.push(Math.sin(angle*.5),0,0,Math.cos(angle*.5))
   }else if(crank){
    const {up,side,r,length,rod}=crank,v=r*Math.sin(2*h)
    const drop=r*(Math.cos(2*h)-1)+(rod?0:Math.sqrt(length*length-v*v)-length)
    samples.push(...pivot.map((x,j)=>x+up[j]*drop+(rod?side[j]*v:0)))
    if(rod){
     const q=-Math.asin(v/length)*.5
     swings.push(...axis.map(x=>Math.sin(q)*x),Math.cos(q))
    }
   }else if(stroke)samples.push(...pivot.map((x,j)=>x+axis[j]*stroke*Math.sin(2*h)))
   else samples.push(...axis.map(x=>Math.sin(h)*x),Math.cos(h))
  }
  if(!inputs.has(frames))inputs.set(frames,attribute(times,1))
  if(swings.length){
   let i=animation.samplers.push({input:inputs.get(frames),output:attribute(swings,4),interpolation:'LINEAR'})-1
   animation.channels.push({sampler:i,target:{node:index,path:'rotation'}})
  }
  const sampler=animation.samplers.push({input:inputs.get(frames),output:attribute(samples,stroke||crank||cup?3:4),interpolation:'LINEAR'})-1
  animation.channels.push({sampler,target:{node:index,path:stroke||crank||cup?'translation':'rotation'}})
 })
 if(new Set(animation.channels.map(c=>c.target.node)).size!==motions.size)throw Error('Missing moving geometry')
 json.animations=[animation]
}
