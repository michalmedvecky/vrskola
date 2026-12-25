const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
 const errors=[]
 const p=await b.newPage({viewport:{width:1072,height:686}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))})
 await p.goto(pathToFileURL('build/test.html').href)
 await p.waitForFunction(()=>window.engine?.parts?.root&&document.querySelector('#loading.done'))
 const shot=async n=>p.screenshot({path:'build/view'+n+'.jpg',type:'jpeg',quality:94})
 const view=()=>p.evaluate(()=>readView())
 const state=()=>p.evaluate(()=>engine.parts.root.children.filter(o=>o.userData.turns).map(o=>[o.name,...o.quaternion.toArray(),...o.position.toArray()]))
 assert.equal((await view()).selected,21)
 const a=await state()
 await p.click('#sound')
 await p.waitForFunction(()=>engine.sound.ctx?.state==='running'&&engine.sound.sources.length>10)
 await p.evaluate(()=>{
  let {ctx,volume}=engine.sound
  let destination=ctx.createMediaStreamDestination()
  volume.connect(destination)
  window.r=new MediaRecorder(destination.stream,{mimeType:'audio/webm;codecs=opus'})
  window.chunks=[]
  r.ondataavailable=e=>chunks.push(e.data)
  r.start()
 })
 await p.waitForTimeout(1700)
 const c=await state()
 const moving=a.filter((row,i)=>row.slice(1).some((n,j)=>Math.abs(n-c[i][1+j])>.000001))
 console.log('moving nodes',moving.length,'of',a.length)
 assert(moving.length===a.length&&a.length>=58&&moving.some(row=>row[0].includes('Vodní')))
 const mix=()=>p.evaluate(()=>engine.sound.sources.map(a=>+a.mix.gain.value.toFixed(3)))
 const atWheel=await mix()
 await p.keyboard.press('1');await p.waitForTimeout(1990)
 const atMill=await mix()
 assert(atWheel[0]>atMill[0]*2)
 assert(atWheel[4]<atMill[4]*.5)
 await p.keyboard.press('7');await p.waitForTimeout(1440)
 const atRoom=await mix()
 console.log('Waterwheel / roller / bedroom levels',atWheel,atMill,atRoom)
 assert(atRoom[4]<atMill[4]*.36)
 const take=await p.evaluate(async()=>{
  await new Promise(resolve=>{r.onstop=resolve;r.stop()})
  return await new Promise(resolve=>{const f=new FileReader();f.onload=()=>resolve(f.result.split(',')[1]);f.readAsDataURL(new Blob(chunks))})
 })
 fs.writeFileSync('build/audio/test-tour.webm',Buffer.from(take,'base64'))
 await p.keyboard.press('k');await p.keyboard.press('p')
 await p.waitForFunction(()=>!readView().rpm&&!readView().flow)
 const gate=()=>p.evaluate(()=>{const n=id=>engine.parts.root.children.find(o=>o.userData.name===id)
  return [n('Vantroky · hradítko').position.y,n('Vantroky · ruční kolo').quaternion.z]})
 const closed=await gate()
 assert(Math.abs(closed[0]+.434)<.00001&&Math.abs(closed[1])>.1)
 const frozen=await state()
 await p.waitForTimeout(670)
 assert.deepEqual(await state(),frozen)
 assert((await mix()).filter((v,i)=>i!==2).every(v=>v<.005))
 await p.keyboard.press('m');await p.keyboard.press('p')
 await p.waitForFunction(()=>readView().rpm===1&&!readView().sound)
 await p.waitForTimeout(300)
 assert(await p.evaluate(()=>engine.sound.volume.gain.value<.003))
 const opened=await gate()
 assert(opened.every(d=>Math.abs(d)<1e-5))
 console.log('Stop, restart, sluice handwheel, mute, keyboard and gain tests OK')
 for(const i of [9,0,1,7,8,16,17,18,21,22]){
  await p.evaluate(i=>engine.go(i===0?9:i-1),i)
  await p.waitForTimeout(350)
  if(i===1||i===0||i===8)await shot('Live'+i)
 }
 for(let [n,...args] of [['Floor',8.4,6.0348,.41,-1.62,-.69],['FloorOther',6.9,6.0348,-.4,-1.42,-.952],['FloorLow',-.35,0,2.14,-.522,-.596]]){
  await p.evaluate(a=>overview(...a),args);await p.waitForTimeout(490);await shot(n)
 }
 const clashes=await p.evaluate(()=>{
  let hits=[]
  engine.parts.root.traverse(o=>{
   if(!o.isMesh||!o.name.includes('Místnosti'))return
   let y=o.geometry.attributes.position,f=o.geometry.index.array
   for(let i=0;i<f.length;i+=3){
    const Y=y.getY(f[i])
    if([0,3.1208,6.0348].some(a=>Math.abs(a-Y)<.00001)&&[1,2].every(j=>Math.abs(y.getY(f[i+j])-Y)<.00001))hits.push(o.name)
   }
  })
  return hits
 })
 assert.equal(clashes.length,0)
 console.log('No partition caps on walking surfaces')
 assert.deepEqual(errors.slice(0,3),[])
 }finally{await b.close()}
})()
