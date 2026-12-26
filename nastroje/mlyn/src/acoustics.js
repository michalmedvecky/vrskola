// Local, mono Sound recordings, independently positioned in the listener's space.
// Only a visible sound control, M or an explicit VR entry can open the audio device.
import {supplyFlow,shift,cart,scale,plus} from './shift.mjs'
export function acoustics(encoded,button,slider,paint){
 let quiet=false,ctx,volume,loaded,active=false,touched=false,blocked=false,nextTime=0
 const sources=[]
 const level=(param,value,k=.067)=>param.setTargetAtTime(value,ctx.currentTime,k)
 const label=()=>{
  const text=blocked?'Zkusit zvuk znovu':active?'Ztlumit zvuk':'Zapnout zvuk'
  button.setAttribute('aria-pressed',String(active));button.title=text+' (M)'
  button.setAttribute('aria-label',text)
  button.innerHTML=paint(active?'speaker':'silent')+'<span>'+text+'</span>'
 }
 function gain(){if(volume)level(volume.gain,active&&!document.hidden?Number(slider.value)/80*(quiet?.19:1):0,.046)}
 function ear(param,n){if(param)level(param,n,.027)}
 function node(buffer,x,y,z,intensity,band,pitch,offset,kind,cycle=0){
  const voice=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),pan=ctx.createPanner(),mix=ctx.createGain()
  voice.buffer=buffer;voice.loop=true;voice.playbackRate.value=pitch
  pan.panningModel='equalpower';pan.rolloffFactor=0;pan.setPosition(x,y,z)
  filter.type='lowpass';filter.frequency.value=band;filter.Q.value=-3
  mix.gain.value=0
  voice.connect(filter).connect(mix).connect(pan).connect(volume)
  voice.start(0,offset%buffer.duration)
  sources.push({voice,filter,mix,x,y,z,intensity,band,pitch,kind,cycle})
 }
 // Short, randomly spaced impacts for wheat against wood. The finer stock
 // has a softer, steadier rustle, panned at the currently open filling head.
 function pouring(fine){
  const sr=ctx.sampleRate,b=ctx.createBuffer(1,sr*3,sr),out=b.getChannelData(0)
  let seed=fine?913:123
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<(fine?15800:2600);i++){
   const k=Math.floor(rand()*out.length),amp=(fine?.022:.104)*(.22+rand()**2)
   const f=(fine?420+rand()*2200:1100+rand()*3800)*Math.PI*2/sr
   const n=Math.ceil((.002+rand()*.009)*sr)
   for(let j=0;j<n;j++){
    const s=(1-j/n)**3
    out[(k+j)%out.length]+=amp*s*(fine?rand()-.5:.59*Math.sin(j*f)+.46*(rand()-.5))
   }
  }
  return b
 }
 // Short, non-looping contact sounds. A soft heel-to-sole double attack,
 // a damped wooden bed and a shorter metallic ring on the scale.
 const sounds={}
 let previous=null
 function contactSound(type){
  if(sounds[type])return sounds[type]
  const sr=ctx.sampleRate,b=ctx.createBuffer(1,Math.ceil(sr*.43),sr),out=b.getChannelData(0)
  const boot=type==='boot',iron=type==='scale',f=boot?116:iron?91:72
  const {exp,sin,PI}=Math
  let seed=127,low=0,upper=0
  for(let i=0;i<out.length;i++){
   const t=i/sr,u=Math.max(0,t-(boot?.058:.036))
   const noise=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1
   low+=.055*(noise-low);upper+=.39*(noise-upper)
   const hit=(1-exp(-t*(boot?870:279)))*exp(-t*(boot?43:23))
   const after=(1-exp(-u*490))*exp(-u*(boot?53:28))
   const pulse=sin(2*PI*f*t+.98*(1-exp(-t*88)))
   out[i]=hit*(.37*pulse+low*1.06+.088*upper+.132*sin(2*PI*f*1.91*t))
    +after*(.42*low+.119*upper+.146*sin(2*PI*f*1.42*u))
    +(iron?.044*after*(sin(u*2*PI*692)+.7*sin(u*2*PI*1288)):0)
  }
  return sounds[type]=b
 }
 function contact(type,[x,y,z],power,pace,pos){
  if(Math.abs(y-pos.y)>1.65||Math.hypot(x-pos.x,z-pos.z)>7.8)return
  const voice=ctx.createBufferSource(),mix=ctx.createGain(),pan=ctx.createPanner()
  voice.buffer=contactSound(type);voice.playbackRate.value=pace
  pan.panningModel='equalpower';pan.refDistance=1.6;pan.rolloffFactor=1.37;pan.setPosition(x,y,z)
  mix.gain.value=power
  voice.connect(mix).connect(pan).connect(volume)
  voice.onended=()=>{voice.disconnect();mix.disconnect();pan.disconnect()}
  voice.start()
 }
 function contacts(pos,clock,rate){
  if(document.hidden||rate<.02){previous=null;return}
  const frame=shift(clock),before=previous
  previous={clock,frame}
  if(!before)return
  const dt=plus(clock-before.clock,28)
  if(dt<=0||dt>.27)return // don't replay old sounds after seeking
  const strength=Math.sqrt(rate)
  if(plus(clock-7.856)<dt)contact('scale',scale,.55*strength,1,pos)
  if(plus(clock-1.512)<dt)contact('cart',cart,.54*strength,.97,pos)
  frame.crew.forEach((p,i)=>{
   p.feet.forEach(([x,,z,,,phase],j)=>{
    if(phase>.36||before.frame.crew[i].feet[j][5]<.58||p.walk<.18)return
    const c=Math.cos(p.angle),s=Math.sin(p.angle)
    const foot=[p.x+x*c+z*s,p.y+.043,p.z+z*c-x*s]
    contact('boot',foot,(.073+.064*p.load)*strength*p.walk,1.08-.101*p.load+.037*j-.028*i,pos)
   })
  })
 }
 function start(){
  ctx=new AudioContext()
  volume=ctx.createGain();volume.gain.value=0
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-10;limiter.knee.value=7;limiter.ratio.value=7;limiter.attack.value=.003;limiter.release.value=.15
  volume.connect(limiter).connect(ctx.destination)
  loaded=Promise.all(encoded.map(s=>ctx.decodeAudioData(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer))).then(([water,wheel,mill])=>{
   node(water,7.43,-1.47,2.117,1.31,10800,1.18,.9,'flow',108)
   node(water,6.886,.112,10.655,1.08,11000,1,5.51,'flow')
   node(water,22.64,.24,30.74,.53,5600,.69,1.84,'pond')
   node(wheel,7.974,-2.445,3.105,1.71,6800,.86,2.74,'turn',36)
   node(mill,-3.87,1.056,-1.91,1.036,7600,.934,.62,'turn',56)
   node(mill,-.64,1.023,-2.16,.684,6300,1.184,4.27,'turn',56)
   node(wheel,-1.515,-1.902,-3.622,1.618,7800,1.39,3.375,'turn',720)
   node(mill,1.549,-1.913,-2.616,.721,2270,.667,7.13,'turn',108)
   node(mill,.762,4.521,-3.421,.572,4090,1.413,1.68,'turn',108)
   node(wheel,-1.369,7.197,1.255,1.07,5200,1.328,.85,'turn',12)
   node(mill,21.346,1.81,4.22,1.1,6530,1.116,2.8,'turn',60)
   node(wheel,20.699,-2.231,3.546,1.35,6200,1,1.33,'turn',60)
   node(water,21.006,-1.381,1.157,1.072,7800,1.027,.1,'flow',102)
   const kernels=pouring(false),powder=pouring(true)
   node(kernels,-3.85,4.27,-1.91,.54,6300,1.04,.8,'grain')
   node(kernels,-.72,4.27,-2.445,.54,6300,.952,.3,'grain')
   node(kernels,-2.977,8.29,.418,.59,4300,.78,1.67,'grain',128)
   node(kernels,0,6.53,2.24,.32,3800,.84,.42,'grain',72)
   node(powder,3.09,1.02,1.291,.73,4800,.98,0,'left')
   node(powder,4.424,1.02,1.291,.73,4800,1.07,1.89,'right')
   nextTime=0
  })
 }
 async function toggle(want=!active){
  touched=true;active=want;previous=null;blocked=false;label()
  if(!active){gain();return}
  try{
   if(!ctx)start()
   await Promise.all([ctx.resume(),loaded])
   gain()
  }catch(e){active=false;blocked=true;label();gain();console.warn('Zvuk se nepodařilo spustit.',e)}
 }
 function update(pos,yaw,pitch,height,rate,flow,clock){
  if(!active||!ctx||!sources.length||ctx.currentTime<nextTime)return
  nextTime=ctx.currentTime+.019
  const listener=ctx.listener,Y=pos.y+height
  const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
  const eye=[pos.x,Y,pos.z],f=[s*cp,sp,-c*cp],up=[-s*sp,cp,c*sp]
  if(listener.positionX)for(let [i,k] of ['X','Y','Z'].entries()){
   ear(listener['position'+k],eye[i]);ear(listener['forward'+k],f[i]);ear(listener['up'+k],up[i])
  }else{listener.setPosition(...eye);listener.setOrientation(...f,...up)}
  const indoor=Math.abs(pos.x)<12.04&&Math.abs(pos.z)<5.48
  if(indoor)contacts(pos,clock,rate)
  else previous=null
  for(const a of sources){
   const d=Math.hypot(pos.x-a.x,(Y-a.y)*1.44,pos.z-a.z)
   const wall=indoor!==(Math.abs(a.x)<12&&Math.abs(a.z)<5.48)
   const across=indoor&&(pos.x>5.47||pos.x< -6.4)&&(a.x<5.47&&a.x> -6.4)
   const floor=Math.abs(Y-a.y)>2.47
   const muffled=floor||wall||across
   const decay=(floor?.28:1)*(wall?.44:1)*(across?.54:1)
   const bag=a.kind==='left'||a.kind==='right'
   const silent=bag&&((clock<14)!==(a.kind==='left'))
   const driving=silent?0:a.kind==='pond'?1:a.kind==='flow'?flow:rate
   const beat=a.cycle?1+.154*Math.cos(clock*a.cycle*2*Math.PI/28):1
   const amount=a.intensity*beat*decay/(1+(d/(a.kind==='pond'?9:bag||a.kind==='grain'?1.5:3.74))**1.7)
   const pour=a.kind==='grain'&&a.y===4.27?supplyFlow(clock,a.x< -2?0:1):1
   level(a.mix.gain,amount*Math.sqrt(driving)*pour)
   level(a.filter.frequency,muffled?Math.min(a.band,wall?1090:772):a.band,.111)
   level(a.voice.playbackRate,a.pitch*(.34+.66*driving),.074)
  }
 }
 slider.oninput=gain;button.onclick=()=>toggle()
 document.addEventListener('visibilitychange',()=>{previous=null;gain()})
 label()
 return {toggle,update,duck(v){quiet=v;gain()},enter(){if(!touched)toggle(true)},get active(){return active},get ctx(){return ctx},get volume(){return volume},get sources(){return sources}}
}
