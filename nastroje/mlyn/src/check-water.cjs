const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const url=process.argv.find(s=>s.startsWith('http'))||pathToFileURL('build/test.html').href
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 const errors=[]
 try{
 for(const mobile of [false,true]){
  const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1400,height:840},isMobile:mobile,hasTouch:mobile})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,200))})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
  const click=sel=>mobile?p.tap(sel):p.click(sel)
  const shot=async n=>{await p.waitForTimeout(360);await p.screenshot({path:'build/water-'+(mobile?'mobile-':'')+n+'.jpg',quality:94})}
  const playing=()=>p.waitForFunction(()=>waterTrack.currentTime>.25&&!waterTrack.paused&&+waterSeek.value>0)
  const seek=async seconds=>{
   await p.locator('#waterSeek').fill(String(seconds))
   await p.waitForFunction(s=>Math.abs(waterTrack.currentTime-s)<.23&&!waterTrack.seeking,seconds)
  }
  const stopped=async()=>{assert(await p.locator('#waterGuide').isHidden());assert(await p.evaluate(()=>waterTrack.paused))}
  await p.goto(url+'#let')
  await p.waitForSelector('#loading.done',{state:'attached',timeout:110000})
  await p.waitForSelector('#orbit')
  await click('#orbit');await playing()
  assert.equal(await p.locator('#waterChapter option').count(),9)
  assert(await p.locator('#waterWarning').isHidden())
  assert(await p.evaluate(()=>Math.abs(waterTrack.duration-71.2)<.1))
  await click('#waterPlay')
  const t=await p.evaluate(()=>waterTrack.currentTime)
  await p.waitForTimeout(300)
  assert.equal(await p.evaluate(()=>waterTrack.currentTime),t)
  await click('#waterMute')
  assert(await p.evaluate(()=>waterTrack.muted))
  await click('#waterMute')
  assert(await p.evaluate(()=>!waterTrack.muted))
  for(const [s,msg] of [[13,'potok'],[25.5,'Hladina'],[43,'zvednu'],[55,'Váha'],[66,'strouhou']]){
   await seek(s)
   assert((await p.locator('#waterCaption').textContent()).includes(msg))
   await shot(s)
  }
  if(mobile){
   for(const [width,height] of [[320,568],[844,390],[640,360]]){
    await p.setViewportSize({width,height})
    await shot(width)
    assert(await p.evaluate(()=>Array.from(document.querySelectorAll('#waterRow>*')).every(b=>{
     const r=b.getBoundingClientRect()
     return r.x>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
    })))
   }
   await p.setViewportSize({width:390,height:844})
  }
  await p.locator('#waterChapter').selectOption({index:6})
  assert.match(await p.locator('#waterCaption').textContent(),/korečky/)
  await click('#waterPlay');await playing()
  await click('#help')
  assert(await p.evaluate(()=>waterTrack.paused))
  await click('#info .close');await playing()
  await click('#waterWheel');await stopped()
  assert.equal(await p.locator('#where').textContent(),'Vodní kolo')
  await click('#flight');await click('#orbit');await playing()
  await p.keyboard.down('w')
  await p.waitForSelector('#waterGuide',{state:'hidden'})
  await p.keyboard.up('w');await stopped()
  await click('#orbit');await playing()
  await p.keyboard.press('Space')
  assert(await p.evaluate(()=>waterTrack.paused))
  await seek(70.45)
  await p.evaluate(()=>{waterTrack.onended=()=>{window.voiceFinished=true}})
  await p.keyboard.press('Space')
  await p.waitForSelector('#waterGuide',{state:'hidden',timeout:6000});await stopped()
  await p.waitForFunction(()=>window.voiceFinished===true,null,{timeout:1500})
  await click('#orbit');await playing();await click('#orbit');await stopped()
  await p.evaluate(()=>{waterTrack.play=()=>Promise.reject(new Error('playback denied'))})
  await click('#orbit')
  await p.waitForFunction(()=>!waterWarning.hidden&&+waterSeek.value>.15)
  await click('#flight');await stopped()
  console.log(mobile?'Touch':'Desktop','flight voice, captions, seeking, controls, handover, end and fallback OK')
  await p.close()
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
