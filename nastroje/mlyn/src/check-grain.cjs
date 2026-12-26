const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 const errors=[]
 try{
 for(let small of [false,true]){
 const p=await b.newPage({viewport:small?{width:390,height:844}:{width:1400,height:868},hasTouch:small,isMobile:small})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,480))})
 await p.goto(pathToFileURL('build/test.html').href)
 await p.waitForFunction(()=>window.engine?.parts?.root&&document.querySelector('#loading.done'))
 const click=sel=>small?p.tap(sel):p.click(sel)
 const state=()=>p.evaluate(()=>readView())
 const dir='build/grainUI'+(small?'M':'D')
 fs.mkdirSync(dir,{recursive:true})
 const shot=i=>p.screenshot({path:dir+'/'+i+'.jpg',type:'jpeg',quality:90})
 await p.waitForTimeout(600)
 await shot(0)
 await click('#milling')
 for(let i=1;i<=15;i++){
   await p.waitForTimeout(164)
   const {stage,counts,pos}=await state()
   assert.equal(stage,i-1);assert(counts.some(v=>v>100))
   if(i!==5&&i!==8||!small)await shot(i)
   if(i<15)small?await click('#stepNext'):await p.keyboard.press('ArrowRight')
 }
 await click('#stepNext');await click('#continueStory')
 assert((await state()).auto)
 if(!small){await p.waitForFunction(()=>readView().stage===1,null,{timeout:28000})}
 await click('#continueStory');assert(!(await state()).auto)
 await click('#endStory');assert.equal((await state()).stage,-1)
 if(small){
  await click('#help');await click('#staff')
  assert.equal((await state()).stage,10)
  const waitStep=n=>p.waitForFunction(n=>readView().stage===n,n,{timeout:42000})
  await waitStep(11)
  const start=(await state()).yaw
  await p.waitForFunction(()=>readView().clock%14>4.33)
  await shot('walk')
  await p.waitForFunction(()=>readView().clock%14>5.56)
  assert((await state()).yaw<start-.38)
  await waitStep(12)
  await p.waitForFunction(()=>readView().clock%14>8.35)
  await shot('dial')
  await waitStep(13)
  await p.waitForFunction(()=>readView().clock%14<1.6)
  await shot('cart')
  await waitStep(14)
  await p.waitForFunction(()=>!readView().auto)
  await click('#endStory')
 }
 if(!small){
  await p.keyboard.press('f');await p.keyboard.press('ArrowLeft');assert.equal((await state()).stage,14)
  await p.keyboard.press('z')
  await p.keyboard.press('p');await p.waitForFunction(()=>readView().rpm===0)
  const frozen=await state()
  assert(frozen.counts[0]<4000,'Flow should stop, leaving loaded cups and hoppers')
  await p.waitForTimeout(300)
  assert.equal((await state()).clock,frozen.clock)
  await p.keyboard.press('p');await p.waitForFunction(()=>readView().rpm===1)
  await p.keyboard.press('f');assert.equal((await state()).stage,-1)
  await p.keyboard.press('l');assert.equal((await state()).stage,10);assert((await state()).auto)
  await p.keyboard.press('f')
  await p.evaluate(()=>{for(let t=0;t<28;t+=.135){for(let y of [0,3.1208,6.0348]){
   engine.parts.mixer.setTime(t)
   engine.parts.grist.update(t,1,{x:0,y,z:0})
  }}})
 }
 console.log(small?'mobile':'desktop','15 steps and playback OK')
 await p.close()
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
