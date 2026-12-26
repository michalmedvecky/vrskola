const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 const errors=[]
 const web=process.argv.find(s=>s.startsWith('http')),folder='build/'+(web?'school':'lesson')
 fs.mkdirSync(folder,{recursive:true})
 try{
 for(const small of [false,true]){
 const p=await b.newPage({viewport:small?{width:390,height:844}:{width:1280,height:800},hasTouch:small,isMobile:small})
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,320))})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,460))})
 const shot=i=>p.screenshot({path:folder+'/'+(small?'m':'')+i+'.jpg',type:'jpeg',quality:90})
 const click=sel=>small?p.tap(sel):p.click(sel)
 await p.goto(web||pathToFileURL('build/test.html').href)
 await p.waitForSelector('#loading.done',{state:'attached',timeout:30000})
 await p.waitForTimeout(600)
 await shot(0)
 for(let i=0;i<3;i++)await click('#daylight')
 await click('#listen')
 await p.waitForFunction(()=>+document.getElementById('chapterSeek').value>1)
 assert(await p.locator('#voiceNotice').isHidden())
 await shot(1)
 await click('#chapterPlay')
 let t=await p.locator('#chapterSeek').inputValue()
 await p.waitForTimeout(350);assert.equal(await p.locator('#chapterSeek').inputValue(),t)
 await click('#chapterVoice');assert.equal(await p.locator('#chapterVoice').getAttribute('aria-pressed'),'false')
 await click('#chapterVoice')
 if(!web&&process.argv.includes('full')&&!small){
   await p.evaluate(()=>{guide.audio.playbackRate=5})
   await click('#chapterPlay')
   for(const [n,k] of [[4,2],[13,3]]){
    await p.waitForSelector('#question:not([hidden])',{timeout:44000})
    assert.equal(await p.evaluate(()=>guide.index),n)
    await click('#answers button:nth-child('+k+')')
    await shot('quiz'+n);await click('#chapterNext')
   }
   await p.waitForFunction(()=>!guide.playing&&guide.index===16,null,{timeout:24000})
   await shot('end');console.log('Complete 17 chapter playback OK')
 }
 for(let i=1;i<17;i++){
  await p.selectOption('#chapterSelect',String(i))
  if(!web)await p.evaluate(i=>{guide.go(i,false,[4,3.8,5.2,3,7.4,5.8,3.04,4,8.5,4.6,4.94,6.42,2.4,7,9.6,3,5][i])},i)
  await p.waitForTimeout(168)
  assert.equal(await p.locator('#chapterSelect').inputValue(),String(i))
  if(!small||[4,6,7,11,12,13,16].includes(i))await shot(i+1)
 }
 await click('#chapterBack')
 assert.equal(await p.locator('#chapterSelect').inputValue(),'15')
 await click('#chapterClose');assert(await p.locator('#lesson').isHidden())
 await p.keyboard.press('v');await p.keyboard.press('ArrowRight')
 assert.equal(await p.locator('#chapterSelect').inputValue(),'1')
 await p.keyboard.press('Escape');assert(await p.locator('#lesson').isHidden())
 console.log('Narration, seek, navigation, mute, keyboard',small?'touch':'desktop','OK')
 await p.close()
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
