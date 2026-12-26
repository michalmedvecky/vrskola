import {waterGuide} from './water-guide.mjs'
import {aerial,flyer,clearance,circuit} from './flight.mjs'
import {barn,fromBarn} from './barn-site.mjs'
import {site,metric,vertical,sawPlan,channel,shed,lake} from './ground.mjs'
import {hydraulicScene} from './hydro.js'
import {seasons} from './nature.mjs'
import {illuminate} from './light.mjs'
import {xrGuide} from './xr-guide.mjs'
import {guide} from './lesson.mjs'
import {hours} from './sun.mjs'
import {acoustics} from './acoustics.js'
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
import {stations} from './study.mjs'
import {grainTour} from './grain-tour.mjs'
import {patina} from './patina.mjs'
import {grist} from './grist.js'
import {period} from './motion.mjs'
import {views,nav,identify,level,stairs} from './walk.mjs'
const $=id=>document.getElementById(id);
const icon={
 flight:'<path d="M3 11 21 3l-7 18-3-7-8-3Zm8 3L21 3"/>',
 ear:'<path d="M4 21l13-14M7 17c-4-.4-5-3-4-7 3 1 5 3 4 7zm4-4c-4-.4-5-3-4-7 3 1 5 3 4 7zm4-4c-4-.4-5-3-4-7 3 1 5 3 4 7zm2-2c-.4-3 1-5 5-6-.2 4-2 6-5 6zM7 17c.7 4 3.3 5 7 4-1-3-3-5-7-4zm4-4c.7 4 3.3 5 7 4-1-3-3-5-7-4zm4-4c.7 4 3.3 5 7 4-1-3-3-5-7-4z"/>',
 gears:'<circle cx="12" cy="12" r="3.3"/><path d="M10 2h4l.5 2.5 2 .9 2.2-1.3 2.2 2.8-1.6 2 .6 2.1 2.1.9-.5 3.6-2.7.2-1.3 1.8.7 2.5-3.3 1.6-1.5-2-2.5.1-1.4 2-3.4-1.5.6-2.6-1.5-1.9-2.6-.1L2 12l2.2-1 .5-2.2-1.5-2 2.2-2.7 2.1 1.3 2.1-1z"/>',
 speaker:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 silent:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6M16 15l6-6"/>',
 pause:'<path stroke-width="3.5" d="M8 5v14M16 5v14"/>',
 play:'<path d="M6 4l13 8-13 8z" fill="currentColor"/>',
 millwheel:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7m0 4v7M3 12h7m4 0h7M6 6l4.6 4.6m2.8 2.8L18 18M6 18l4.6-4.6m2.8-2.8L18 6"/>',
 compare:'<path d="M3 4h18v14H3zM12 18v4M3 15l5-6 4 5 4-4 5 6M8 21h8"/><circle cx="14" cy="8" r="1"/>',
 photos:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m3 16 5-5 5 5 4-4 4 4"/><circle cx="15" cy="9" r="1.4"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
 vr:'<path d="M7 5h10q4 0 4.5 4l.6 6c.4 4-5.7 5-7.5 2l-1.1-1.6q-1.5-2-3 0L9.4 17c-1.8 3-7.9 2-7.5-2l.6-6Q3 5 7 5Z"/><circle cx="7.5" cy="11.5" r="1.6"/><circle cx="16.5" cy="11.5" r="1.6"/>',
 prev:'<path d="m10 5-7 7 7 7m-7-7h18"/>',next:'<path d="m14 5 7 7-7 7m7-7H3"/>',
 down:'<path d="m5 9 7 7 7-7"/>',close:'<path d="m5 5 14 14m0-14L5 19"/>',
 full:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
 sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.2 2.2m11.2 11.2 2.2 2.2m-15.6 0 2.2-2.2M17.6 6.4l2.2-2.2"/>',
 moon:'<path d="M21 15A9.3 9.3 0 0 1 9 3a9.3 9.3 0 1 0 12 12Z"/><path d="M17 3v6m-3-3h6"/>',
 dawn:'<path d="M2 17h20M6 21h12m-11-7a5 5 0 0 1 10 0M2 13h2m16 0h2M4 5l2 2m12 0 2-2M12 5V2"/>',
 guide:'<path d="M4 14v-2a8 8 0 0 1 16 0v2M5 13h3v7H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Zm14 0h-3v7h3a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2Z"/>',
 expand:'<path d="M14 4h6v6M4 14v6h6M4 20 20 4"/>'
}
const svg=name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icon[name]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',svg(e.dataset.icon)))
const data=$('data').mill||JSON.parse($('data').textContent);$('data').remove()
if(data.sheet)$('sheet').href=URL.createObjectURL(new Blob([data.sheet],{type:'text/html;charset=utf-8'}))
const {walk,move}=nav(data.blocks,data.trees)
const photoNames=['Krov a podlaha půdy','Otvor ve střeše','Válcová stolice','Násypky a pohony','Dřevěné příčky v patře','Chodba s modrou plachtou','Modrý pokoj','Bílý pokoj','Průchod do modrého pokoje','Sklad dřeva','Mlýn mezi stromy','Štít s odhalenými cihlami','Nároží a spodní vstup','Spodní síň','Cihlový oblouk','Trámový strop mlýnice','Pohled do mlýnice','Průčelí mlýna','Zařízení mlýnice',
 'Střechy hospodářského dvora','Stodola mezi stromy','Letopočet 1926 v krytině','Pohled přes stromy ke mlýnu','Stodola ze dvora','Vrata a otvor do seníku','Cihlový pilíř a prkenná vrata','Hospodářský dvůr směrem ke stodole','Klenutý vstup pod mlýnicí','Příjezd mezi poli','Štít, seno a uložené dřevo',
 'Závršský rybník z výšky','Hráz a břeh u mlýna','Jarní koruny stromů','Od hráze k přítoku','Lávka u hráze','Vítr na hladině','Louka u přítoku','Březový háj','Cesta mezi poli','Od mlýna přes rybník','Pod střechou přístavku','Střechy mlýna a dvora']
