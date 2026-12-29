'use strict'
// Samostatná stránka. Jediný trvalý stav jsou oblíbené položky na tomto zařízení.
const topics = {
  mix:'Mix', muzikal:'Muzikály', poezie:'Poezie', divadlo:'Divadlo', saved:'Uložené'
}
const timelines = {
  muzikal:['lod','oklahoma','west','jesus','grease','cats','bida','fantom','dracula','rent','abba','hamilton'],
  poezie:['maj','kytice','misa','wolker','nobel'],
  divadlo:['antigona','hamlet','lakomec','sluha','stavovske','tyl','narodni','robot','vw','galen','semafor','audience']
}
const records = new Map(zakulisiCards.map(c=>[c.id,c]))
const bookmarkKey='fermata-zakulisi-srdce-v1'
const seconds=20
const roundSize=10
const shuffle=items=>{
  const result=items.slice()
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[result[i],result[j]]=[result[j],result[i]]
  }
  return result
}
function cardsFor(topic,saved){
  if(topic==='saved')return [...saved].reverse().map(k=>records.get(k)).filter(Boolean)
  return zakulisiCards.filter(c=>topic==='mix'||c.topic===topic)
}
// Mix střídá témata. Každý příspěvek se objeví jednou před dalším promícháním.
function cycle(topic,last){
  let deck
  if(topic==='mix'){
    const groups=Object.keys(timelines).map(key=>shuffle(cardsFor(key)))
    deck=[]
    while(groups.some(g=>g.length)){
      const batch=shuffle(groups.filter(g=>g.length).map(g=>g.pop()))
      if(batch.length>1&&batch[0].topic===deck.at(-1)?.topic)batch.reverse()
      deck.push(...batch)
    }
  }else deck=shuffle(cardsFor(topic))
  if(deck.length>1&&deck[0].id===last){
    // Preserve the three-topic mix even when the previous deck ended on this card.
    const same=deck.findIndex((c,i)=>i>0&&c.topic===deck[0].topic)
    const next=same>0?same:1
    ;[deck[0],deck[next]]=[deck[next],deck[0]]
  }
  return deck
}
function startRound(cards,timed){
  return {questions:cards.map(card=>({card,options:shuffle(card.answers)})),timed,
    index:0,points:0,streak:0,longest:0,misses:[],answer:null}
}
function answerRound(game,choice,remaining){
  if(game.answer)return false
  const {card,options}=game.questions[game.index]
  const timedOut=game.timed&&remaining<=0
  if(!timedOut&&!options.includes(choice))return false
  const correct=!timedOut&&choice===card.answers[0]
  game.streak=correct?game.streak+1:0
  game.longest=Math.max(game.longest,game.streak)
  const points=correct?(game.timed?500+Math.round(500*Math.min(remaining,seconds)/seconds):1000):0
  game.points+=points
  if(!correct)game.misses.push(card)
  game.answer={choice:timedOut?null:choice,correct,timedOut,points}
  return true
}
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-2 6 6-1 12 6 18-1 26 6 21 12Z"/></svg>'
const colors=['#ffc478','#f49bd4','#c4a4ff','#91def6','#d2f47d','#ff967d']
const icons={muzikal:'disc',poezie:'pen',divadlo:'mask'}
// Vlastní vektorové plakáty fungují i bez fotek a připojení.
const art={
  disc:'<circle r="82"/><g fill="none" stroke="white" opacity=".5" stroke-width="2"><circle r="59"/><circle r="64"/><circle r="69"/></g><circle r="32" fill="var(--accent)"/><circle r="6"/>',
  moon:'<path d="M46-79A88 88 0 1 0 82 43Q-49 61 46-79"/><path d="m43-45 8 19 18 5-18 7-8 20-6-20-19-7 19-5Z" fill="white"/>',
  sun:'<circle r="54"/><path d="M0-62V-93M0 62V93M62 0H93M-62 0H-93M45 45 68 68M-45 45-68 68M45-45 68-68M-45-45-68-68" fill="none" stroke="currentColor" stroke-width="9"/>',
  book:'<path d="M-83-60Q-38-72 0-48Q38-72 83-60V62Q40 52 0 74Q-40 52-83 62Z"/><path d="M0-45V64M-69-30Q-45-36-16-22M-69-6Q-45-12-16 2M17-22Q48-36 67-30M17 3Q48-12 67-6M17 27Q48 12 67 18" stroke="white" fill="none" stroke-width="5"/>',
  pen:'<path d="m-71 76 16-61L38-78Q67-95 80-63L-10 42Z"/><path d="m-63 66 16-43 26 19Z" fill="white"/><path d="M-34 70H77M30-58 61-28" stroke="currentColor" stroke-width="8"/><path d="M-33 13 48-69" stroke="white" stroke-width="5"/>',
  rose:'<path d="M0 78V-20M0 68Q60 57 70 13 8 14 0 68M0 52Q-60 51-69 7-14 3 0 52" stroke="currentColor" stroke-width="8"/><path d="M0 24C-93 5-85-80-32-66Q0-107 32-66C85-80 93 5 0 24"/><path d="M-40-45Q-28-15 0-8Q49-64 61-48" stroke="var(--accent)" stroke-width="8" fill="none"/>',
  mask:'<path d="M-77-68Q0-36 77-68Q84 47 0 87Q-84 47-77-68"/><path d="M-58-20Q-21-26-12 1Q-53 4-58-20M58-20Q21-26 12 1Q53 4 58-20M-43 17Q0 41 43 17Q0 87-43 17" fill="var(--accent)"/>',
  bowl:'<path d="M-91-6Q-79 74 0 74T91-6Z"/><ellipse cy="-6" rx="91" ry="24"/><ellipse cy="-9" rx="77" ry="13" fill="white"/><path d="m-2-9 68-62q27-18 28 8L24-4Z"/><path d="M-58 28Q0 54 58 28" stroke="var(--accent)" stroke-width="6" fill="none"/>',
  cat:'<path d="m-74-7 4-76 44 31q26-7 52 0l44-31 4 76Q88 66 0 69Q-88 66-74-7"/><path d="M-57-14Q-20-22-13 9Q-57 14-57-14M57-14Q20-22 13 9Q57 14 57-14" fill="#d5fb63"/><path d="M-33-13V10M33-13V10" stroke="currentColor" stroke-width="7"/><path d="M-9 25H9L0 34Z" fill="white"/>',
  lamp:'<path d="M-23 42Q-21 22-47-10A58 58 0 1 1 47-10Q21 22 23 42Z"/><path d="M-19 56H19M-13 72H13" stroke="currentColor" stroke-width="10"/><path d="M0 33V-5L-24-28M0-5 24-28" stroke="white" fill="none" stroke-width="7"/>',
  clock:'<circle r="84"/><circle r="70" fill="var(--accent)"/><path d="M0-56V0L29 32M-56 0H-48M56 0H48M0 56V48" fill="none" stroke="currentColor" stroke-width="10"/><circle r="9"/>',
  door:'<path fill="none" stroke="currentColor" stroke-width="10" d="M-59 70V-74H49V70M-90 70H90"/><path d="m-59-74 80 22V89L-59 70Z"/><circle cx="6" cy="17" r="6" fill="white"/>',
  box:'<rect x="-78" y="-35" width="156" height="100" rx="6"/><path d="M-78-47Q-71-95 0-88Q71-95 78-47Z"/><path d="M-78-5H78" stroke="var(--accent)" stroke-width="7"/><rect x="-17" y="-22" width="34" height="44" rx="5" fill="#ffe991"/><circle r="6"/>',
  skull:'<path d="M-38 66V40A72 67 0 1 1 38 40V66Z"/><g fill="var(--accent)"><circle cx="-30" r="21"/><circle cx="30" r="21"/><path d="M-9 35H9L0 18Z"/></g><path d="M0 52V70M-19 52V70M19 52V70" stroke="white" stroke-width="6"/>',
  robot:'<rect x="-80" y="-54" width="160" height="124" rx="20"/><circle cy="-79" r="12"/><path d="M0-50V-81" stroke="currentColor" stroke-width="9"/><g fill="var(--accent)"><circle cx="-36" cy="-7" r="18"/><circle cx="36" cy="-7" r="18"/><rect x="-30" y="33" width="60" height="8" rx="4"/></g>',
  car:'<path d="M-93 41V-5L-56-15-23-55H45L70-12 93-3V41Z"/><circle cx="-51" cy="42" r="24"/><circle cx="55" cy="42" r="24"/><path d="M-40-15-17-44H6V-15ZM17-15V-44H39L54-15Z" fill="white"/><g fill="var(--accent)"><circle cx="-51" cy="42" r="12"/><circle cx="55" cy="42" r="12"/></g>'
}
function symbol(key,cls='art'){
  return '<svg class="'+cls+'" aria-hidden="true" viewBox="-110 -110 220 220"><g fill="currentColor" color="#191723" stroke-linecap="round">'+art[key]+'</g></svg>'
}
function palette(card){
  const n=zakulisiCards.indexOf(card)
  return '--primary:'+colors[n%6]+';--accent:'+colors[(n+2)%6]
}
function poster(card){
  const src=zakulisiMedia[card.art]?.[0]
  return '<div class="cover">'+symbol(art[card.art]?card.art:icons[card.topic])+
    (src?'<img loading="lazy" decoding="async" alt="" src="'+src+'">':'')+
    '<span class="date">'+escapeText(card.date)+'</span><h3>'+escapeText(card.title)+'</h3></div>'
}
function credit(card){
  const info=zakulisiMedia[card.art]
  if(!info)return ''
  const [,author,license,url]=info
  const link=license.match(/^CC (BY(?:-SA)?) ([0-9.]+)/)
  return '<details class="credit"><summary>Zdroj fotografie</summary><a target="_blank" rel="noopener" href="'+escapeText(url)+'">'+escapeText(author)+'</a> · '+
    (link?'<a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/'+link[1].toLowerCase()+'/'+link[2]+'/">'+license+'</a>':escapeText(license))+' · ořez pro kartu</details>'
}
const shapes=['▲','◆','●','■']
const paints=['#bf2449','#225ac8','#a85a00','#08715f']
function choices(opts,answer=null){
  return opts.map((option,i)=>{
    const correct=answer&&option===answer.right,wrong=answer&&!correct&&option===answer.choice
    const mark=correct?'✓':wrong?'×':shapes[i]
    return '<button data-do="choose" data-value="'+i+'" style="--tile:'+paints[i]+'" class="'+(correct?'right':wrong?'wrong':'')+'" '+(answer?'disabled':'')+'><span class="shape" aria-hidden="true">'+mark+'</span>'+escapeText(option)+'</button>'
  }).join('')
}
function post(card,saved){
  return '<article style="'+palette(card)+'" data-id="'+card.id+'"><div class="by">'+symbol(icons[card.topic],'avatar')+'<b>'+topics[card.topic]+'</b><small>Fermata</small></div>'+
    poster(card)+'<div class="body"><div class="actions"><button class="save" data-do="save" aria-pressed="'+saved.has(card.id)+'">'+heart+'<span>'+(saved.has(card.id)?'Uloženo':'Uložit')+'</span></button>'+
    '<button class="ask" data-do="ask" aria-expanded="false">Zkusit otázku ↓</button></div><p>'+escapeText(card.text)+'</p><div class="mini" hidden></div>'+credit(card)+'</div></article>'
}

