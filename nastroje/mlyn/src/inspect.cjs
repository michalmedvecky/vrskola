const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 let errors=[]
 try{
 const close=process.argv.includes('detail'),p=await b.newPage({viewport:close?{width:912,height:584}:{width:384,height:260}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1060))})
 await p.goto(pathToFileURL('build/test.html').href)
 await p.waitForFunction(()=>window.engine?.parts?.root&&document.querySelector('#loading.done'))
 const extras=[
 [-.02,1.22,3.55,1.57,.29],[-.5,3.12,.68,-1.58,-.06],[.21,4.41,-1.22,1.57,.38],[3.23,6.035,-1.26,-1.57,-.56],
 [8.44,6.035,.52,-1.62,-.69],[5.01,3.12,1.14,1.6,-.13],[8.29,3.12,-.66,3.14,-.38],[5.86,-2.95,-.29,-1.57,.04],
 [4.5,-2.95,.28,-1.57,-.16],[3.04,-2.95,1.28,2.52,-.25],[-1.88,-2.95,.04,.57,-.27],[1.52,-2.95,-.84,-.99,-.2],
 [-4.02,0,-.55,-.33,-.36],[-1.69,0,-.59,.37,-.31],[.67,0,-1.38,-1.03,-.33],[1.1,3.12,-1.94,.11,-.22],
 [3.6,3.12,-2.41,-1.05,-.28],[-1.96,6.035,.69,1.46,-.08],[9.36,-2.95,3.94,-1.16,-.18],[9.1,-2.95,1.06,-2.43,-.26]
 ]
 const staff=[
  [[-2.041,3.1208,-1.934,-1.918,-.269],62,[0,1.3,2.77,4.32,5.575,7.9,10.5,12]],
  [[-2.1,3.1208,-2.253,.859,-.318],61,[6.6,10.9,12.7]],
  [[5.893,0,-1.7,-2.49,-.303],52,[.715,1.75,2.72,4.65]],
  [[6.51,0,1.148,.624,-.22],52,[6.15,7.86,8.85,10.47,12]],
  [[7.13,0,1.16,2.371,-.217],52,[.53,1.36,3.78]],
  [[10.332,0,-1.798,1.57,.013],46,[8]],
  [[7.062,0,1.751,.348,-.176],44,[8.6,11.89]],
  [[2.034,0,-.741,2.413,-.306],56,[14.75,16.75,18.34]]
 ]
 const takes=[
  [[1.63,0,-.44,2.184,-.251],53,[.68,2.4,8.35,14.73]],
  [[5.611,0,-1.062,-2.496,-.27],53,[.65,2.4,8,14.58]],
  [[7.09,0,1.15,2.371,-.217],55,[12.55,13.43,.2,1.3]],
  [[6.33,0,2.79,-.193,-.19],51,[16,17.2,18.3,19.7]],
  [[-2.057,3.1208,-2.321,.866,-.205],65,[11.24,12.67]],
  [[-2.092,3.1208,1.16,-1.39,-.248],58,[.3,2]],
  [[-2.08,3.1208,-1.94,-2.009,-.242],58,[5.8,8.55]],
  [[8.032,0,1.681,.07,-.19],45,[8.99,10.42]]
 ]
 const load=[
  [[-2.092,3.1208,1.16,-2.015,-.27],52,[.28,.701,1.18,1.72]],
  [[-2.08,3.1208,-1.94,-2.009,-.242],55,[4.17,4.73,5.32,7.95]],
  [[-2.057,3.1208,-2.321,.866,-.205],62,[11.59,12.288,13.053,15.284]],
  [[1.63,0,-.44,2.184,-.251],53,[14.63,15.55,16.09,16.34]],
  [[5.611,0,-1.062,-2.496,-.27],53,[.692,1.48,1.973,2.611]],
  [[5.28,0,-2.676,3.068,-.193],45,[17.57,18.34,18.77,19.1]],
  [[8.032,0,1.681,.07,-.19],44,[7.06,8.05,9.689,10.38]],
  [[6.51,0,1.148,.624,-.22],47,[11.14,11.461,12.03,12.541]],
  [[7.09,0,1.15,2.371,-.217],55,[13.475,.53,1.47,1.874]]
 ]
 const list=process.argv.includes('light')?[0,1,2].flatMap(hour=>[22,1,9,10,19,6,5,14,16,8].map(id=>[{hour,id,t:5.72,fov:id===9?48:64}])):process.argv.includes('load')?load.flatMap(([custom,fov,times])=>times.map(t=>[{id:1,custom,fov,t}])):process.argv.includes('takes')?takes.flatMap(([custom,fov,times])=>times.map(t=>[{id:1,custom,fov,t}])):process.argv.includes('staff')?staff.flatMap(([custom,fov,times])=>times.map(t=>[{id:1,custom,fov,t}])):process.argv.includes('grain')?(await import('./grain-tour.mjs')).grainTour.map(({id,pose,fov},i)=>[{id,custom:pose,fov,t:i===10?.73:i===11?4.64:i===12?8.66:i===13?.78:6.11,cut:i}]):process.argv.includes('power')?(await import('./study.mjs')).stations.map(({id,pose})=>[{id,custom:pose,fov:68,t:.434}]):close?extras.map((custom,i)=>[{id:1,custom,fov:67,t:i*.18+.1}]):Array.from({length:22},(_,k)=>[{}, {angle:1.571,tilt:-.14},{angle:3.142,tilt:-.14},{angle:-1.571,tilt:-.14},{tilt:-1.18},{tilt:1.18}].map((v,i)=>({id:k+1,t:1.02+i*.23,...v})))
 const dir='build/'+(process.argv[2]||'audit')
 fs.mkdirSync(dir,{recursive:true})
 for(let [i,row] of list.entries()){
  const data=await p.evaluate(row=>{
    const w=document.createElement('canvas'),s=document.querySelector('canvas:not(#map)')
    w.width=s.width*row.length;w.height=s.height
    const c=w.getContext('2d')
    for(let [i,v] of row.entries()){if(v.hour!==undefined)window.setHour(v.hour);inspectMill(v);c.drawImage(s,i*s.width,0)}
    return w.toDataURL('image/jpeg',.91).split(',')[1]
  },row)
  fs.writeFileSync(dir+'/'+(i+1)+'.jpg',Buffer.from(data,'base64'))
  if(errors.length)throw Error(errors[0])
 }
 console.log(list.length+' sets of views inspected')
 }finally{await b.close()}
})()