let selected=0,photo=1,yaw=0,pitch=0,cam,rig,scene,renderer,session,shadowSun,last=0,ready=false,needsRender=true
let pos={x:0,y:0,z:0},keys=new Set(),padX=0,padY=0
const canvas=$('scene'),ctx=$('map').getContext('2d')
const num=n=>String(n).padStart(2,'0'),clamp=(n,x,y)=>Math.max(x,Math.min(y,n))
const sound=acoustics(data.sounds,$('sound'),$('volume'),svg)
const sceneParts={}
let nature,lighting,hour=0,airTime=0
let flight,home=null,airView=0,liftKey=0
const interior=[]
const narration=waterGuide({$,svg,track:data.flightVoice,duck:v=>sound.duck(v),close:stopCircuit})
data.flightVoice=null
function stopCircuit(){
 if(!narration.active)return
 narration.stop()
 $('place').innerHTML='Volný let'+svg('down')
}
$('orbit').onclick=()=>{
 if(!home||session)return
 if(narration.active){stopCircuit();return}
 fly(0);narration.start()
 $('place').innerHTML='Vyhlídkový let'+svg('down')
}
$('waterWheel').onclick=()=>{
 goto(21)
 if(!running)toggleMotor()
}
function atmosphere(){
 if(!scene)return
 const near=home?.29:.045
 if(cam&&cam.near!==near){cam.near=near;cam.updateProjectionMatrix()}
 scene.fog.density=home?[.00145,.00128,.00222][hour]:[.0088,.007,.013][hour]
}
function groundMode(){
 if(!home)return
 stopCircuit()
 for(const o of interior)o.visible=true
 const prev=home;home=null;flight.stop()
 document.body.classList.remove('flying')
 const button=$('flight')
 button.setAttribute('aria-pressed','false')
 button.querySelector('span').textContent='Vzlétnout'
 button.setAttribute('aria-label','Volný let');button.title='Volný let (R)'
 keys.clear();liftKey=padX=padY=0
 ;({pos,yaw,pitch}=prev)
 label(prev.selected);xrRecenter=needsRender=true
 atmosphere()
}
function fly(n){
 if(!ready)return
 if(lesson.active)lesson.end()
 endTour()
 stopCircuit()
 if(!home)home={pos:{...pos},yaw,pitch,selected}
 for(const o of interior)o.visible=false
 study(false)
 airView=(n+aerial.length)%aerial.length
 ;({pos,yaw,pitch}=flight.place(airView))
 document.body.classList.add('flying')
 const button=$('flight')
 button.setAttribute('aria-pressed','true');button.querySelector('span').textContent='Zpět na zem'
 button.title='Zpět na zem (R)';button.setAttribute('aria-label','Zpět na zem')
 $('place').innerHTML='Volný let'+svg('down');$('where').textContent=aerial[airView][0]
 $('ordinal').innerHTML=num(airView+1)+' <span> / '+num(aerial.length)+'</span>'
 keys.clear();liftKey=padX=padY=0
 atmosphere();xrRecenter=needsRender=true
 if(session)xrTitles.enter()
}
const toggleFlight=()=>home?groundMode():fly(0)
$('flight').onclick=toggleFlight
aerial.forEach(([name],i)=>{
 const b=document.createElement('button')
 b.textContent=name;b.onclick=()=>{$('routes').close();fly(i)}
 $('flightMenu').appendChild(b)
})
for(const [id,direction] of [['climb',1],['sink',-1]]){
 const b=$(id)
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);liftKey=direction}
 b.onlostpointercapture=()=>{if(liftKey===direction)liftKey=0}
}
function cruise(dt,angle,side,forward,rise,fast){
 if(side||forward||rise||session)stopCircuit()
 if(narration.active){
  ;({pos,yaw,pitch}=circuit(narration.update(dt)))
  pos.y=Math.max(pos.y,flight.floor(pos.x,pos.z))
 }else flight.step(pos,dt,angle,side,forward,rise,fast,!!session)
 const text=Math.round(pos.y+1.62-lake)+' m'
 if($('altitude').textContent!==text)$('altitude').textContent=text
 needsRender=true
}
function setHour(i){
 hour=(i+3)%3;lighting?.set(hour);atmosphere()
 const b=$('daylight')
 b.innerHTML=svg(['dawn','sun','moon'][hour])+'<span>'+hours[hour]+'</span>'
 b.title=hours[hour]+' · Přepnout na '+hours[(hour+1)%3].toLowerCase()+' (T)'
 b.setAttribute('aria-label',b.title)
 needsRender=true
}
$('daylight').onclick=()=>setHour(hour+1)
let running=true,speed=1,flow=1,clock=0,hydro,mixer,grainFlow
let slow=0,stage=-1,auto=false,passed=0,trackBag=false
let lessonFov=58,saved=null,lessonPhase
const lesson=guide({$,svg,track:data.voice,vr:()=>!!session,duck:v=>sound.duck(v),
 start(){
  groundMode()
  if(document.pointerLockElement)document.exitPointerLock()
  endTour();keys.clear();document.body.classList.remove('clean')
  saved={running,slow,hour};if(!running)toggleMotor()
  rate(0);speed=flow=1
 },
 leave(){
  if(!saved)return
  grainFlow?.setCut(-1)
  if(saved.running!==running)toggleMotor()
  rate(saved.slow);setHour(saved.hour);saved=null;needsRender=true
 },
 visit(v,fresh,i,elapsed){
  if(fresh){
   const [x,y,z,angle,tilt]=v.pose
   pos={x,y,z};yaw=angle;pitch=tilt;label(v.id-1);xrRecenter=true
   grainFlow.setCut(v.cut)
   const light=i<6?0:i<15?1:2
   if(hour!==light)setHour(light)
   lessonPhase=({4:1.75,6:3.37,11:9.78,12:6.43})[i]
   if(lessonPhase!==undefined){clock=(lessonPhase+elapsed)%period;advance(0)}
   rate(v.code===103?1:0)
  }
  if(!session){
   ;[pos.x,pos.y,pos.z,yaw,pitch]=v.pose
   lessonFov=cam.aspect<1?Math.min(103,v.fov*(v.code===215?1.57:1.51)):v.code===215?44:v.fov
   pitch-=cam.aspect<1?.071:v.code===10?.16:v.code===215?.073:.094
  }
  needsRender=true
 }
})
data.voice=null
function playTour(want){
 auto=want;passed=0;trackBag=want&&(stage===11||stage===13)
 $('continueStory').setAttribute('aria-pressed',String(want))
 $('continueStory').innerHTML=svg(want?'pause':'play')+(want?'Pozastavit':'Přehrát')
 $('continueStory').title=want?'Pozastavit přepínání pohledů':'Přehrát celou cestu obilí'
}
function endTour(){
 if(stage<0)return
 stage=-1;playTour(false);grainFlow?.setCut(-1)
 $('story').hidden=true;$('milling').setAttribute('aria-pressed','false')
 document.body.classList.remove('follow');needsRender=true
}
function visitStage(n,play=false){
 if(!ready)return
 let idx=(n+grainTour.length)%grainTour.length
 const {title,desc,id,pose}=grainTour[idx]
 goto(id-1)
 ;[pos.x,pos.y,pos.z,yaw,pitch]=pose
 stage=idx;grainFlow.setCut(stage);playTour(play)
 document.body.classList.add('follow');$('story').hidden=false
 $('milling').setAttribute('aria-pressed','true')
 $('grainTitle').textContent=title;$('grainText').textContent=desc
 $('grainIndex').textContent=num(idx+1)+' / '+grainTour.length
 $('stepNext').querySelector('span').textContent=idx===grainTour.length-1?'Na začátek':'Další krok'
 for(let [i,el] of [...$('grainSteps').children].entries()){
  el.classList.toggle('passed',i<idx)
  el.setAttribute('aria-current',i===idx?'step':'false')
 }
}
for(let [i,{title}] of grainTour.entries()){
 const b=document.createElement('button');b.title=num(i+1)+' · '+title;b.setAttribute('aria-label',b.title)
 b.onclick=()=>visitStage(i);$('grainSteps').append(b)
}
const toggleTour=()=>stage===-1?visitStage(0):endTour()
const skip=d=>home?fly(airView+d):stage<0?goto(selected+d):visitStage(stage+d)
$('milling').onclick=toggleTour
function followBags(){if(!running)toggleMotor();visitStage(10,true)}
$('staff').onclick=()=>{$('info').close();followBags()}
$('endStory').onclick=endTour
$('stepBack').onclick=()=>skip(-1);$('stepNext').onclick=()=>skip(1)
$('continueStory').onclick=()=>{
 if(!auto&&!running)toggleMotor()
 if(!auto&&stage===grainTour.length-1)visitStage(0,true)
 else playTour(!auto)
}
const factors=[1,.25,.125]
function rate(i){
 slow=i
 Array.from($('rates').children).forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)))
 $('factor').textContent=['','¼','⅛'][i]
}
Array.from($('rates').children).forEach((el,i)=>el.onclick=()=>rate(i))
$('gears').onclick=()=>show('mechanism')
for(let [i,{title,desc,shaft,id,pose}] of stations.entries()){
 if(i===0||i===10){
  const h=document.createElement('h3')
  h.textContent=i===0?'Mlýn':'Pila'
  $('chain').append(h)
 }
 const b=document.createElement('button')
 const rpm=(Math.abs(data.rev[shaft])*60/period).toLocaleString('cs-CZ',{maximumFractionDigits:1})
 b.innerHTML='<small>'+num(i+1)+'</small><strong>'+title+' ↗</strong><small>'+rpm+' ot/min</small><span>'+desc+'</span>'
 b.onclick=()=>{
  goto(id-1)
  ;[pos.x,pos.y,pos.z,yaw,pitch]=pose
  $('mechanism').close()
 }
 $('chain').append(b)
}
function motorLabel(){
 const txt=running?'Zastavit mlýn':'Spustit mlýn'
 $('motor').innerHTML=svg(running?'pause':'play')+'<span>'+txt+'</span>'
 $('motor').title=txt+' (P)';$('motor').setAttribute('aria-label',txt);$('motor').setAttribute('aria-pressed',String(running))
}
function toggleMotor(){running=!running;motorLabel();needsRender=true}
$('motor').onclick=toggleMotor
$('toWheel').onclick=()=>goto(21)
motorLabel()
function advance(dt){
 const approach=(x,goal,t)=>Math.abs(x-goal)<t?goal:x+Math.sign(goal-x)*t
 flow=approach(flow,running?1:0,dt*1.35)
 speed=approach(speed,flow,dt*(running?.51:.466))
 dt*=factors[slow]
 clock=lesson.active&&lesson.playing&&lessonPhase!==undefined&&running&&!slow?(lessonPhase+lesson.elapsed)%period:(clock+speed*dt)%period
 mixer.setTime(clock)
 hydro.step(dt,speed,flow,clock,pos)
 airTime+=dt;lighting?.step(dt||lesson.active?airTime:clock,clock)
 grainFlow?.update(clock,speed,pos)
}
function label(i){
 $('toWheel').hidden=i===21
 selected=i;study(i===14);
 $('where').textContent=views[i][0];$('place').innerHTML=views[i][1]+svg('down');$('ordinal').innerHTML=num(i+1)+' <span> / '+views.length+'</span>'
 document.querySelectorAll('.route').forEach((e,j)=>e.classList.toggle('active',i===j))
}
// Group names are the original glTF names, before Three.js sanitizes them.
const paintedDetails=[]
let bare=false
function study(archive){
 if(archive===bare)return
 bare=archive
 for(const part of paintedDetails)part.visible=!archive
 if(renderer)renderer.shadowMap.needsUpdate=true
 needsRender=true
}
function goto(i){
 groundMode()
 if(lesson.active)lesson.end()
 endTour()
 i=(i+views.length)%views.length
 const [,,x,y,z,angle,tilt]=views[i];pos={x,y,z};yaw=angle;pitch=tilt;label(i);xrRecenter=true;needsRender=true
}
function map(){
 const w=500,h=244,out=!!home||selected>=8&&selected<17||selected>=22,l=level(pos.y),s=home?Math.min(.91,220/(20+Math.abs(.565*(pos.x-106)+.825*(pos.z-135))),100/(15+Math.abs(.825*(pos.x-106)-.565*(pos.z-135)))):out?Math.min(4.33,176/Math.max(1,Math.abs(pos.z)),283/Math.max(1,Math.abs(pos.x))):14
 ctx.clearRect(0,0,w,h);ctx.save()
 if(home){ctx.translate(w*.5,h*.5);ctx.scale(s,s);ctx.rotate(-.97);ctx.translate(-106,-135)}
 else{ctx.translate(w/2-(out?pos.x*.46*s:0),h/2-(out?pos.z*.49*s:-22));ctx.scale(s,s)}
 function draw(points,stroke,fill,width=1.6){
  ctx.beginPath();for(let [x,z] of points)ctx.lineTo(x,z)
  ctx.strokeStyle=stroke;ctx.lineWidth=width/s;if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}ctx.stroke()
 }
 if(out){
  draw(sawPlan,'#ffd9a9','#db9569bb');draw(shed,'#deb192','#ab875a');draw(channel,'#94d6dc',null,3);
  draw(site.pond,'#8fd4da','#418692aa')
  draw(site.stream,'#8fd4da',null,2.8)
  draw(site.road,'#c7bd98a1','#b3945a42')
  draw(site.lot,'#f1cb74a6','#f5e7cc19')
  for(let p of site.others)draw(p,'#ffecdbed','#e6caa86e')
 }
 draw(site.main,'#ffecd5e3',out?'#d69856e8':'#ffefce10',2.2)
 if(!out){
 ctx.fillStyle='#e7d5b9ab'
 for(let [x,z,a,b,low,hi] of data.blocks){
  if(vertical(low)>l+1.6||vertical(hi)<l+.05||Math.abs(x)>12.2||Math.abs(z)>4.8)continue
  let u=metric(x-a/2,z-b/2),v=metric(x+a/2,z+b/2)
  if(a<.7||b<.7)ctx.fillRect(u[0],u[1],v[0]-u[0],v[1]-u[1])
  else{ctx.strokeStyle='#d2c19c70';ctx.lineWidth=1.6/s;ctx.strokeRect(u[0],u[1],v[0]-u[0],v[1]-u[1])}
 }
 for(let st of stairs)if(st.low===l||st.high===l){
  for(let i=0;i<13;i++)ctx.fillRect(st.a+i*.38,metric(0,st.z-st.w/2)[1],.08,st.w)
 }}
 ctx.translate(pos.x,pos.z);ctx.rotate(yaw);ctx.scale(1/s,1/s)
 let grad=ctx.createRadialGradient(0,0,0,0,0,59);grad.addColorStop(0,'#ffd28dce');grad.addColorStop(1,'#ffd28d00');ctx.fillStyle=grad
 ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,59,-2.36,-.78);ctx.fill()
 ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fillStyle='#ffca76';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2.5;ctx.stroke();ctx.restore()
}
$('sitemap').onclick=()=>{$('sitepic').src=data.plan;show('siteplan')}
const opened=()=>document.querySelector('dialog[open]')
function show(id){
 if(document.pointerLockElement)document.exitPointerLock();keys.clear();padX=padY=liftKey=0;flight?.stop()
 $(id).showModal();narration.suspend()
}
views.forEach(([place,l],i)=>{
 const b=document.createElement('button');b.className='route';b.innerHTML='<span>'+num(i+1)+'</span>'+place+'<small>'+l+'</small>';b.onclick=()=>{goto(i);$('routes').close()};$('routes').appendChild(b)
})
$('prev').onclick=()=>skip(-1);$('next').onclick=()=>skip(1)
$('help').onclick=()=>show('info');$('plan').onclick=$('place').onclick=()=>show('routes')
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
if(!document.fullscreenEnabled)$('full').style.display='none'
document.querySelectorAll('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.addEventListener('click',e=>{
 if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}})
})
function chooseArt(paint){
 $('painting').src=paint?data.painting:data.photos[17]
 $('painting').alt=paint?'Nedatovaný obraz mlýna od rybníka':'Fotografie průčelí mezi stromy'
 $('paintingTab').setAttribute('aria-pressed',paint);$('photoTab').setAttribute('aria-pressed',!paint)
 $('detail').textContent=paint?artText:'Dodaná fotografie č. 18. Zůstala řada tří horních oken mlýnice, tmavá plocha střechy uprostřed a otvor pod přízemními okny.'
}
const artText=$('detail').textContent
$('compare').onclick=()=>{chooseArt(true);show('history');$('history').scrollTop=0}
$('paintingTab').onclick=()=>chooseArt(true)
$('photoTab').onclick=()=>chooseArt(false)
const visit=i=>{goto(i);$('history').close()}
$('back3d').onclick=()=>visit(8)
for(const [title,id,p] of [['Průčelí od meze',215447,14],['Válcová stolice',215451,1],['Reforma',215450,17],['Pilnice',215449,15],['Podkolí pily',215448,16]]){
 let row=document.createElement('div')
 row.innerHTML='<button>'+num(p+1)+' · '+title+'</button><a target="_blank" rel="noopener" aria-label="Archivní fotografie – '+title+'" href="https://www.vodnimlyny.cz/upload/media/5875/'+id+'.jpg?v=2026-09-15-23-0'+(id===215449?4:3)+'">Snímek ↗</a>'
 row.firstChild.onclick=()=>visit(p)
 $('evidence').appendChild(row)
}