function initWall(){
  const $=id=>document.getElementById(id)
  const posts=$('posts'),modal=$('overlay'),more=$('more')
  const miniQuizzes=new WeakMap()
  let filter='mix',saved=new Set(),deck=[],batchBusy=false,lastTap=null,toastTimer
  let panel='',story,game,quizTopic='mix',timed=true,interval,deadline,pausedAt
  try{
    const list=JSON.parse(localStorage.getItem(bookmarkKey)||'[]')
    if(Array.isArray(list))saved=new Set(list.filter(id=>records.has(id)))
  }catch{}
  // No network requirement for illustrations. Switch to photos only once decoded.
  document.addEventListener('load',event=>{
    if(event.target.matches?.('.cover img'))event.target.parentElement.classList.add('photo')
  },true)
  function toast(text){
    clearTimeout(toastTimer)
    $('notice').textContent=text
    toastTimer=setTimeout(()=>{$('notice').textContent=''},2000)
  }
  $('stories').innerHTML=Object.keys(timelines).map(key=>
    '<button data-do="story" data-value="'+key+'" style="'+palette(records.get(timelines[key][1]))+'"><span>'+symbol(icons[key])+'</span>'+topics[key]+'</button>'
  ).join('')
  function tabs(){
    $('topics').innerHTML=Object.keys(topics).map(key=>'<button data-do="filter" data-value="'+key+'" aria-pressed="'+(key===filter)+'" '+
      (key==='saved'?'class="liked" aria-label="Uložené příspěvky ('+saved.size+')"':'')+'>'+
      (key==='saved'?heart+'<span>Uložené</span> '+saved.size:topics[key])+'</button>').join('')
  }
  function empty(){
    posts.innerHTML='<div class="empty"><h2>Zatím tu nic není</h2><p class="note">Klepni na srdíčko u příspěvku nebo dvakrát na jeho obrázek. Najdeš ho pak tady na tomto zařízení.</p><button data-do="filter" data-value="mix">Na zeď</button></div>'
  }
  function save(node,onlyAdd=false){
    const id=node.dataset.id
    if(onlyAdd&&saved.has(id))return
    if(saved.has(id))saved.delete(id)
    else saved.add(id)
    let msg=saved.has(id)?'Uloženo v tomto zařízení':'Odebráno z uložených'
    try{localStorage.setItem(bookmarkKey,JSON.stringify([...saved]))}
    catch{msg='Úložiště není dostupné. Změna platí do zavření stránky.'}
    posts.querySelectorAll('article[data-id="'+id+'"]').forEach(article=>{
      if(filter==='saved'&&!saved.has(id))article.remove()
      else{
        const btn=article.querySelector('.save')
        btn.setAttribute('aria-pressed',String(saved.has(id)))
        btn.querySelector('span').textContent=saved.has(id)?'Uloženo':'Uložit'
      }
    })
    if(filter==='saved'&&!saved.size)empty()
    tabs()
    toast(msg)
  }
  function append(){
    if(batchBusy||filter==='saved')return
    batchBusy=true
    const batch=[]
    while(batch.length<6){
      if(!deck.length)deck=cycle(filter,batch.at(-1)?.id||posts.lastElementChild?.dataset.id)
      batch.push(deck.shift())
    }
    posts.insertAdjacentHTML('beforeend',batch.map(c=>post(c,saved)).join(''))
    // Bound the DOM on long sessions. Preserve the visible card when recycling older posts.
    if(posts.children.length>72&&posts.children[11].getBoundingClientRect().bottom<0){
      const anchor=posts.children[12],before=anchor.getBoundingClientRect().top
      for(let i=0;i<12;i++)posts.firstElementChild.remove()
      window.scrollBy(0,anchor.getBoundingClientRect().top-before)
    }
    batchBusy=false
  }
  function feed(key){
    filter=key
    tabs()
    deck=[]
    posts.replaceChildren()
    window.scrollTo(0,0)
    more.hidden=key==='saved'
    if(key!=='saved')append()
    else if(!saved.size)empty()
    else posts.innerHTML=cardsFor(key,saved).map(c=>post(c,saved)).join('')
  }
  feed('mix')
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      if(entries[0].isIntersecting&&!modal.open)append()
    },{rootMargin:'700px 0px'}).observe(more)
  }else window.addEventListener('scroll',()=>{
    if(!modal.open&&more.getBoundingClientRect().top<innerHeight+500)append()
  },{passive:true})
  function mini(node,choice){
    const card=records.get(node.dataset.id),button=node.querySelector('.ask'),box=node.querySelector('.mini')
    const state=miniQuizzes.get(node)||{options:shuffle(card.answers)}
    miniQuizzes.set(node,state)
    if(choice===undefined){
      box.hidden=!box.hidden
      button.setAttribute('aria-expanded',String(!box.hidden))
      button.textContent=box.hidden?'Zkusit otázku ↓':'Skrýt otázku ↑'
      node.querySelector('.body>p').hidden=!box.hidden
      if(box.hidden)return
    }else if(!state.answer)state.answer={right:card.answers[0],choice:state.options[choice]}
    const a=state.answer
    box.innerHTML='<h3>'+escapeText(card.question)+'</h3><div class="answerGrid">'+choices(state.options,a)+'</div>'+
      (a?'<div role="status">'+(a.right===a.choice?'Správně!':'Správná odpověď je „'+escapeText(a.right)+'“.')+'<p>'+escapeText(card.text)+'</p></div>':'')
    box.scrollIntoView({block:'nearest'})
  }
  const closeButton='<button class="close" data-do="close" aria-label="Zavřít">×</button>'
  function draw(name,content){
    panel=name
    modal.innerHTML='<div class="wrap">'+content+'</div>'
    if(!modal.open)modal.showModal()
    modal.scrollTop=0
    const focus=modal.querySelector('#modalTitle')
    focus.tabIndex=-1
    focus.focus({preventScroll:true})
  }
  function stop(){
    clearInterval(interval)
    interval=null
    pausedAt=null
  }
  function close(){
    stop()
    panel=''
    game=null
    modal.close()
  }
  modal.addEventListener('cancel',e=>{e.preventDefault();close()})
  function slides(index){
    const list=timelines[story.topic],card=records.get(list[index])
    if(!card)return
    story.at=index
    draw('story','<div class="dialogBar"><span>'+topics[story.topic]+' · '+(index+1)+' / '+list.length+'</span>'+closeButton+'</div>'+
      '<div class="pips">'+list.map((_,i)=>'<i class="'+(i<=index?'on':'')+'"></i>').join('')+'</div>'+
      '<div class="slide" style="'+palette(card)+'" id="modalTitle">'+poster(card)+'</div><p>'+escapeText(card.text)+'</p>'+credit(card)+
      '<div class="split"><button data-do="prev" class="ghost" '+(!index?'disabled':'')+'>← Zpět</button>'+
      (index+1===list.length?'<button class="lime" data-do="storyQuiz">Kvíz na téma ↗</button>':'<button class="lime" data-do="next">Další →</button>')+'</div>')
  }
  let touch
  modal.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true})
  modal.addEventListener('touchend',e=>{
    if(panel!=='story'||!touch)return
    const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY
    if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*1.6)slides(story.at+(x>0?-1:1))
    touch=null
  },{passive:true})
  function setup(){
    stop()
    game=null
    const opts=['mix',...Object.keys(timelines)]
    draw('setup','<div class="dialogBar">KVÍZ · 10 OTÁZEK'+closeButton+'</div><h2 id="modalTitle">Co si dáš?</h2>'+
      '<div class="picker">'+opts.map(k=>'<button data-do="pool" data-value="'+k+'" aria-pressed="'+(k===quizTopic)+'">'+topics[k]+'</button>').join('')+'</div>'+
      '<b>Tempo hry</b><div class="picker"><button data-do="timed" data-value="yes" aria-pressed="'+timed+'">20 s na otázku</button><button data-do="timed" data-value="no" aria-pressed="'+!timed+'">Bez času</button></div>'+
      '<p>'+(timed?'Za správnou odpověď získáš 500 až 1 000 bodů podle rychlosti.':'Za správnou odpověď získáš 1 000 bodů. Času máš, kolik chceš.')+'</p>'+
      '<p class="note">Klepni na jednu ze čtyř odpovědí nebo stiskni 1 až 4. Body zůstanou jen v tomto kole. Plán ani balíčky se nemění.</p><button class="lime full" data-do="start">Jdeme na to →</button>')
  }
  function play(cards){
    game=startRound(cards,timed)
    ask()
  }
  function ask(){
    stop()
    const {card,options}=game.questions[game.index]
    game.answer=null
    draw('question','<div class="dialogBar"><span>'+topics[card.topic]+' · '+(game.index+1)+' / '+game.questions.length+'</span>'+closeButton+'</div>'+
      (game.timed?'<div class="timer"><i id="timebar"></i></div>':'')+
      '<div class="split"><span id="seconds">'+(game.timed?seconds+' s':'Bez času')+'</span><b id="roundPoints">'+game.points.toLocaleString('cs-CZ')+' bodů</b></div>'+
      '<h2 id="modalTitle">'+escapeText(card.question)+'</h2><div class="game answerGrid" id="grid">'+choices(options)+'</div><div id="feedback" aria-live="polite"></div>')
    if(game.timed){
      deadline=performance.now()+seconds*1000
      interval=setInterval(tick,80)
    }
  }
  const remaining=()=>game.timed?(deadline-performance.now())/1000:seconds
  function tick(){
    if(panel!=='question'||pausedAt!=null)return
    const left=Math.max(0,remaining())
    $('seconds').textContent=Math.ceil(left)+' s'
    $('timebar').style.transform='scaleX('+left/seconds+')'
    if(!left)answer(-1)
  }
  document.addEventListener('visibilitychange',()=>{
    if(panel!=='question'||!game.timed)return
    if(document.hidden)pausedAt=performance.now()
    else if(pausedAt!=null){deadline+=performance.now()-pausedAt;pausedAt=null}
  })
  function answer(i){
    if(panel!=='question'||pausedAt!=null)return
    const {card,options}=game.questions[game.index]
    if(!answerRound(game,options[i],remaining()))return
    stop()
    panel='answer'
    $('roundPoints').textContent=game.points.toLocaleString('cs-CZ')+' bodů'
    const a=game.answer
    $('grid').innerHTML=choices(options,{...a,right:card.answers[0]})
    const verdict=a.correct?'Správně! +'+a.points+' bodů':(a.timedOut?'Čas vypršel. Správně je ':'Správně je ')+escapeText(card.answers[0])
    $('feedback').innerHTML='<div class="reply"><strong>'+verdict+'</strong><p>'+escapeText(card.text)+'</p></div><div class="split"><b>Série '+game.streak+'</b><button class="lime" data-do="advance">'+(game.index+1===game.questions.length?'Výsledek':'Další')+' →</button></div>'
    const next=modal.querySelector('[data-do="advance"]')
    next.focus({preventScroll:true})
    next.scrollIntoView({block:'nearest'})
  }
  function recap(){
    const total=game.questions.length
    draw('result','<div class="dialogBar">KONEC KOLA'+closeButton+'</div><div class="score">'+(total-game.misses.length)+' / '+total+'</div><h2 id="modalTitle">'+(game.misses.length?'Kolo je za tebou!':'Všechno správně!')+'</h2>'+
      '<p>'+game.points.toLocaleString('cs-CZ')+' bodů · nejdelší série '+game.longest+'</p><p class="note">Výsledek je jen pro tebe. Do hodnocení se neukládá.</p>'+
      (game.misses.length?'<button class="lime full" data-do="retry">Zopakovat chyby ('+game.misses.length+')</button>':'')+
      '<div class="split" style="margin-top:15px"><button data-do="close" class="ghost">Zpět na zeď</button><button data-do="play">Nová hra ↗</button></div>')
  }
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
    if(panel==='story'&&['ArrowLeft','ArrowRight'].includes(e.key))slides(story.at+(e.key==='ArrowRight'?1:-1))
    if(panel==='question'&&/^[1-4]$/.test(e.key))answer(Number(e.key)-1)
  })
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-do]')
    const node=e.target.closest('article')
    if(!button){
      if(node&&e.target.closest('.cover')){
        const now=performance.now()
        if(lastTap?.node===node&&now-lastTap.at<360){save(node,true);lastTap=null}
        else lastTap={node,at:now}
      }
      return
    }
    if(button.disabled)return
    const value=button.dataset.value
    switch(button.dataset.do){
      case 'filter':return feed(value)
      case 'more':return append()
      case 'save':return save(node)
      case 'ask':return mini(node)
      case 'story':story={topic:value};return slides(0)
      case 'prev':return slides(story.at-1)
      case 'next':return slides(story.at+1)
      case 'storyQuiz':quizTopic=story.topic;return setup()
      case 'play':if(!modal.open)quizTopic=filter==='saved'?'mix':filter;return setup()
      case 'pool':quizTopic=value;return setup()
      case 'timed':timed=value==='yes';return setup()
      case 'start':return play(cycle(quizTopic).slice(0,roundSize))
      case 'choose':return node?mini(node,+value):answer(+value)
      case 'advance':
        if(panel==='answer')return ++game.index<game.questions.length?ask():recap()
        return
      case 'retry':return play(shuffle(game.misses))
      case 'close':return close()
    }
  })
  if(location.hash==='#kviz')setup()
}
if(typeof document!=='undefined')initWall()
