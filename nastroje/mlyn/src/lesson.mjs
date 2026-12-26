import chapters from './vyklad.json' with {type:'json'}
import {views} from './walk.mjs'
import {grainTour} from './grain-tour.mjs'
import {stations} from './study.mjs'

// A chapter can contain a second detail. The same addresses and sectional
// planes are used by the unassisted walk and the recorded lesson.
const route=[
 [[0,9,47]],[[0,14,62]],[[0,10,57]],[[0,22,58]],
 [[0,103,54]],[[0,103,54],[4.12,102,64],[8.65,104,64]],
 [[0,201],[5.49,202]],[[0,204]],[[0,205],[6.48,206]],
 [[0,207]],[[0,208],[7.54,209]],[[0,211],[8.27,212]],
 [[0,213],[5.99,214]],[[0,215]],[[0,215],[3.38,111,63],[6.78,112,62],[9.18,113,60]],
 [[0,6,56]],[[0,9,49]]
]
const questions={
 4:{title:'Velké kolo má 80 zubů, malé 20. Kolikrát se otočí malé při jedné otáčce velkého?',choices:['Dvě','Čtyři','Osm'],correct:1,why:'Velké kolo posune všech 80 zubů. Malé má 20 zubů, takže se otočí čtyřikrát.'},
 13:{title:'Kolik pytlů po 25 kg dá jeden metrický cent?',choices:['Dva','Tři','Čtyři'],correct:2,why:'Čtyři pytle po 25 kg váží 100 kg. Právě za tolik mouky uvádí tabule cenu.'}
}
const clamp=v=>Math.min(1,Math.max(0,v))
const pad=n=>String(n).padStart(2,'0')
const stamp=t=>Math.floor(t/60)+':'+pad(Math.floor(t)%60)
export function lessonView(index,t,xr=false){
 const shots=route[index],chapter=chapters[index]
 // When wearing a headset, no unprompted jumps or automatic camera motion.
 let j=0
 if(xr){if(index===5)j=1;if(index===14)j=3}
 else while(j+1<shots.length&&t>=shots[j+1][0])j++
 const [from,code,lens]=shots[j]
 const cut=code>=201?code-201:-1
 const stop=cut>=0?grainTour[cut]:code>=101?stations[code-101]:null
 const id=stop?stop.id:code
 const pose=stop?[...stop.pose]:views[id-1].slice(2,7)
 const duration=(shots[j+1]?.[0]??chapter.end-chapter.at)-from
 const u=clamp((t-from)/duration),f=u*u*(3-2*u)
 let fov=lens||stop.fov
 if(!xr){
  const outside=[9,10,14].includes(id)
  fov-=f*(outside?4:1.75)
  const movement=(outside?.49:.062)*f
  pose[0]+=Math.sin(pose[3])*movement;pose[2]-=Math.cos(pose[3])*movement
  pose[3]+=(outside?.079:.025)*(f-.5)
  if(code===214)pose[3]=1.394+.976*(1-(1-clamp((t-from)/2.69))**2)
  if(code===212)pose[3]=3.65-.85*f
  if(code===22){pose[4]=-.11-.17*f;pose[3]+=.086-.13*f}
  if(index===16)fov=44+7*f
 }
 return {id,pose,cut,code,fov}
}
export function guide({$,svg,track,start,leave,visit,vr,duck}){
 const audio=new Audio(track)
 audio.preload='auto'
 let n=-1,playing=false,manual=false,elapsed=0,waiting=0,answer=false,finished=false,blocked=false
 let shot=null,caption='',serial=0
 function paint(){
  $('chapterPlay').innerHTML=svg(playing?'pause':'play')
  $('chapterPlay').title=finished?'Přehrát od začátku':playing?'Pozastavit výklad':'Pokračovat ve výkladu'
  $('chapterPlay').setAttribute('aria-label',$('chapterPlay').title)
  $('chapterVoice').innerHTML=svg(audio.muted?'silent':'speaker')
  $('chapterVoice').setAttribute('aria-pressed',String(!audio.muted))
  $('chapterVoice').title=audio.muted?'Zapnout hlas':'Vypnout hlas'
  duck(n>=0&&playing&&!audio.muted&&!waiting&&!blocked)
 }
 function speak(){
  if(!playing||waiting||finished||blocked||document.hidden)return
  const token=++serial
  audio.play().catch(e=>{
   if(token!==serial||e.name==='AbortError')return
   blocked=true;paint()
   $('voiceNotice').hidden=false
  })
 }
 function silence(){serial++;audio.pause()}
 function setPlaying(want){
  playing=want
  if(want)speak();else silence()
  paint()
 }
 function redraw(){
  const item=chapters[n]
  const msg=finished?'Prohlédněte si mlýn vlastním tempem nebo si výklad pusťte znovu.':(item.cues.findLast(([s])=>s<=elapsed+.085)||item.cues[0])[1]
  if(caption!==msg){caption=msg;$('subtitle').textContent=msg}
  $('chapterTime').textContent=stamp(finished?Math.round(item.end):Math.min(item.at+elapsed,item.end))+' / 3:10'
  $('chapterSeek').value=item.at+elapsed
  const v=lessonView(n,elapsed,vr()),fresh=v.code!==shot
  if(fresh){shot=v.code;manual=false}
  if(fresh||(!manual&&!vr()))visit(v,fresh,n,elapsed)
 }
 function go(i,play=true,offset=0){
  if(i>=chapters.length){end();return}
  if(i<0)i=0
  if(n<0){start();document.body.classList.add('lesson');$('lesson').hidden=false}
  n=i;waiting=0;answer=false;finished=false;shot=null;manual=false
  const ch=chapters[n]
  elapsed=offset
  $('question').hidden=true;$('subtitle').hidden=false
  $('chapterSelect').value=String(n)
  $('chapterCount').textContent=pad(n+1)+' / '+chapters.length
  $('chapterBack').disabled=n===0
  $('chapterNext').title=n===chapters.length-1?'Ukončit výklad':'Další zastavení'
  $('chapterNext').setAttribute('aria-label',$('chapterNext').title)
  if(!blocked)audio.currentTime=ch.at+offset
  setPlaying(play);redraw()
 }
 function end(){
  if(n<0)return
  n=-1;setPlaying(false);waiting=0;finished=false
  $('lesson').hidden=true;document.body.classList.remove('lesson')
  leave()
 }
 function ask(){
  silence();waiting=10;answer=false
  const q=questions[n],box=$('answers')
  $('question').hidden=false;$('subtitle').hidden=true
  $('prompt').textContent=q.title;box.replaceChildren()
  q.choices.forEach((v,i)=>{
   const b=document.createElement('button');b.textContent=v
   b.onclick=()=>{
    if(answer)return
    answer=true;waiting=5.8
    for(const [k,o] of [...box.children].entries()){
     o.disabled=true
     if(k===q.correct)o.className='right'
     else if(k===i)o.className='wrong'
    }
    $('prompt').textContent=(i===q.correct?'Správně. ':'')+q.why
   }
   box.appendChild(b)
  })
  paint()
 }
 function next(delta=1){go(n+delta)}
 function toggle(){
  if(n<0||finished)go(0)
  else if(vr()&&!playing&&elapsed>=chapters[n].end-chapters[n].at-.12)go(n)
  else setPlaying(!playing)
 }
 function update(dt){
  if(n<0||!playing||document.hidden)return
  const ch=chapters[n]
  if(waiting){
   waiting=Math.max(0,waiting-dt)
   $('remaining').textContent='Pokračování za '+Math.ceil(waiting)+' s'
   if(!waiting)next()
   return
  }
  elapsed=blocked?elapsed+dt:Math.max(0,audio.currentTime-ch.at)
  if(ch.at+elapsed>=ch.end-.041||audio.ended){
   elapsed=ch.end-ch.at
   if(vr())setPlaying(false)
   else if(questions[n])ask()
   else if(n===chapters.length-1){finished=true;setPlaying(false)}
   else {next();return}
  }
  redraw()
 }
 for(let [i,ch] of chapters.entries())$('chapterSelect').add(new Option(ch.title,i))
 $('chapterSeek').max=chapters.at(-1).end
 $('chapterSeek').oninput=e=>{
  const time=Number(e.target.value)
  const k=Math.max(0,chapters.findLastIndex(c=>c.at<=time))
  go(k,playing,time-chapters[k].at)
 }
 $('chapterSelect').onchange=e=>go(+e.target.value)
 $('chapterBack').onclick=()=>next(-1);$('chapterNext').onclick=()=>next()
 $('chapterPlay').onclick=toggle;$('chapterClose').onclick=end
 $('chapterVoice').onclick=()=>{audio.muted=!audio.muted;paint()}
 $('listen').onclick=()=>go(0)
 document.addEventListener('visibilitychange',()=>{
  if(n>=0){if(document.hidden)silence();else speak()}
 })
 function card(){
  const item=chapters[n],complete=!playing&&elapsed>=item.end-item.at-.12
  const heading=pad(n+1)+' / '+chapters.length+'     '+item.title
  const quiz=complete&&questions[n]
  const last=n===chapters.length-1
  const text=quiz?quiz.title:caption
  const action=quiz?'A  ověřit odpověď':last?'A  dokončit':complete?'A  pokračovat':'A  dále'
  const help=playing?'úchop  pauza':complete?'úchop  zopakovat':'úchop  pokračovat'
  return [heading,text,action+'    ·    B  zpět    ·    '+help+'    ·    A + B  konec']
 }
 return {go,end,next,toggle,update,card,get textOnly(){return blocked||audio.muted},release(){manual=true},get active(){return n>=0},get index(){return n},get playing(){return playing},get elapsed(){return elapsed},get audio(){return audio}}
}