// Camera positions are estimates fitted to the ridge, eaves, doors and sill.
// Render on demand so the overlay always shows the actual geometry of this release.
const matches={
 22:[2.63,24.92,22.45,-.127,-.691,-.04,36.87,552/311],
 24:[2.88,4.09,12.61,-.164,.209,-.064,79.7,4/3]
}
// Ground scenes use their station number (zero based). Air links include
// a separate starting view, preserving the position for the return to ground.
const pictureInfo={
 31:[13,'Všimněte si zúžení u přítoku a široké vodní plochy před hrází.',4],
 32:[13,'Stromořadí vyznačuje hráz. Mlýn leží pod ní, skrytý mezi korunami.',2],
 33:[10,'Z jarního porostu vystupují tmavší skupiny jehličnanů.',1],
 34:[13,'Zkuste nad vodou klesnout níž. Mezi břehy zůstává volný průlet.',3],
 35:[13,'U hráze vybíhá nad vodu krátká lávka. Její přesné rozměry a polohu jsme odhadli.',2],
 36:[13,'Vítr čeří hladinu a rozbíjí odraz protějších stromů.',3],
 37:[13,'U přítoku se souvislý porost rozestupuje a otevírá se louka.',5],
 38:[13,'Břízy na okraji luk mají světlé kmeny a řídké jarní koruny.',5],
 39:[14,'Polní cesta prochází krajinou mezi stromořadími. Vzdálená trasa je přibližná.',6],
 40:[13,'Mlýn je pod korunami před hrází. U vzdálenějšího břehu do rybníka přitéká voda.',0],
 41:[11,'Dřevěné trámy, latě pod krytinou a žlutá skříň. Umístění uvnitř hospodářského křídla je odhadnuté.'],
 42:[11,'Střechy kolem dvora pomáhají určit vzájemnou polohu budov.',1],
 20:[11,'Průběh střech ve dvoře je přibližný. Část napojení zakrývají stromy.'],
 21:[12,'Podlouhlá budova za dvorem leží na stavební parcele 192. Její obrys měří přibližně 15,5 × 8,9 metru.'],
 22:[12,'Posuňte předěl přes střechu. Červené šablony čteme jako 1926. Střed vzoru vlevo zakrývají větve. Rok stavby stodoly z tohoto nápisu určit nelze.'],
 23:[14,'Pohled přes porost ukazuje, které části budovy dodnes vystupují z terénu.'],
 24:[22,'Všimněte si vrat a zvýšeného otvoru vpravo. Polohu kamenů a podobu otevřených vrat jsme odhadli.'],
 25:[22,'Uprostřed se vjíždělo do stodoly. Kamenná podezdívka nese dřevěný plášť.'],
 26:[11,'Detail styku cihel, kamenného soklu a prken ve dvoře.'],
 27:[11,'Vzadu za hospodářskými budovami je vidět průjezd stodolou.'],
 28:[23,'Nad kamennými ostěními se klene mělký cihlový oblouk. Sledujte, kam přenáší tíhu zdiva nad otvorem.'],
 29:[14,'Příjezd k areálu mezi poli pokračuje za hranici modelu.'],
 30:[22,'Štěrbinami mezi prkny proniká světlo. Podobu vazeb a uložení sena napovídá snímek, rozložení nářadí je domyšlené.']
}
function matchPhoto(active){
 const frame=$('frame'),divider=$('divide')
 frame.classList.toggle('split',active)
 $('match').setAttribute('aria-pressed',String(active))
 $('match').textContent=active?'Jen fotografie':'Porovnat s modelem'
 if(!active)return
 const [u,h,v,a,b,r,f,aspect]=matches[photo], [x,z]=fromBarn(u,v)
 frame.style.setProperty('--ratio',aspect)
 divider.value=50;frame.style.setProperty('--edge','50%')
 const camera=new T.PerspectiveCamera(f,aspect,.075,1190)
 camera.position.set(x,h,z)
 camera.rotation.set(b,barn.angle-a,r,'YXZ')
 const sheet=$('reconstruction'),w=sheet.width=1248,hp=sheet.height=Math.round(w/aspect)
 const target=new T.WebGLRenderTarget(w,hp,{colorSpace:T.SRGBColorSpace})
 const prior=renderer.getRenderTarget()
 const pixels=new Uint8ClampedArray(w*hp*4)
 try{
  if(hour!==1)lighting.set(1)
  renderer.setRenderTarget(target);renderer.render(scene,camera)
  renderer.readRenderTargetPixels(target,0,0,w,hp,new Uint8Array(pixels.buffer))
  sheet.getContext('2d').putImageData(new ImageData(pixels,w,hp),0,0)
 }finally{
  renderer.setRenderTarget(prior);target.dispose()
  if(hour!==1)lighting.set(hour)
  atmosphere()
  needsRender=true
 }
}
$('divide').oninput=e=>$('frame').style.setProperty('--edge',e.target.value+'%')
$('match').onclick=()=>matchPhoto(!$('frame').classList.contains('split'))
$('visitPhoto').onclick=()=>{
 const [station,,air]=pictureInfo[photo]
 $('gallery').close()
 if(air===undefined)goto(station);else fly(air)
}
$('roofThumb').src=data.photos[21]
$('barnCompare').onclick=()=>{$('routes').close();openPhotos(22,true)}
function ref(i,compare=false){
 photo=(i-1+data.photos.length)%data.photos.length+1;$('refphoto').src=data.photos[photo-1];$('refphoto').alt=photoNames[photo-1];
 $('caption').innerHTML='<small>'+num(photo)+' / '+data.photos.length+'</small>'+photoNames[photo-1]
 const detail=pictureInfo[photo]
 $('photoNote').hidden=$('visitPhoto').hidden=!detail
 $('match').hidden=!matches[photo]
 if(detail){
  $('photoNote').textContent=detail[1]
  $('visitPhoto').textContent=detail[2]===undefined?views[detail[0]][0]+' ve 3D →':'Letět · '+aerial[detail[2]][0]+' →'
 }
 matchPhoto(compare&&!!matches[photo])
 Array.from($('thumbs').children).forEach((b,j)=>b.classList.toggle('active',j===photo-1))
 $('thumbs').children[photo-1].scrollIntoView({block:'nearest',inline:'center'})
}
function openPhotos(number,compare=false){
 if(!$('thumbs').children.length)data.photos.forEach((url,i)=>{
  let b=document.createElement('button');b.innerHTML='<img src="'+url+'" alt="'+photoNames[i]+'">';b.onclick=()=>ref(i+1);$('thumbs').appendChild(b)
 })
 show('gallery');ref(number,compare)
}
$('photos').onclick=()=>openPhotos(home?aerial[airView][7]:views[selected][7][0])
$('back').onclick=()=>ref(photo-1);$('forth').onclick=()=>ref(photo+1)
let drag=null,stick=null
function look(dx,dy,scale){if(dx||dy)stopCircuit();trackBag=false;lesson.release();yaw+=dx*scale;pitch=clamp(pitch-dy*scale,-1.47,1.47);needsRender=true}
canvas.onpointerdown=e=>{
 if(document.pointerLockElement||drag||session)return;
 drag=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(drag&&e.pointerId===drag[0]&&!document.pointerLockElement){
  look(e.clientX-drag[1],e.clientY-drag[2],e.pointerType==='touch'?.006:.0044);drag=[e.pointerId,e.clientX,e.clientY]
 }
}
canvas.ondblclick=()=>{if(!matchMedia('(pointer:coarse)').matches)canvas.requestPointerLock?.()?.catch(()=>{})}
canvas.onlostpointercapture=()=>drag=null
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas)look(e.movementX,e.movementY,.0024)})
function pad(e){
 if(stick!==e.pointerId)return;let r=$('pad').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.max(26,Math.hypot(x,y))
 padX=x/l;padY=-y/l;$('pad').firstElementChild.style.transform='translate('+padX*26+'px,'+(-padY*26)+'px)'
}
$('pad').onpointerdown=e=>{stick=e.pointerId;$('pad').setPointerCapture(e.pointerId);pad(e)}
$('pad').onpointermove=pad
$('pad').onlostpointercapture=()=>{stick=null;padX=padY=0;$('pad').firstElementChild.style.transform=''}
window.addEventListener('blur',()=>{keys.clear();drag=null;padX=padY=liftKey=0;flight?.stop()})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||session)return
 if(opened()){
  if($('gallery').open&&e.target!==$('divide')&&e.key.startsWith('Arrow'))ref(photo+(e.key==='ArrowLeft'?-1:1))
  return
 }
 if(narration.active){
  if(e.target.matches('select,input')&&e.key.startsWith('Arrow'))return
  if(e.code==='Space'&&e.target.matches('select,#waterWheel,#waterMute'))return
  if(e.code==='Space'||e.code==='KeyM'){
   e.preventDefault()
   if(!e.repeat)(e.code==='Space'?narration.toggle:narration.mute)()
   return
  }
 }
 if(lesson.active){
  if(e.target.matches('select,input')&&e.code!=='Escape')return
  const actions={Escape:lesson.end,KeyV:lesson.end,Space:lesson.toggle,ArrowRight:()=>lesson.next(),ArrowLeft:()=>lesson.next(-1),KeyM:()=>sound.toggle(),KeyT:()=>setHour(hour+1)}
  if(actions[e.code]){e.preventDefault();if(!e.repeat)actions[e.code]();return}
  if(e.code==='Enter'||e.code==='Tab')return
  if(e.code==='KeyH')return
  lesson.end()
 }
 if(!e.repeat&&e.code==='KeyR'){toggleFlight();return}
 if(home&&e.code==='Escape'){groundMode();document.body.classList.remove('clean');return}
 if(!e.repeat&&e.code==='KeyV'&&ready){lesson.go(0);return}
 if(stage>=0&&['ArrowRight','ArrowLeft'].includes(e.code)){
  e.preventDefault();if(!e.repeat)skip(e.code==='ArrowRight'?1:-1);return
 }
 if(!e.repeat&&e.code==='KeyT')setHour(hour+1)
 if(!e.repeat&&e.code==='KeyL')followBags()
 if(!e.repeat&&e.code==='KeyF')toggleTour()
 if(!e.repeat&&e.code==='Escape')endTour()
 if(!e.repeat&&e.code==='KeyG')show('mechanism')
 if(!e.repeat&&e.code==='KeyZ')rate((slow+1)%3)
 if(!e.repeat&&e.code==='KeyM')sound.toggle()
 if(!e.repeat&&e.code==='KeyP')toggleMotor()
 if(!e.repeat&&e.code==='KeyK')goto(21)
 if(!e.repeat&&e.code==='KeyB'&&ready)openPhotos(22,true)
 if(e.code==='KeyH'&&!e.repeat)document.body.classList.toggle('clean')
 if(e.code==='Escape')document.body.classList.remove('clean')
 if(/^Digit\d$/.test(e.code))goto((+e.key+9)%10)
 if(e.key.startsWith('Arrow'))e.preventDefault()
 keys.add(e.code)
})
document.addEventListener('keyup',e=>keys.delete(e.code))
const paces=[[1.72,3.5,1.35],[2.35,4.7,1.82],[3.1,5.6,2.38]]
const paceKey='zavrssky-historie-tempo'
let pace=1
try{const saved=localStorage.getItem(paceKey);if(/^[012]$/.test(saved))pace=Number(saved)}catch{}
const paceButtons=[...document.querySelectorAll('#pace button')]
function selectPace(n){
 pace=n
 paceButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)))
 const fmt=v=>String(v).replace('.',',')
 $('speed').textContent=fmt(paces[n][0])+' m/s na obrazovce · '+fmt(paces[n][2])+' m/s ve VR'
}
paceButtons.forEach((b,i)=>b.onclick=()=>{
 selectPace(i)
 try{localStorage.setItem(paceKey,String(i))}catch{}
})
selectPace(pace)
function stride(side,fwd,angle,speed){
 if(!side&&!fwd)return
 if(lesson.active)lesson.end()
 if(stage>=0)endTour()
 let len=Math.max(1,Math.hypot(side,fwd)),c=Math.cos(angle),s=Math.sin(angle)
 move(pos,speed*(c*side+s*fwd)/len,speed*(s*side-c*fwd)/len)
 let i=identify(pos.x,pos.y,pos.z);if(i!==selected)label(i)
 needsRender=true;$('helpbar').style.opacity='0'
}
function resize(){
 if(session||!renderer)return
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
 renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight
 cam.fov=cam.aspect<1?79:68;cam.updateProjectionMatrix();needsRender=true
}
const windowFx=new T.Group()
const source=new T.Vector3(.36,.68,1).normalize()
async function setup(){
 scene=new T.Scene();scene.background=new T.Color(0xe4e2d9);scene.fog=new T.FogExp2(0xd3ded8,.008)
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.localClippingEnabled=true
 renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor')
 renderer.xr.setFramebufferScaleFactor(.9)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 rig=new T.Group();scene.add(rig);cam=new T.PerspectiveCamera(68,1,.045,1190);rig.add(cam);resize();window.addEventListener('resize',resize)
 const bytes=data.model instanceof Uint8Array?data.model:Uint8Array.from(atob(data.model),v=>v.charCodeAt(0));data.model=null
 const raw=gunzipSync(bytes)
 const gltf=await new GLTFLoader().parseAsync(raw.buffer,'')
 const root=gltf.scene
 flight=flyer(clearance(root))
 mixer=new T.AnimationMixer(root)
 mixer.clipAction(gltf.animations[0]).play()
 hydro=hydraulicScene(scene,data.belts)
 sceneParts.root=root;sceneParts.mixer=mixer;sceneParts.hydro=hydro
 root.traverse(o=>{
  // The cutaway and indoor machinery are occluded by the roof during flight.
  if(/^(Trámové stropy|Místnosti|Světnice a kuchyň|Podkroví|Transmise|Váha a obilí|Reforma|Kapsový výtah|Stolice I|Mlynářova kancelář|Zařízení a sklad|Truhlářská dílna|Hlavní soukolí)/.test(o.userData.name||o.name))interior.push(o)
  if(o.userData.name==='Vantroky · hradítko')hydro.setGate(o)
  if(o.userData.name==='Vantroky · ruční kolo')hydro.setHandwheel(o)
  if(/^(Strom z obrazu|Vantroky|Řemenice a kameny)/.test(o.userData.name||o.name))paintedDetails.push(o)
  if(!o.isMesh)return
  let m=o.material;m.map.name=m.name;if(m.name==='cloth')sceneParts.linen=m.map;m.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  o.material=new T.MeshLambertMaterial({map:m.map,alphaTest:m.alphaTest,vertexColors:true,side:T.DoubleSide,shadowSide:T.DoubleSide})
  patina(o.material,m.name)
  if(m.name==='gauze'){
   o.material.transparent=true;o.material.depthWrite=false;o.material.opacity=.32;o.castShadow=false
   o.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 grid=abs(fract(vMapUv*65.)-.5);
   float thread=smoothstep(.35,.47,max(grid.x,grid.y));
   diffuseColor.a*=.49+1.8*thread;`)}
   return
  }
  if(m.name==='strap')hydro.strap(o.material)
  if(m.name==='sluice'||m.name==='tail'){o.material=hydro.surface;o.castShadow=false;return}
  if(m.name==='lamp')o.material.emissive.copy(m.emissive)
  if(m.name==='pane'){o.material=new T.MeshPhongMaterial({map:m.map,transparent:true,opacity:.285,side:T.DoubleSide,depthWrite:false,emissive:0x39464d,shininess:27,specular:0x758993});o.castShadow=false;return}
      o.receiveShadow=true;o.castShadow=m.name!=='woods'
 })
 scene.add(root)
 grainFlow=grist(scene,root,sceneParts.linen);sceneParts.grist=grainFlow
 const skyLight=new T.HemisphereLight(0xe5edff,0xffe4c4,3.28);scene.add(skyLight)
 shadowSun=new T.DirectionalLight(0xffe9cf,3.47);shadowSun.position.copy(source).multiplyScalar(44);shadowSun.castShadow=true
 const shadow=shadowSun.shadow
 Object.assign(shadow.camera,{left:-25,right:28,bottom:-19,top:25,near:1,far:85});shadow.camera.updateProjectionMatrix()
 const size=Math.min(renderer.capabilities.maxTextureSize,matchMedia('(pointer:coarse)').matches?2048:4096)
 shadow.mapSize.set(size,size);shadow.bias=-.00015;shadow.normalBias=.021
 scene.add(shadowSun);renderer.shadowMap.needsUpdate=true
 // Soft spill around the bright outdoor openings, with depth testing against window frames.
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;
 const glowCtx=glowCanvas.getContext('2d'),g=glowCtx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'rgba(255,235,191,.58)');g.addColorStop(.35,'rgba(255,227,176,.25)');g.addColorStop(1,'rgba(255,214,177,0)')
 glowCtx.fillStyle=g;glowCtx.fillRect(0,0,128,128)
 const glint=new T.CanvasTexture(glowCanvas)
 const glowMat=new T.SpriteMaterial({map:glint,blending:T.AdditiveBlending,opacity:.43,depthWrite:false,transparent:true})
 scene.add(windowFx)
 // A faint halo around each luminous globe. Occluded by walls and furnishings.
 const haloMat=new T.SpriteMaterial({map:glint,blending:T.AdditiveBlending,opacity:.54,color:0xffae5b,depthWrite:false,transparent:true})
 for(const [x,y,z,watts] of data.lamps){
  const lamp=new T.Sprite(haloMat)
  lamp.position.set(x,y,z);lamp.scale.setScalar(watts>.9?.91:.661)
  windowFx.add(lamp)
 }
 for(let [x,y,z] of [[-1.5,1.61,-4.42],[-4.6,1.6,-4.42],[1.7,1.61,-4.42],[4.4,1.61,-4.42],[7.2,1.61,-4.42],[10,1.61,-4.42],[-9.2,1.61,-4.42],[9.67,-1.62,-4.36],[8.23,4.93,-4.4],[-4.3,5.02,-4.23],[6.4,4.99,4.41],[8.55,4.99,4.41],[10.68,4.99,4.41],[-4.46,8.35,-2.32]]){
   const halo=new T.Sprite(glowMat);{let [a,b]=metric(x,z);halo.position.set(a,vertical(y),b)};halo.scale.set(3.21,3.7,1);windowFx.add(halo)
 }
 lighting=illuminate(scene,root,skyLight,shadowSun,source,renderer,data.radiance,hydro,haloMat,glowMat);data.radiance=null;setHour(hour)
 const sky=new T.Mesh(new T.SphereGeometry(1130,40,18),new T.ShaderMaterial({
  uniforms:{sun:{value:source},...lighting.shared},side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir; uniform vec3 sun;uniform float morning,dusk,airTime;
  float hash2(vec2 v){return fract(sin(dot(mod(v,217.),vec2(23.37,58.41)))*15633.57);}
  float cloud(vec2 p){
   vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),u.x),mix(hash2(i+vec2(0.,1.)),hash2(i+vec2(1.)),u.x),u.y);
  }
  void main(){vec3 v=normalize(dir);float h=max(0.,v.y);float f=max(0.,dot(v,sun));
  vec3 c=mix(vec3(.94,.88,.79),vec3(.18,.48,.84),pow(h,.62))+vec3(.56,.44,.28)*pow(f,7.)+vec3(1.,.92,.76)*pow(f,185.);
  c=mix(c,mix(vec3(1.,.693,.439),vec3(.195,.491,.846),pow(h,.47))+vec3(1.,.59,.138)*pow(f,14.),morning);
  c=mix(c,mix(vec3(.728,.298,.183),vec3(.018,.049,.142),smoothstep(-.05,.26,h)),dusk);
  vec2 uv=2.2*v.xz/(h+.15)+vec2(.007,-.001)*airTime;
  float veil=.55*cloud(uv)+.26*cloud(uv*2.39)+.13*cloud(uv*5.36)+.06*cloud(uv*12.86);
  c=mix(c,mix(vec3(.99,.933,.837),vec3(.16,.145,.254),dusk),.69*smoothstep(.42,.71,veil)*smoothstep(.06,.27,h));
  c+=mix(vec3(1.,.66,.25),vec3(.84,.9,1.),dusk)*(1.-smoothstep(.008,.009,length(v-sun)));
  vec2 cell=v.xz*430./(h+.82);float star=hash2(floor(cell));
  c+=vec3(.74,.867,1.)*dusk*smoothstep(.087,.38,h)*step(.996,star)*(1.-smoothstep(.0,.26,length(fract(cell)-.5)));
  c=mix(c,mix(mix(vec3(.57,.674,.744),vec3(.861,.703,.537),morning),vec3(.068,.102,.193),dusk),1.-smoothstep(-.12,.071,v.y));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`
 }))
 sky.onBeforeRender=(renderer,scene,camera)=>{sky.position.setFromMatrixPosition(camera.matrixWorld);sky.updateMatrixWorld()};sky.frustumCulled=false;scene.add(sky)
 nature=seasons(scene,root,renderer,lighting.shared)
 setupXR()
 goto(21);ready=true
 const fromLink=()=>{
  if(session||opened())return
  if(location.hash==='#let')fly(0)
  if(location.hash==='#rybnik')fly(3)
 }
 fromLink();window.addEventListener('hashchange',fromLink)
 renderer.setAnimationLoop(frame)
}
function frame(t,xrFrame){
 const elapsed=last?(t-last)*.001:.016
 const dt=Math.max(.001,Math.min(.075,elapsed));last=t
 const motorDt=Math.max(.001,Math.min(.2,elapsed))
 if(auto&&!session&&!opened()&&running&&ready&&!document.hidden){
  passed+=motorDt
  // On the working stops wait for the hand-off instead of cutting mid-lift.
  const phase=clock%14
  const next=stage===0?passed>2.9&&phase>8.2&&phase<9.5:
   stage===10?passed>3.1&&phase>2.36&&phase<2.91:
   stage===11?phase>6.04&&phase<6.56:
   stage===12?phase>12.55&&phase<13.11:
   stage===13?phase>2.54&&phase<3.12:passed>6
  if(next)stage<grainTour.length-1?visitStage(stage+1,true):playTour(false)
 }
 if(lesson.active)lesson.update(motorDt)
 if(running||speed||flow){advance(motorDt);needsRender=true}
 if(xrFrame&&session){vrFrame(xrFrame,dt);return}
 if(session)return
 if(!opened()){
  const down=k=>keys.has(k)?1:0
  if(home)cruise(narration.active?motorDt:dt,yaw,padX+down('KeyD')-down('KeyA')+down('ArrowRight')-down('ArrowLeft'),padY+down('KeyW')-down('KeyS')+down('ArrowUp')-down('ArrowDown'),liftKey+down('KeyE')-down('KeyQ'),down('ShiftLeft')||down('ShiftRight'))
  else stride(padX+down('KeyD')-down('KeyA')+down('ArrowRight')-down('ArrowLeft'),padY+down('KeyW')-down('KeyS')+down('ArrowUp')-down('ArrowDown'),yaw,dt*paces[pace][down('ShiftLeft')||down('ShiftRight')?1:0])
 }
 // Follow each carrier on the automatic walk. A drag gives control back.
 if(trackBag&&stage===13){
  const progress=clamp(((clock+1.5)%14)/2.48,0,1)
  yaw=1.38+.99*(1-(1-progress)**2)
 }else if(trackBag&&grainFlow.load()&&clock%14<6.57){
  const [x,,z]=grainFlow.load()
  const target=Math.PI-Math.atan2(x-pos.x,z-pos.z)
  yaw+= (target-yaw)*(passed<.25?1:1-Math.exp(-dt*7))
 }
 sound.update(pos,yaw,pitch,1.62,speed,flow,clock)
 if(!needsRender)return
 grainFlow.update(clock,speed,pos)
 const wide=i=>clamp(1-Math.hypot(pos.x-views[i][2],pos.z-views[i][4])/10,0,1);const angle=home?(cam.aspect<1?86:66):lesson.active?lessonFov:stage>=0?(cam.aspect>=1?grainTour[stage].fov:Math.min(99,grainTour[stage].fov*(stage===10?1.83:stage===11?1.75:stage===12?1.86:stage===14?1.67:1.55))):cam.aspect<1?(selected===21?92:79):68-15*wide(12)-18*wide(8)-12*wide(14);if(cam.fov!==angle){cam.fov=angle;cam.updateProjectionMatrix()}
 rig.position.set(pos.x,pos.y,pos.z);rig.rotation.y=-yaw;cam.rotation.set(pitch,0,0);cam.position.set(0,1.62,0)
 windowFx.visible=!home&&Math.abs(pos.x)<12.1&&Math.abs(pos.z)<5.35
 nature?.(cam);renderer.render(scene,cam);map();needsRender=false
 $('loading').classList.add('done')
}
let xrRecenter=true,lastHead=null,turnLatch=false,nextLatch=false,prevLatch=false
let airHeld=false,xHeld=false,yHeld=false,hourHeld=false,talkHeld=false
const rays=[],pending=new Set()
let xrTitles
function setupXR(){
 xrTitles=xrGuide(rig)
 for(let i=0;i<2;i++){
  const ctrl=renderer.xr.getController(i);rig.add(ctrl)
  const circle=new T.Mesh(new T.RingGeometry(.158,.201,36),new T.MeshBasicMaterial({color:0xffdfa1,side:T.DoubleSide}));circle.rotation.x=-Math.PI*.5;scene.add(circle)
  const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-1)]),new T.LineBasicMaterial({color:0xffe6c1,transparent:true,opacity:.68}));ctrl.add(line)
  circle.visible=line.visible=false
  ctrl.addEventListener('selectstart',()=>pending.add(i))
  rays.push({ctrl,line,circle})
 }
}
function vrFrame(frame,dt){
 const ref=renderer.xr.getReferenceSpace(),pose=frame.getViewerPose(ref);if(!pose)return
 const m=pose.transform.matrix,headYaw=Math.atan2(-m[8],m[10])
 let airButton=false,rise=0,turbo=false,turn=0,forward=0,side=0,a=false,b=false,x=false,y=false,hourButton=false,talkButton=false,subButton=false
 const dead=x=>Math.abs(x||0)>.16?x:0
 for(let input of session.inputSources){
  const g=input.gamepad;if(!g)continue;
  const j=g.axes.length>=4?2:0
  if(input.handedness==='left'){airButton=!!g.buttons[1]?.pressed;turbo=!!g.buttons[0]?.pressed;hourButton=!!g.buttons[3]?.pressed;side=dead(g.axes[j]);forward=-dead(g.axes[j+1]);x=!!g.buttons[4]?.pressed;y=!!g.buttons[5]?.pressed}
  else {rise=-dead(g.axes[j+1]);subButton=!!g.buttons[3]?.pressed;talkButton=!!g.buttons[1]?.pressed;turn=dead(g.axes[j]);a=!!g.buttons[4]?.pressed;b=!!g.buttons[5]?.pressed}
 }
 if(airButton&&!airHeld)toggleFlight()
 airHeld=airButton
 if(hourButton&&!hourHeld)setHour(hour+1)
 hourHeld=hourButton
 if(x&&!xHeld)sound.toggle()
 if(y&&!yHeld)toggleMotor()
 xHeld=x;yHeld=y
 if(talkButton&&!talkHeld)lesson.toggle()
 talkHeld=talkButton
 if(lesson.active){
  if(a&&b&&(!prevLatch||!nextLatch))lesson.end()
  else if(a&&!nextLatch)lesson.next()
  else if(b&&!prevLatch)lesson.next(-1)
 }else if(a&&b&&(!prevLatch||!nextLatch))toggleTour()
 else if(a&&!nextLatch)skip(1);else if(b&&!prevLatch)skip(-1)
 nextLatch=a;prevLatch=b
 if(xrRecenter){yaw-=headYaw;xrRecenter=false;lastHead=null}
 if(lastHead&&!home){
  let dx=m[12]-lastHead[0],dz=m[14]-lastHead[1]
  if(Math.hypot(dx,dz)<.5)move(pos,dx*Math.cos(yaw)-dz*Math.sin(yaw),dx*Math.sin(yaw)+dz*Math.cos(yaw))
 }
 lastHead=[m[12],m[14]]
 if(Math.abs(turn)>.7&&!turnLatch){yaw+=Math.sign(turn)*Math.PI/6;turnLatch=true}
 if(Math.abs(turn)<.33)turnLatch=false
 if(home)cruise(dt,yaw+headYaw,side,forward,rise,turbo)
 else stride(side,forward,yaw+headYaw,dt*paces[pace][2])
 function align(){
  rig.rotation.y=-yaw;
  rig.position.set(pos.x-m[12]*Math.cos(yaw)+m[14]*Math.sin(yaw),pos.y,pos.z-m[12]*Math.sin(yaw)-m[14]*Math.cos(yaw));rig.updateMatrixWorld(true)
 }
 align()
 rays.forEach(({ctrl,line,circle},i)=>{
  line.visible=circle.visible=false
  if(home||!ctrl.visible)return
  let dir=new T.Vector3(0,0,-1).transformDirection(ctrl.matrixWorld),p=new T.Vector3().setFromMatrixPosition(ctrl.matrixWorld)
  if(dir.y>-.11)return
  let dest={...pos}
  if(!move(dest,p.x-pos.x,p.z-pos.z,false))return
  for(let t=0;t<6;t+=.055){
   if(p.y+t*dir.y<=dest.y+.045){
    if(t<.4)return
    circle.position.set(dest.x,dest.y+.052,dest.z);line.scale.z=t;line.visible=circle.visible=true
    if(pending.has(i)){lesson.end();endTour();pos=dest;label(identify(pos.x,pos.y,pos.z));align();line.visible=circle.visible=false}
    break
   }
   if(!move(dest,dir.x*.055,dir.z*.055,false))break
  }
 })
 sound.update(pos,yaw+headYaw,Math.asin(clamp(-m[9],-1,1)),m[13],speed,flow,clock)
 grainFlow.update(clock,speed,pos)
 xrTitles.update(m,lesson,subButton,home?aerial[airView][0]:null)
 pending.clear();windowFx.visible=!home&&Math.abs(pos.x)<12.1&&Math.abs(pos.z)<5.35;nature?.(cam);renderer.render(scene,cam)
}
function endVR(){
 xrTitles.hide()
 session=null;if(lesson.active)lesson.end();lastHead=null;xrRecenter=true;keys.clear();pending.clear()
 for(let {line,circle} of rays)line.visible=circle.visible=false
 airHeld=false;groundMode()
 cam.scale.set(1,1,1);cam.near=.045;cam.far=1190;resize();shadowSun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true
 label(identify(pos.x,pos.y,pos.z));needsRender=true
}
$('vr').onclick=async()=>{
 if(!ready||session)return
 function explain(t){$('reason').textContent=t;show('vrinfo')}
 if(!navigator.xr)return explain('Tento prohlížeč právě nenabízí WebXR. Prohlídka na obrazovce je dostupná i bez headsetu.')
 let s
 try{
  const requested=navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']})
  sound.enter()
  s=await requested
  stopCircuit();playTour(false);session=s;
  if(lesson.active)lesson.go(lesson.index)
  s.addEventListener('end',()=>queueMicrotask(endVR),{once:true});keys.clear()
  cam.position.set(0,0,0);cam.rotation.set(0,0,0)
  await renderer.xr.setSession(s)
  xrTitles.enter()
 }catch(e){
  if(s)await s.end().catch(()=>{})
  session=null;needsRender=true
  explain(e.name==='NotAllowedError'?'Prohlížeč nepovolil vstup do VR. Zkontrolujte oprávnění k prostorovému sledování.':'Nepodařilo se zahájit relaci WebXR. Zkontrolujte připojení headsetu a podporu VR v prohlížeči.')
 }
}
setup().catch(e=>{console.error(e);$('loading').querySelector('p').textContent='Model se nepodařilo načíst. Otevřete soubor v prohlížeči s podporou WebGL 2.'})
