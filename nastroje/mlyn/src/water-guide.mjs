import {duration} from './flight.mjs'
import {waterSection} from './water-section.mjs'

// Absolute positions in the embedded Czech recording, also used for seeking.
export const chapters=[
  {title:'Po stopách kapky vody',cues:[
    [0,'Vítám vás u nás v Čejově!'],
    [2.2,'Já jsem zdejší mlynář.'],
    [3.79,'Pojďte se mnou po stopách jedné kapky vody.']
  ]},
  {title:'Závršský rybník',cues:[
    [6.8,'Vidíte ten rybník nad mlýnem?'],
    [8.95,'Když večer přestanu mlít a zavřu stavidlo,'],
    [12.25,'potok zatím dál plní rybník.'],
    [14.65,'Ráno mám z čeho brát.']
  ]},
  {title:'Mlynářova hádanka',cues:[
    [16.45,'A teď hádanka.'],
    [17.84,'Jak může tak klidná hladina roztočit těžké mlýnské kolo?']
  ]},
  {title:'Hráz a spád',cues:[
    [22.92,'Podívejte se zpátky k hrázi.'],
    [25.23,'Hladina rybníka je výš než voda, která odtéká pod kolem.'],
    [29.6,'Tomu rozdílu výšek říkáme spád.']
  ]},
  {title:'Přívod vody',cues:[
    [32.68,'U hráze odvádím část vody z rybníka ke mlýnu.'],
    [36.55,'Kudy přesně tu kdysi vedl přívod, to dnes už jen odhadujeme.']
  ]},
  {title:'Stavidlo a vantroky',cues:[
    [40.91,'Když zvednu stavidlo, voda se rozběhne dřevěným žlabem.'],
    [44.7,'My mlynáři mu říkáme vantroky.']
  ]},
  {title:'Kolo na vrchní vodu',cues:[
    [47.6,'Shora plní korečky po obvodu kola.'],
    [50.4,'Na jedné straně jsou plné, na druhé prázdné.'],
    [53.83,'Váha vody táhne plné korečky dolů a kolo se otáčí.']
  ]},
  {title:'Od kola k válcům',cues:[
    [58.68,'Přes hřídel a převody pohání válce v mlýnici.']
  ]},
  {title:'Odpadní strouha',cues:[
    [62.56,'Dole se voda z korečků vylije.'],
    [65.03,'Naše kapka odteče odpadní strouhou zpátky do potoka'],
    [68.94,'a pokračuje dál údolím.']
  ]}
]
const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')
const cues=chapters.flatMap(ch=>ch.cues)

export function waterGuide({$,svg,track,duck,close}){
 const audio=$('waterTrack'),seek=$('waterSeek'),button=$('orbit')
 const diagram=waterSection($('waterSection'))
 let active=false,paused=false,held=false,fallback=false,elapsed=0,serial=0
 let lastCue,phase=-1,waiting=0
 audio.src=track
 seek.max=duration
 for(const {title,cues} of chapters){
  const mark=document.createElement('option')
  mark.textContent=title
  mark.value=cues[0][0]
  $('waterChapter').append(mark)
 }
 function controls(){
  const set=(id,icon,label)=>{
   const b=$(id)
   b.innerHTML=svg(icon);b.title=label;b.setAttribute('aria-label',label)
  }
  set('waterPlay',paused?'play':'pause',paused?'Pokračovat v přeletu':'Pozastavit přelet')
  set('waterMute',audio.muted||fallback?'silent':'speaker',fallback?'Zkusit hlas znovu':audio.muted?'Zapnout hlas mlynáře':'Ztlumit hlas mlynáře')
  $('waterMute').setAttribute('aria-pressed',String(!audio.muted&&!fallback))
  $('waterWarning').hidden=!fallback
  duck(active&&!paused&&!held&&!audio.muted&&!fallback)
 }
 function paint(){
  const i=chapters.findLastIndex(c=>c.cues[0][0]<=elapsed)
  if(phase!==i){phase=i;$('waterChapter').selectedIndex=i}
  const msg=cues.findLast(c=>c[0]<=elapsed)[1]
  if(msg!==lastCue){lastCue=msg;$('waterCaption').textContent=msg}
  seek.value=elapsed
  const label=stamp(elapsed)+' / '+stamp(duration)
  if($('waterTime').textContent!==label)$('waterTime').textContent=label
  diagram(elapsed)
 }
 function silence(){serial++;audio.pause()}
 function silentFlight(){
  silence();fallback=true;controls()
 }
 function sync(){
  if(!active||held||paused||fallback)silence()
  else{
   const token=++serial
   waiting=0
   audio.play().catch(()=>{if(token===serial)silentFlight()})
  }
  controls()
 }
 function start(){
  active=true;paused=held=fallback=false
  phase=-1;elapsed=0
  audio.currentTime=0
  document.body.classList.add('narrated')
  button.setAttribute('aria-pressed','true')
  button.setAttribute('aria-label','Ukončit přelet')
  button.title='Ukončit přelet'
  button.innerHTML=svg('close')
  $('waterGuide').hidden=false
  paint();sync()
 }
 function stop(){
  if(!active)return
  active=false;silence();duck(false)
  if($('waterGuide').contains(document.activeElement))button.focus({preventScroll:true})
  document.body.classList.remove('narrated')
  $('waterGuide').hidden=true
  button.setAttribute('aria-pressed','false')
  button.setAttribute('aria-label','Přelet s výkladem mlynáře')
  button.title='Přelet s výkladem mlynáře · 1:11'
  button.innerHTML=svg('play')+'Přelet'
 }
 function jump(t){
  if(!active)return
  elapsed=Math.min(duration,Math.max(0,t))
  if(!fallback)audio.currentTime=elapsed
  waiting=0;paint()
 }
 function toggle(){paused=!paused;sync()}
 function mute(){
  if(fallback){
   fallback=false;audio.muted=false;audio.currentTime=elapsed
   sync()
  }else{audio.muted=!audio.muted;controls()}
 }
 function suspend(){
  const hidden=!!(document.hidden||document.querySelector('dialog[open]'))
  if(!active||held===hidden)return
  held=hidden;sync()
 }
 document.addEventListener('visibilitychange',suspend)
 document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',suspend))
 $('waterPlay').onclick=toggle
 $('waterMute').onclick=mute
 $('waterChapter').onchange=e=>jump(Number(e.target.value))
 seek.oninput=()=>jump(Number(seek.value))
 function update(dt){
  if(!paused&&!held){
   // Use actual playback time, even at low frame rates and after seeking.
   if(fallback)elapsed=Math.min(duration,elapsed+dt)
   else if(audio.ended)elapsed=duration
   else{
    const t=audio.currentTime
    waiting=t===elapsed?waiting+dt:0
    elapsed=Math.min(duration,t)
    if(waiting>2.5)silentFlight()
   }
   paint()
  }
  const time=elapsed
  // currentTime can round up to the duration before the last audio
  // buffer has played. Let the browser finish that buffer on its own.
  if(!paused&&!held&&(fallback?time>=duration:audio.ended))close()
  return time
 }
 return {start,stop,update,suspend,toggle,mute,get active(){return active}}
}
