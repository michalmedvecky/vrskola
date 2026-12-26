import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const read=f=>fs.readFileSync(f,'utf8')
const esbuild=process.env.ESBUILD||fs.existsSync('node_modules/.bin/esbuild')&&'node_modules/.bin/esbuild'||'../node_modules/@esbuild/darwin-arm64/bin/esbuild'
execFileSync(esbuild,['src/viewer.js','--bundle','--minify','--target=es2020','--legal-comments=inline','--outfile=build/viewer.js'])
const base64=file=>fs.readFileSync(file).toString('base64')
// Publish only coding tables and image scans. Drop APP/COM segments (including
// GPS, thumbnails, vendor tags, profiles) and anything after the JPEG end marker.
// Keep the original file and compressed pixels unchanged.
function jpeg(name){
 const bytes=fs.readFileSync('reference/'+name+'.jpg')
 if(bytes.readUInt16BE(0)!==0xffd8)throw Error('Missing JPEG header: '+name)
 const parts=[bytes.subarray(0,2)]
 let p=2
 while(p<bytes.length){
  if(bytes[p]!==0xff)throw Error('Bad JPEG marker: '+name)
  while(bytes[p+1]===0xff)p++
  const marker=bytes[p+1]
  if(marker===0xd9){
   parts.push(bytes.subarray(p,p+2))
   return 'data:image/jpeg;base64,'+Buffer.concat(parts).toString('base64')
  }
  const size=bytes.readUInt16BE(p+2)
  if(size<2||p+2+size>bytes.length)throw Error('Bad JPEG segment: '+name)
  let end=p+2+size
  if(marker===0xda){
   // Byte stuffing and restart markers belong to the compressed scan.
   while((end=bytes.indexOf(0xff,end))>=0){
    const tag=bytes[end+1]
    if(tag!==0&&(tag<0xd0||tag>0xd7))break
    end+=2
   }
   if(end<0)throw Error('Truncated image: '+name)
  }
  if(!(marker>=0xe0&&marker<=0xef||marker===0xfe))parts.push(bytes.subarray(p,end))
  p=end
 }
 throw Error('Missing JPEG end: '+name)
}
const power=JSON.parse(read('build/power.json'))
const data={
 sheet:read('dist/Pracovni-list.html'), voice:'data:audio/mpeg;base64,'+base64('reference/audio/vyklad.mp3'),
 flightVoice:'data:audio/mpeg;base64,'+base64('reference/audio/prelet.mp3'),
 radiance:base64('build/radiance.gz'),
 rev:Object.fromEntries(power.nodes.map(o=>[o.name,o.turns])),
 belts:power.links.filter(l=>l.type==='belt').map(l=>l.length/l.speed),
 sounds:['stream','wheel','rollers'].map(n=>base64('build/audio/'+n+'-loop.wav')),
 lamps:JSON.parse(read('build/lamps.json')),
 painting:jpeg('obraz'),
 plan:'data:image/png;base64,'+base64('dist/Plan.png'),
 trees:JSON.parse(read('build/trees.json')),
 blocks:JSON.parse(read('build/blocks.json')),
 model:base64('build/model.gz'),
 photos:Array.from({length:42},(_,i)=>jpeg(String(i+1).padStart(2,'0')))
}
fs.writeFileSync('dist/index.html',read('src/page.html').replace('__DATA__',()=>JSON.stringify(data)).replace('__CODE__',()=>read('build/viewer.js').replaceAll('</script','<\\/script')))
if(process.argv.includes('test')){
 const testSource=read('src/viewer.js').replaceAll("from './","from '../src/")
 fs.writeFileSync('build/test.js',testSource+`
 window.guide=lesson;window.setHour=setHour
 window.inspectMill=({id,custom,angle=0,tilt,fov=78,t=1,cut=-1})=>{
   renderer.setAnimationLoop(null);goto(id-1)
   if(custom)[pos.x,pos.y,pos.z,yaw,pitch]=custom
   grainFlow.setCut(cut)
   yaw+=angle;pitch=tilt??pitch
   clock=t;speed=flow=1;hydro.time.value=t;advance(0)
   rig.position.set(pos.x,pos.y,pos.z);rig.rotation.y=-yaw;cam.rotation.set(pitch,0,0);cam.position.set(0,1.62,0)
   windowFx.visible=pos.x<12&&pos.z<5.35
   cam.fov=fov;cam.updateProjectionMatrix();nature?.(cam);renderer.render(scene,cam)
   return canvas.toDataURL('image/jpeg',.92).split(',')[1]
 }
 window.tourFrame=(i,t,clockTime,render=true)=>{
   renderer.setAnimationLoop(null)
   const shots={301:[-2.092,3.1208,1.16,-2.066,-.248,58],302:[-2.057,3.1208,-2.321,.866,-.205,65]}
   if(i===201)clockTime+=5.414
   else if(i===304)i=201
   else if(i===305){clockTime+=2.91;i=211}
   else if(i===302||i>=211&&i<=214)clockTime+=2
   clockTime%=28
   if(shots[i]){goto(0);[pos.x,pos.y,pos.z,yaw,pitch]=shots[i]}
   else if(i>=201){visitStage(i-201)}else if(i>=101){const {id,pose}=stations[i-101];goto(id-1);[pos.x,pos.y,pos.z,yaw,pitch]=pose}else goto(i-1)
   const f=t*t*(3-2*t)
   if(i>=201){pos.x+=Math.sin(yaw)*.065*f;pos.z-=Math.cos(yaw)*.065*f;yaw+=.028*(f-.5)}
   else if(i>=101){pos.x+=Math.sin(yaw)*.12*f;pos.z-=Math.cos(yaw)*.12*f;yaw+=.052*(f-.5)}
   if(i===301)yaw+=.195*f
   if(i===212)yaw=3.74-1.42*f
   if(i===214)yaw=1.62+.748*(1-(1-Math.min(1,t*1.41))**2)
   if(i===22){pos.x-=.51*f;pos.z+=.613*f;yaw+=.088*f;pitch-=.026*f}
   if(i===10){pos.x-=.84*f;pos.z-=.64*f;pitch=-.315+.137*f;yaw=-.48+.134*f}
   if(i===1){pos.x-=.77*f;pos.z-=.919*f;yaw+=.22*f;pitch=-.106}
   if(i===21){pos.x+=.598*f;pos.z-=.221*f;yaw-=.169*f;pitch=-.136}
   if(i===16){pos.x+=.107*f;pos.z-=.57*f;yaw=-.132+.038*f;pitch=-.114}
   clock=clockTime;speed=flow=1;hydro.time.value=clockTime
   if(!render){sound.update(pos,yaw,pitch,1.62,1,1,clock);return}
   advance(0);rig.position.set(pos.x,pos.y,pos.z);rig.rotation.y=-yaw;cam.rotation.set(pitch,0,0);cam.position.set(0,1.62,0)
   windowFx.visible=pos.x<12&&pos.z<5.35
   cam.fov=shots[i]?shots[i][5]:i>=201?grainTour[i-201].fov:i===10?58:i===103?74:i===113?58:67;cam.updateProjectionMatrix()
   nature?.(cam);renderer.render(scene,cam)
   return canvas.toDataURL('image/jpeg',.945).split(',')[1]
 }
 window.overview=(x,y,z,look,tilt)=>{pos={x,y,z};yaw=look;pitch=tilt;scene.fog.density=.007;scene.traverse(o=>{if(o.isMesh&&['twig','woods'].includes(o.material.map?.name))o.visible=false});needsRender=true;document.body.classList.add('clean')}
 window.engine={sound,parts:sceneParts,stop:toggleMotor,go:goto,step:advance}
 window.readView=()=>({flying:!!home,airView,pitch,xrTitles:xrTitles.visible,hour,stage,auto,counts:grainFlow.counts(),pos,rpm:speed,flow,clock,running,sound:sound.active,yaw,selected,eyes:renderer.xr.getCamera().cameras.length,ring:rays[1].circle.visible});
 window.lightTest=v=>{source.fromArray(v).normalize();shadowSun.position.copy(source).multiplyScalar(44);renderer.shadowMap.needsUpdate=true;needsRender=true}`)
 execFileSync(esbuild,['build/test.js','--bundle','--minify','--target=es2020','--outfile=build/test.min.js'])
 fs.writeFileSync('build/test.html',read('src/page.html').replace('__DATA__',()=>JSON.stringify(data)).replace('__CODE__',()=>read('build/test.min.js').replaceAll('</script','<\\/script')))
}
