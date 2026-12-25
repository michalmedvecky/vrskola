// Render a short preview directly from the tested offline scene.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 const errors=[]
 try{
 const p=await b.newPage({viewport:process.argv.includes('staff')?{width:1280,height:720}:{width:1024,height:576}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,260))})
 await p.goto(pathToFileURL('build/test.html').href)
 await p.waitForFunction(()=>window.engine?.parts?.root&&document.querySelector('#loading.done'))
 const shots=process.argv.includes('staff')?
  [[301,2.75],[304,5.25],[302,4],[211,2.5],[212,3.5],[213,6.5],[214,3.5]]:
  process.argv.includes('grain')?
  [[201,2.5],[202,2],[203,2],[204,3],[205,2],[206,2],[207,2.5],[208,3],[209,2],[210,2],[305,5]]:
  [[10,2],[101,3],[102,1.5],[103,2.5],[104,1.5],[105,2],[106,2],[107,2],[108,1.5],[109,2],[110,1.5],[111,2],[112,2.5],[113,2]]
 const duration=shots.reduce((t,[,d])=>t+d,0)
 if(duration!==28)throw Error('Expected one motion cycle')
 const fps=24
 fs.mkdirSync('build/film',{recursive:true})
 if(process.argv.includes('mix')){
  await p.click('#sound')
  await p.waitForFunction(()=>engine.sound.ctx?.state==='running'&&engine.sound.sources.length>10)
  const data=await p.evaluate(async shots=>{
   tourFrame(10,0,0,false)
   const {ctx,volume}=engine.sound
   let dest=ctx.createMediaStreamDestination();volume.connect(dest)
   await new Promise(resolve=>setTimeout(resolve,350))
   const r=new MediaRecorder(dest.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:192000}),pieces=[]
   r.ondataavailable=e=>pieces.push(e.data)
   const start=performance.now();r.start()
   await new Promise(resolve=>{
    const timer=setInterval(()=>{
     const now=(performance.now()-start)/1000
     let t=now
     for(let [i,d] of shots){
      if(t<d){tourFrame(i,t/d,now,false);return}
      t-=d
     }
     if(t>.31){clearInterval(timer);r.onstop=resolve;r.stop()}
    },25)
   })
   return await new Promise(resolve=>{const f=new FileReader();f.onload=()=>resolve(f.result.split(',')[1]);f.readAsDataURL(new Blob(pieces))})
  },shots)
  fs.writeFileSync('build/film/track.webm',Buffer.from(data,'base64'))
 }else{
 let n=0
 for(let [i,d] of shots){
  const count=Math.round(d*fps)
  for(let f=0;f<count;f++,n++){
   if(process.argv.includes('test')&&f!==count/2)continue
   const frame=await p.evaluate(params=>tourFrame(...params),[i,f/count,n/fps])
   const fname=process.argv.includes('test')?'build/viewFilm'+i:'build/film/'+String(n).padStart(4,'0')
   fs.writeFileSync(fname+'.jpg',Buffer.from(frame,'base64'))
   if(errors.length)throw Error(errors[0])
  }
  console.log('Shot',i,'through frame',n)
 }
 }
 if(errors.length)throw Error(errors[0])
 }finally{await b.close()}
})()
