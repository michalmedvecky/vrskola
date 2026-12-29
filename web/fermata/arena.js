// Optional games share only permanent collection milestones with course sync.
// Keep quiz answers, room credentials and points out of the student record.
const Arena=(()=>{
 const {deck,bosses,questions,right}=Legends
 const ranks=[[0,'Čekáš na casting'],[10,'Člen komparzu'],[25,'Člen souboru'],[40,'Alternace hlavní role'],[50,'Sólista'],[65,'Hlavní role'],[75,'Hvězda premiéry'],[90,'Standing ovation'],[100,'Připraven na casting']]
 const perks={0:10,1:40,2:65,3:90}
 const styles=['Režisér','Parťák','Profesor','Showman']
 const tones=['Další záběr.','Zkusíme to spolu.','Všimni si jednoho detailu.','Reflektory na scénu!']
 let style=0,ally=-1,match=null,turn=null,room=null
 try{style=Number(localStorage.getItem('fermata-voice'))||0}catch{}
 if(!styles[style])style=0
 const tag=id=>String(id+1).padStart(2,'0')
 const ink=['#54cdf8','#ffce60','#68ceff','#62eac8','#d6a5ff','#ff997b','#7ee5ba','#fbda80','#a4beff','#ff9678','#86edff','#c6adff','#96c0fe','#87e89d','#d5a5fa','#ff977b','#ffd177','#78dafa']
 const art=id=>{
  const y=id>=12&&id<18?[.6,45,95.3]:[1.1,50,98.9]
  return '<span class="lg-art" style="background-image:url(./atlas'+(1+Math.floor(id/6))+'.webp);background-size:'+(id>=12&&id<18?209:203)+'% auto;background-position:'+(id%2?99.4:.6)+'% '+y[Math.floor(id%6/2)]+'%"></span>'
 }
 const b=(act,title,cl='')=>'<button class="lg-btn '+cl+'" data-action="arena:'+act+'">'+title+'</button>'
 const nav=()=>'<div class="lg-nav">'+b('album','Moje karty')+b('boss','Souboje')+b('duel','Proti tátovi')+b('profile','Kariéra')+'</div>'
 const back='<button class="lg-btn" data-action="course">← Denní plán</button>'
 const shuffled=xs=>{
  const a=xs.slice()
  for(let n=a.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[a[n],a[j]]=[a[j],a[n]]}
  return a
 }
 const state=()=>progress.legends??={}
 const lvl=i=>state()[i]?.level||0
 const given=i=>!!state()[i]?.given
 const earned=()=>deck.filter(c=>lvl(c.id))
 const pending=()=>earned().filter(c=>!given(c.id))
 function merge(data){
  if(!data)return
  for(const {id} of deck){
   const v=data[id]
   if(!Number.isInteger(v?.level)||v.level<1||v.level>3)continue
   state()[id]={level:Math.max(v.level,lvl(id)),given:given(id)||v.given===true}
  }
 }
 function award(id,level=1){
  if(lvl(id)>=level)return false
  state()[id]={level,given:given(id)}
  return true
 }
 function milestones(){
  const pct=race().pct
  for(const [id,n] of Object.entries(perks))if(pct>=n)award(+id)
  const rank=ranks.findLastIndex(([n])=>n<=pct)
  if(rank>(progress.legendRank||0)){
   progress.legendRank=rank
   chime()
  }
 }
 const rank=()=>progress.legendRank||0
 const hp=id=>deck[id].hp+20*Math.max(0,lvl(id)-1)
 const tiers=['Zatím nezískaná','I · Základ','II · Hvězda','III · Legenda']
 const stat=()=>earned().length+' / 18'
 function banner(){
  return '<section class="lg-hub lr'+rank()+'"><div class="lg-brand">'+art(2)+'<div><small>'+ranks[rank()][1]+' · '+stat()+'</small><strong>Legendy jeviště</strong></div></div>'+nav()+'</section>'
 }
 function view(title,body,stay=false){
  show('<section class="lg-page lr'+rank()+'"><div class="lg-top">'+back+'<span>FERMATA ✦ '+stat()+'</span></div><h1>'+title+'</h1>'+body+nav()+'</section>','arena',stay)
 }
 function tile(id){
  const c=deck[id],l=lvl(id)
  return b('card:'+id,'<span class="lg-tile '+(!l?'lg-locked':'')+'" style="--shine:'+ink[id]+'"><span><small>#'+tag(id)+'</small>'+(l?hp(id)+' HP':'Získat ›')+'</span>'+art(id)+'<strong>'+c.name+'</strong><small>'+(l?tiers[l]:c.type)+'</small></span>','lg-null')
 }
 function album(){
  view('Moje sbírka','<p>Vyhraj oba tahy jedné karty v souboji. Potom ji můžeš vylepšit dvěma odpověďmi zpaměti. Klepni na libovolnou kartu pro podrobnosti.</p>'+
   '<div class="lg-row">'+b('give','K předání · '+pending().length,'lg-lime')+b('boss','Vybrat soupeře')+'</div><div class="lg-cards">'+deck.map(c=>tile(c.id)).join('')+'</div>')
 }
 function handover(id,confirm){
  if(confirm&&lvl(id)){state()[id].given=true;keepCourse()}
  view('Papírové karty','<p>Čísla jsou stejná jako v PDF. Na prvním listu jsou 01–09, na druhém 10–18. Při vývoji zaškrtni další políčko na kartě.</p>'+
   (pending().length?pending().map(c=>'<div class="lg-row"><b>#'+tag(c.id)+' '+c.name+'</b>'+b('confirm:'+c.id,'Předat')+'</div>').join(''):'<p>Všechny získané karty jsou předané.</p>')+
   '<h2>V ruce</h2>'+earned().filter(c=>given(c.id)).map(c=>'<p>#'+tag(c.id)+' '+c.name+' · '+tiers[lvl(c.id)]+'</p>').join(''))
 }
 function card(id){
  const c=deck[id],l=lvl(id),enemy=bosses.findIndex(x=>x[2].includes(id))
  const moves=c.moves.map((a,i)=>'<div class="lg-move"><strong>✦ '+a.name+'</strong><b>'+(i?50:30)+'</b><p>'+a.fact+'</p></div>').join('')
  view('Karta #'+tag(id),'<div class="lg-detail"><div class="lg-foil level'+l+'" style="--shine:'+ink[id]+'"><div class="lg-name"><strong>'+c.name+'</strong><b>'+hp(id)+' HP</b></div><div class="lg-name"><small>'+c.full+'</small><small>'+c.type+'</small></div>'+art(id)+moves+'<div class="lg-mem">'+c.memory+'</div><small>Slabina · '+c.weak+' &nbsp; / &nbsp; #'+tag(id)+'</small></div><div><h2>'+tiers[l]+'</h2>'+
   (l?'<p>'+ (given(id)?'Papírovou kartu už máš.':'Táta ti může předat kartu #'+tag(id)+'.')+'</p>'+
    (l<3?b('evolve:'+id,'Vývoj · +20 HP','lg-lime'):'<p>Nejvyšší stupeň. Zkus své dva tahy vysvětlit tátovi.</p>')+
    '<p>Vyber ji do souboje. Když mineš, tvoje karta ztratí 20 HP. Po vyčerpání si dáš krátkou opravu a energie se vrátí.</p>'+b('equip:'+id,'Hrát s touto kartou'):
    '<p>Správně odpověz na obě otázky téhle karty v jednom souboji. Chyby si můžeš opravit.'+(perks[id]?' Získáš ji i za '+perks[id]+' % plánu.':'')+'</p>'+b('fight:'+enemy,'Soupeř · '+bosses[enemy][0],'lg-lime'))+
    '<p>I · '+c.hp+' HP → II · '+(c.hp+20)+' HP → III · '+(c.hp+40)+' HP</p></div></div>')
 }
 function evolve(id,result){
  const l=lvl(id)
  if(!l||l===3)return card(id)
  const m=deck[id].moves[l-1]
  view('Vývoj · '+[0,'II','III'][l],'<div class="lg-panel"><small>ZPAMĚTI · KARTA #'+tag(id)+'</small><h2>'+m.q+'</h2>'+
   (result?'<p>'+result+'</p>'+b('evolve:'+id,'Zkusit znovu'):'<label for="lg-answer">Stačí krátká odpověď i bez háčků a čárek.</label><input id="lg-answer" maxlength="80" autocomplete="off">'+b('recall:'+id,'Ověřit','lg-lime'))+'</div>')
 }
 function recall(id){
  const l=lvl(id),field=$('lg-answer')
  if(!field||l<1||l>2)return card(id)
  const m=deck[id].moves[l-1]
  if(!right(m,field.value))return evolve(id,'Správná odpověď je „'+esc(m.options[0])+'“. '+esc(m.fact))
  award(id,l+1);keepCourse();chime()
  view('Vývoj dokončen!','<div class="lg-reveal">'+tile(id)+'</div><p>'+deck[id].name+' má teď '+hp(id)+' HP. Na papírové kartě si zaškrtni stupeň '+(l===1?'II':'III')+'.</p>'+b('card:'+id,'Ukázat kartu','lg-lime'))
 }
 const bonus=[
  [['Kolik půltónů má čistá kvinta?','7|4|5|8','Od c ke g je sedm půltónů.'],['Které tóny tvoří dominantní septakord v C dur?','g h d f|c e g h|g b d f|d f a c','Od pátého stupně skládej tercie.']],
  [['Co se vejde do jednoho taktu 3/4?','Šest osmin|Tři půlové|Čtyři čtvrťové|Pět osmin','Na každou ze tří dob se vejdou dvě osminy.'],['Kolik dob v taktu 4/4 trvá půlová s tečkou?','3|1|2|4','Tečka přidává polovinu původní délky.']],
  [['Který muzikál využívá písně skupiny ABBA?','Mamma Mia!|Cats|Rent|Fantom opery','V názvu je přímo hit skupiny ABBA.'],['Co je libreto?','Text opery či muzikálu|Noty všech hlasů|Úvodní hudba|Závěrečný potlesk','Libretista píše text, skladatel skládá hudbu.']],
  [['Kdo napsal Maryšu?','Bratři Mrštíkové|Karel Čapek|Jan Neruda|Václav Havel','Alois a Vilém Mrštíkové napsali drama o vynuceném sňatku.'],['Kde se odehrává Havlova Audience?','V pivovaru|V nemocnici|Na nádraží|Ve škole','Sládek mluví s Vaňkem v pivovaru.']],
  [['Jak se říká jednomu řádku básně?','Verš|Sloka|Rým|Refrén','Více veršů může tvořit sloku.'],['Jaký rým má schéma ABAB?','Střídavý|Sdružený|Obkročný|Přerývaný','Rýmuje se první řádek se třetím a druhý se čtvrtým.']],
  [['Který pokyn žádá zesilování?','Crescendo|Diminuendo|Presto|Adagio','Hlasitost roste, tempo se měnit nemusí.'],['Který mužský hlas je nejhlubší?','Bas|Baryton|Tenor|Alt','Odspodu je to bas, baryton a tenor.']]
 ]
 function foes(){
  view('Souboje','<p>Vyber si soupeře. Každý hlídá tři karty. Za dvě správné odpovědi ke stejné kartě ji získáš. Chybné otázky se vrátí na konci. Výsledky hry se do přípravy nepočítají.</p>'+
   (lvl(ally)?'<p>Hraješ s kartou '+deck[ally].name+' · '+hp(ally)+' HP</p>':'<p>Začínáš se 100 HP. Získanou kartu si můžeš ve sbírce vybrat jako parťáka.</p>')+
   '<div class="lg-bosses">'+bosses.map(([name,topic,list],i)=>b('fight:'+i,art(18+i)+'<span><small>'+(won(i)?'✓ PORAŽEN':'SOUBOJ 0'+(i+1))+' · '+list.filter(id=>lvl(id)).length+'/3</small><strong>'+name+'</strong>'+topic+'</span>','lg-foe')).join('')+'</div>')
 }
 const won=i=>!!((progress.victories||0)&(1<<i))
 function start(i){
  const moves=bosses[i][2].flatMap(id=>deck[id].moves.map((m,j)=>({...m,id,power:j?50:30})))
  const extra=bonus[i].map(([q,options,fact])=>({q,options:options.split('|'),fact,power:40}))
  if(i===0)extra.push({q:'Poslechni si dvojici tónů. Jaký interval slyšíš?',options:['Velká tercie','Čistá kvinta','Malá sekunda','Čistá oktáva'],sound:[0,4],power:40,fact:'C a e jsou od sebe čtyři půltóny. To je velká tercie.'})
  if(i===1)extra.push({q:'Poslechni si údery. Který zní výš než ostatní?',options:['Třetí','První','Druhý','Čtvrtý'],sound:[0,0,7,0],power:40,fact:'Třetí tón je g, ostatní jsou c. Vytleskej čtyři doby a na třetí přidej důraz.'})
  if(i===5)extra.push(...shuffled(questions.slice(0,18)).slice(0,3).map(m=>({...m,power:40})))
  const list=shuffled([...moves,...extra])
  match={i,list,max:list.reduce((n,m)=>n+m.power,0),hits:{},newIds:[],energy:lvl(ally)?hp(ally):100}
  match.life=match.energy
  ask()
 }
 const shapes=['▲','◆','●','■']
 function buttons(options,act,correct,mine){
  return '<div class="lg-choices">'+options.map((v,i)=>'<button class="lg-opt o'+i+(correct===i?' lg-right':'')+'" '+(mine!=null||correct!=null?'disabled':'data-action="arena:'+act+':'+i+'"')+'><span class="'+(mine===i?'lg-picked':'')+'">'+(correct===i?'✓':mine===i?'×':shapes[i])+'</span>'+esc(v)+'</button>').join('')+'</div>'
 }
 function ask(){
  if(!match.list.length){
   const {i,newIds}=match
   progress.victories=(progress.victories||0)|(1<<i);keepCourse();chime()
   return view('Soupeř poražen!','<p>'+bosses[i][0]+' · 0 HP. Všechny otázky máš správně i s opravami.</p>'+
    (newIds.length?'<h2>Nové karty k předání</h2><div class="lg-cards">'+newIds.map(tile).join('')+'</div>':'<p>Tyhle karty už máš ve sbírce. Zkus jejich vývoj.</p>')+b('album','Otevřít sbírku','lg-lime'))
  }
  if(match.life<=0)match.life=match.energy
  turn={m:match.list[0],choices:shuffled(match.list[0].options)}
  fight()
 }
 function fight(){
  const {m,choices,choice,correct,gain}=turn,{i,list,max,life}=match
  const left=list.reduce((n,a)=>n+a.power,0)
  view(bosses[i][0],'<div class="lg-fight">'+art(18+i)+'<div><b>Soupeř · '+left+' / '+max+' HP</b><progress value="'+left+'" max="'+max+'"></progress><small>'+(lvl(ally)?deck[ally].name:'Tvoje energie')+' · '+Math.max(0,life)+' HP</small></div></div>'+
   '<div class="lg-panel"><small>TAH ZA '+m.power+' HP</small><h2>'+esc(m.q)+'</h2>'+(m.sound?b('hear','▶ Přehrát tóny'):'' )+buttons(choices,'pick',choice==null?null:choices.indexOf(m.options[0]),choice)+
   (choice==null?'':'<div id="lg-feedback" role="status"><h3>'+(correct?'Zásah! −'+m.power+' HP':'Správná odpověď je „'+esc(m.options[0])+'“.')+'</h3><p>'+esc(m.fact)+'</p>'+
    (gain?'<div class="lg-prize">'+art(m.id)+'<b>Nová karta #'+tag(m.id)+' · '+deck[m.id].name+'</b></div>':'')+
    (correct?'':'<p>'+ (life<=0?'Pauza na doplnění HP. Řekni správnou odpověď nahlas. ':'−20 HP. ')+'Otázku si zopakuješ na konci.</p>')+
    b('advance',!left?'Výsledek':life<=0?'Doplnit HP a pokračovat':'Další tah →','lg-lime')+'</div>')+'</div>',choice!=null)
  if(choice!=null)$('lg-feedback')?.scrollIntoView?.({block:'nearest'})
 }
 function pick(j){
  if(!turn||turn.choice!=null||!turn.choices[j])return
  const m=match.list.shift()
  turn.choice=j;turn.correct=turn.choices[j]===m.options[0]
  if(!turn.correct){match.list.push(m);match.life-=20}
  else if(m.id!=null){
   match.hits[m.id]=(match.hits[m.id]||0)+1
   if(match.hits[m.id]===2&&award(m.id)){
    match.newIds.push(m.id);turn.gain=true;keepCourse();chime()
   }
  }
  fight()
 }
 function chime(){
  if(!sound)return
  try{
   const ac=new AudioContext()
   ;[523,659,784,1047].forEach((hz,i)=>{
    const o=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+i*.09
    o.frequency.value=hz;o.connect(gain);gain.connect(ac.destination)
    gain.gain.setValueAtTime(.045,t);gain.gain.exponentialRampToValueAtTime(.001,t+.28)
    o.start(t);o.stop(t+.29)
   })
   setTimeout(()=>ac.close(),1100)
  }catch{}
 }
 let sound=false
 try{sound=localStorage.getItem('fermata-sound')==='1'}catch{}
 function compare(){
  const rows=courseOrder().sort((a,b)=>a.i-b.i)
  return '<h2>Co už umíš</h2><p>Vstupní test a první odpovědi v tréninku pro vybraný den. Úlohy se liší. Čísla porovnávej jen orientačně.</p>'+
   rows.map(({i,base,first,count,n,solo})=>'<div class="lg-measure"><b>'+modules[i][0]+'</b><small>Test '+(base==null?'—':base+' %')+' · Trénink '+(first==null?'—':first+' %')+'</small><progress max="100" value="'+(first||0)+'"></progress><small>Odevzdáno '+count+' / '+n+' · Bez pomoci naplno '+solo+'</small></div>').join('')
 }
 function mentor(){
  const rows=courseOrder().filter(x=>x.count)
  const weak=rows.slice().sort((a,b)=>a.first-b.first)[0]
  if(!weak)return tones[style]+' '+(agenda(progress.day).length?'Vyber si jednu misi, která se ti dnes hodí.':'Dnes máš prostor pro sebe.')
  const title=modules[weak.i][0]
  const tip=['Řekni nejnižší tón. Pak dopočítej další dva.','Nejdřív vytleskej délky, až pak doplň výšky.','Odpočítej stupně po písmenech, pak půltóny.','Než začneš, jednou si poslechni celý vzor.','Zkus odpovědět celou větou a přidej příklad.'][weak.i]
  return [title+'. '+tip,'Dnes už máš v části '+title+' hotovo '+weak.count+' z '+weak.n+'. '+tip,title+' má v prvních pokusech '+weak.first+' %. '+tip,'Na scénu přichází '+title+'! Bez pomoci na plný počet máš '+weak.solo+' z '+weak.n+'. '+tip][style]
 }
 function profile(){
  const pct=race().pct
  view('Cesta na konzervatoř','<div class="lg-profile">'+art([12,0,1,7,3,6,2,14,17][rank()])+'<div><small>ÚROVEŇ '+(rank()+1)+' / 9</small><h2>'+ranks[rank()][1]+'</h2><b>'+pct+' % plánu · '+stat()+' karet</b></div></div>'+
   '<details><summary>Všechny úrovně</summary>'+ranks.map(([n,v],i)=>'<p>'+(rank()>=i?'✓ ':'')+n+' % · '+v+([25,50,75,100].includes(n)?' · Pokémon balíček':Object.values(perks).includes(n)?' · karta #'+tag(Object.values(perks).indexOf(n)):'')+'</p>').join('')+'</details>'+
   '<div class="lg-panel"><h2>Tvůj trenér</h2><div class="lg-row">'+styles.map((s,i)=>b('coach:'+i,s,i===style?'lg-lime':'')).join('')+'</div><p>'+mentor()+'</p><p>Styl rady se použije i pro AI kouče přednesu. Přečtení používá český hlas v zařízení, pokud je dostupný.</p>'+
   (localCoachVoice()?b('listen','Přečíst radu'):'')+b('sound','Zvuk odměn · '+(sound?'zapnutý':'vypnutý'))+'</div>'+compare())
 }
 function coached(a){
  const praise=a.good+'.',focus='Kolem '+a.at+'. sekundy '+a.focus+'.'
  return [
   ['Co funguje. '+praise,focus,'Další záběr. '+a.exercise],
   ['Tohle se ti povedlo. '+praise,focus,'Zkus to se mnou. '+a.exercise],
   ['Pozorování. '+praise,focus,'Porovnej obě verze po této úpravě. '+a.exercise],
   ['Potlesk! '+praise,focus,'A teď přídavek! '+a.exercise]
  ][style]
 }
 function read(text){
  const voices=window.speechSynthesis?.getVoices().filter(v=>v.localService&&/^cs(-|$)/i.test(v.lang))
  if(!voices?.length)return
  stopCoachSpeech()
  const u=coachSpeech=new SpeechSynthesisUtterance(text)
  u.voice=voices[style%voices.length];u.lang='cs-CZ'
  u.rate=[1,.98,.89,1.08][style];u.pitch=[.92,1.06,1,1.13][style]
  u.onend=u.onerror=()=>{if(coachSpeech===u)coachSpeech=null}
  window.speechSynthesis.speak(u)
 }
 function steps(id,minutes,script){
  // Optional ticks help resume a longer rehearsal. Only the original block grants credit.
  const n=Math.min(script.length,Math.ceil(minutes/15))
  if(n<2)return ''
  const groups=Array.from({length:n},(_,i)=>{
   const a=1+Math.floor(i*script.length/n),z=Math.floor((i+1)*script.length/n)
   const key='mission.'+progress.day+'.'+id+'.'+i
   const mins=Math.floor((i+1)*minutes/n)-Math.floor(i*minutes/n)
   return b('step:'+i,(readWork(key)?'✓ ':'○ ')+(z===a?'Krok '+a:'Kroky '+a+'–'+z)+' · '+mins+' min',readWork(key)?'lg-lime':'')
  })
  return '<div class="lg-steps"><b>Malé mise</b><p>Po každé části si můžeš odškrtnout, kam jsi došel. Celý blok potvrď až nakonec.</p>'+groups.join('')+'</div>'
 }
 function missions(){
  const {jobs,total,done}=dayStatus(progress.day)
  if(!total||progress.day>=16)return ''
  if(total===done)return '<div class="lg-end">✦ Opona padá. Dneska máš splněno. Užij si zbytek dne!</div>'
  return '<details class="lg-missions"><summary>Na co máš chuť? · '+done+' / '+total+' misí</summary><p>Vyber si první krok. Celý blok potvrď, až dokončíš všechny jeho části.</p><div class="lg-row">'+
   ['Poslouchat','Hrát','Zabrat','Mám pět minut','Na jeviště','Potřebuji klid'].map((t,i)=>b('mood:'+i,t)).join('')+'</div></details>'
 }
 function mood(i){
  if(i===1)return foes()
  const d=progress.day
  const rest=agenda(d).map((a,j)=>({a,j})).filter(x=>!checked(d,x.j))
  const byTime=rest.slice().sort((a,b)=>a.a[1]-b.a[1])
  if(!rest.length)return courseHome()
  const find=re=>rest.find(x=>re.test(x.a[3]||''))
  const task=[find(/^(air|pod)/),null,find(/^(lesson:[012]|paper)/),byTime[0],find(/^rep/),byTime[0]][i]
  if(!task&&i===0)return library()
  if(!task&&i===4)return inventory()
  const {a,j}=task||byTime[0]
  sheet(i===5?'Nejdřív si dej pauzu':a[0],'<p>'+(i===3?'Nastav si pět minut. Zkus jen první krok a k dalším se vrať později. ':i===5?'Až budeš chtít, nejkratší zbývající blok je '+esc(a[0])+'. ':'')+esc(a[2][0])+'</p>'+row(btn('job:'+j,'Otevřít blok · '+a[1]+' min')))
 }
 function lobby(message=''){
  stopRoom()
  let saved
  try{saved=JSON.parse(sessionStorage.getItem('fermata-duel'))}catch{}
  view('Proti tátovi','<div class="lg-profile">'+art(19)+'<div><small>2 HRÁČI / 2 ZAŘÍZENÍ</small><h2>Rodinný kvíz</h2>10 otázek · 20 sekund na každou</div></div>'+
   '<p>Tomáš založí hru. Táta otevře na svém zařízení Fermatu → Proti tátovi a zadá šestimístný kód. Nepotřebujete sdílet pokrok. Za správnou odpověď máte oba stejných 1 000 bodů. Výsledek platí jen v tomto kvízu.</p>'+
   (message?'<p role="alert">'+esc(message)+'</p>':'')+(saved?b('resume','Vrátit se do hry '+esc(saved.code)):'')+
   '<div class="lg-panel">'+b('create','Jsem Tomáš · založit hru','lg-lime')+'<hr><label for="lg-pin">Táta · kód od Tomáše</label><input id="lg-pin" maxlength="6" inputmode="numeric" autocomplete="off" placeholder="000000">'+b('join','Připojit se jako táta')+'</div>')
 }
 function stopRoom(){
  if(room){clearTimeout(room.timer);clearInterval(room.clock);room=null}
 }
 function connect(op){
  const code=$('lg-pin')?.value?.trim()
  if(op==='join'&&!/^\d{6}$/.test(code||''))return lobby('Opiš šest čísel z druhé obrazovky.')
  stopRoom()
  room={code}
  if(op==='resume'){
   try{Object.assign(room,JSON.parse(sessionStorage.getItem('fermata-duel')))}catch{}
   op='poll'
  }
  sendRoom(op)
 }
 async function sendRoom(op,choice){
  const r=room
  if(!r)return
  if(r.sending){
   if(r.sending==='poll'&&op!=='poll'&&!r.queued)r.queued={op,choice,index:r.index}
   return
  }
  clearTimeout(r.timer)
  r.sending=op
  const ac=new AbortController()
  const timeout=setTimeout(()=>ac.abort(),7000)
  let delay=1100
  try{
   const res=await fetch('/api/fermata/duel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,key:r.key,code:r.code,index:r.index,choice}),signal:ac.signal})
   const data=await res.json()
   if(room!==r)return
   if(!res.ok){
    if(res.status>=500||res.status===429)throw Error()
    if(r.key)try{sessionStorage.removeItem('fermata-duel')}catch{}
    return lobby(data.error||'Hra už skončila.')
   }
   if(data.key){
    r.key=data.key;r.code=data.code
    try{sessionStorage.setItem('fermata-duel',JSON.stringify({key:r.key,code:r.code}))}catch{}
   }
   r.index=data.index
   if(data.phase==='ask'&&!data.q)delay=350
   drawRoom(data)
   if(data.phase==='end'){
    try{sessionStorage.removeItem('fermata-duel')}catch{}
    return stopRoom()
   }
  }catch{
   if(room!==r)return
   if(!r.key)return lobby('Pro hru ve dvou se připoj k internetu a zkus to znovu.')
   const status=$('lg-status')
   if(status)status.textContent='Spojení vypadlo. Obnovuji hru…'
   delay=2000
  }finally{clearTimeout(timeout);r.sending=false}
  if(room===r&&r.queued){
   const q=r.queued
   r.queued=null
   if(q.index===r.index)return sendRoom(q.op,q.choice)
  }
  if(room===r)r.timer=setTimeout(()=>sendRoom('poll'),delay)
 }
 function drawRoom(data){
  const {phase,q,options,joined,code,side,score,index,mine,answers,correct,ready,fact,ms}=data
  const names=['Tomáš','Táta']
  const result=score[0]===score[1]?'Remíza!':'Vyhrává '+names[+(score[1]>score[0])]+'!'
  const sig=JSON.stringify({...data,key:null,ms:null})
  if($('lg-status'))$('lg-status').textContent=''
  if(sig===room.sig)return
  room.sig=sig
  clearInterval(room.clock)
  let content='<div class="lg-row"><b>Tomáš · '+score[0]+'</b><b>Táta · '+score[1]+'</b></div>'
  if(phase==='wait')content='<p>Kód hry</p><div class="lg-pin">'+esc(code)+'</div><p>'+(!joined?'Táta teď zadá tento kód na druhém zařízení.':side===1?'Jste tu oba. Tomáš spustí hru.':'Táta je tady. Jdeme na to?')+'</p>'+(joined&&!side?b('go','Start','lg-lime'):'')
  else if(phase==='end')content+='<h2>'+result+'</h2><p>10 otázek za vámi. Zkuste si navzájem vysvětlit nejtěžší odpověď.</p>'+b('duel','Nová hra')
  else if(!q)content+='<h2>Připrav se na otázku '+(index+1)+'…</h2>'
  else {
   content+='<div class="lg-row"><small>OTÁZKA '+(index+1)+' / 10</small><b id="lg-secs"></b></div><h2>'+esc(q)+'</h2>'+buttons(options,'vote',correct,mine)
   if(phase==='review')content+='<p>'+answers.map((a,i)=>names[i]+' '+(a===correct?'✓':a==null?'bez odpovědi':'×')).join(' · ')+'</p><b>Správně je „'+esc(options[correct])+'“.</b><p>'+esc(fact)+'</p>'+(ready?'Čekám na druhého hráče…':b('next',index===9?'Výsledek':'Další otázka →','lg-lime'))
   else if(mine!=null)content+='<p>Odpověď je uložená. Čekám na druhého hráče…</p>'
  }
  view('Hraješ jako '+names[side],'<div class="lg-panel">'+content+'<p id="lg-status" role="status"></p></div>')
  if(phase==='ask'&&q){
   const end=Date.now()+ms
   const tick=()=>{const el=$('lg-secs');if(el)el.textContent=Math.max(0,Math.ceil((end-Date.now())/1000))+' s'}
   tick();room.clock=setInterval(tick,200)
  }
 }
 function dispatch(op,arg){
  const id=Number(arg)
  if(!['vote','go','next'].includes(op))stopRoom()
  switch(op){
   case 'album':return album()
   case 'give':return handover()
   case 'confirm':return view('Předání #'+tag(id),'<p>Má už Tomáš fyzickou kartu '+deck[id].name+' v ruce?</p>'+b('given:'+id,'Ano, předáno','lg-lime')+b('give','Ještě ne'))
   case 'given':return handover(id,true)
   case 'card':return card(id)
   case 'equip':ally=id;return foes()
   case 'evolve':return evolve(id)
   case 'recall':return recall(id)
   case 'boss':return foes()
   case 'fight':return start(id)
   case 'hear':return piano(turn.m.sound)
   case 'pick':return pick(id)
   case 'advance':if(turn?.choice!=null)return ask();return
   case 'profile':return profile()
   case 'coach':style=id;try{localStorage.setItem('fermata-voice',String(id))}catch{}return profile()
   case 'listen':return read(mentor())
   case 'sound':sound=!sound;try{localStorage.setItem('fermata-sound',sound?'1':'0')}catch{}chime();return profile()
   case 'step':{
    const key='mission.'+progress.day+'.'+activeJob+'.'+id
    putWork(key,readWork(key)?0:1)
    return jobOpen(activeJob,true)
   }
   case 'mood':return mood(id)
   case 'duel':return lobby()
   case 'create':case 'resume':case 'join':return connect(op)
   case 'go':return sendRoom('start')
   case 'vote':return sendRoom('answer',id)
   case 'next':return sendRoom('next')
  }
 }
 return {dispatch,banner,merge,steps,missions,coached,read,stopRoom,milestones,compare}
})()
