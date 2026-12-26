const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
let browser=await chromium.launch({executablePath:process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),headless:true,args:['--enable-unsafe-swiftshader']})
let errs=[]
try{
const p=await browser.newPage({viewport:{width:1080,height:680}})
p.on('pageerror',e=>{console.error(e);errs.push(e.message)})
p.on('console',m=>{if(m.type()!=='log')console.log(m.text().slice(0,320))})
await p.addInitScript(()=>{
 let sides=['left','right'].map(handedness=>({handedness,targetRaySpace:handedness,gamepad:{axes:[0,0,0,0],buttons:Array.from({length:6},()=>({pressed:false}))}}))
 let frameNo=0;
 WebGL2RenderingContext.prototype.makeXRCompatible=async()=>{};
 const transform=(x,y,z,phi=0)=>({matrix:new Float32Array([1,0,0,0,0,Math.cos(phi),Math.sin(phi),0,0,-Math.sin(phi),Math.cos(phi),0,x,y,z,1])})
 const pose={transform:transform(0,1.64,0),views:['left','right'].map((eye,i)=>({eye,transform:transform(i?.032:-.032,1.64,0),projectionMatrix:new Float32Array([1,0,0,0,0,1,0,0,0,0,-1.001, -1,0,0,-.091,0])}))}
 class Layer{
  constructor(s,gl){this.framebufferWidth=840;this.framebufferHeight=420;this.framebuffer=null}
  getViewport(view){return {x:view.eye==='left'?0:420,y:0,width:420,height:420}}
 }
 Object.defineProperty(globalThis,'XRWebGLLayer',{value:Layer})
 class Session extends EventTarget{
  renderState={};inputSources=sides;visibilityState='visible';enabledFeatures=['local-floor'];
  updateRenderState(o){Object.assign(this.renderState,o)}
  async requestReferenceSpace(type){if(type!=='local-floor')throw Error('ref space');return {type}}
  requestAnimationFrame(fn){return requestAnimationFrame(t=>{
   const frame={session:this,getViewerPose:()=>pose,getPose:hand=>({transform:transform(hand==='left'?-.17:.17,1.13,-.15,-.83)})}
   if(frameNo===0)this.dispatchEvent(Object.assign(new Event('inputsourceschange'),{added:sides,removed:[]}))
   if(window.fire){window.fire=false;this.dispatchEvent(Object.assign(new Event('selectstart'),{inputSource:sides[1],frame}))}
   fn(t,frame);window.tick=++frameNo
  })}
  cancelAnimationFrame(n){cancelAnimationFrame(n)}
  async end(){this.dispatchEvent(new Event('end'))}
 }
 Object.defineProperty(navigator,'xr',{value:{requestSession:async mode=>{if(mode!=='immersive-vr')throw Error('mode');return window.sess=new Session()}}})
})
await p.goto(pathToFileURL('build/test.html').href)
await p.waitForSelector('#loading.done',{state:'attached',timeout:30000})
await p.waitForTimeout(600)
const state=()=>p.evaluate(()=>window.readView())
const frames=async n=>{let done=await p.evaluate(()=>window.tick||0);await p.waitForFunction(t=>window.tick>=t,done+n)}
await p.keyboard.press('1');await p.click('#vr')
await frames(3)
let s=await state()
console.log('Stereo',s);assert.equal(s.eyes,2);assert.equal(s.ring,true)
assert(s.sound)
for(const j of [4,5]){
 const key=j===4?'sound':'running'
 for(const value of [false,true]){
  await p.evaluate(i=>sess.inputSources[0].gamepad.buttons[i].pressed=true,j)
  await frames(3);assert.equal((await state())[key],value)
  await p.evaluate(i=>sess.inputSources[0].gamepad.buttons[i].pressed=false,j);await frames(2)
 }
}
console.log('XR sound and motor X/Y OK')
await p.evaluate(()=>window.fire=true);await frames(2)
let t=await state();console.log('Teleport',t);assert(t.pos.z<s.pos.z-.4)
await p.evaluate(()=>{sess.inputSources[0].gamepad.axes[2]=.87;sess.inputSources[1].gamepad.axes[2]=.91});await frames(4)
let w=await state();assert(Math.abs(w.yaw-t.yaw-Math.PI/6)<.01);assert(w.pos.x>t.pos.x)
await p.evaluate(()=>{sess.inputSources[0].gamepad.axes[2]=0;sess.inputSources[1].gamepad.axes[2]=0;sess.inputSources[1].gamepad.buttons[4].pressed=true});await frames(3)
assert.equal((await state()).selected,w.selected+1)
await p.evaluate(()=>{sess.inputSources[1].gamepad.buttons[4].pressed=false;sess.inputSources[1].gamepad.buttons[5].pressed=true});await frames(2)
assert.equal((await state()).selected,w.selected)
for(const [a,b,step] of [[false,false,-1],[true,true,0],[false,false,0],[true,false,1],[false,false,1],[false,true,0],[false,false,0],[true,true,-1]]){
 await p.evaluate(([a,b])=>{const k=sess.inputSources[1].gamepad.buttons;k[4].pressed=a;k[5].pressed=b},[a,b])
 await frames(3);assert.equal((await state()).stage,step)
}
console.log('XR grain route, A+B, A and B OK')
const press=async (hand,...indices)=>{
 for(const v of [true,false]){
  await p.evaluate(([hand,idx,v])=>{for(const i of [1,3,4,5])sess.inputSources[hand].gamepad.buttons[i].pressed=v&&idx.includes(i)},[hand,indices,v])
  await frames(2)
 }
}
await press(1)
const beforeFlight=await state()
await press(0,1)
const flying=await state()
assert(flying.flying&&!flying.ring)
await p.evaluate(()=>{sess.inputSources[0].gamepad.axes[3]=-1;sess.inputSources[1].gamepad.axes[3]=-1;window.fire=true})
await frames(5)
const raised=await state()
assert(raised.pos.y>flying.pos.y&&raised.pos.z>flying.pos.z)
await p.evaluate(()=>{for(const s of sess.inputSources)s.gamepad.axes[3]=0})
await press(1,4)
assert.equal((await state()).airView,1)
await press(0,1)
assert.deepEqual((await state()).pos,beforeFlight.pos)
assert.equal((await state()).flying,false)
console.log('Stereo flight, throttle, lift, disabled teleport and return OK')
await press(0,3)
assert.equal((await state()).hour,1)
await press(1,1)
assert.equal(await p.evaluate(()=>guide.index),0)
assert.equal((await state()).xrTitles,true)
await press(1,3)
assert.equal((await state()).xrTitles,false)
await press(1,3)
assert.equal((await state()).xrTitles,true)
const gears=require('./vyklad.json')[4]
await p.evaluate(t=>guide.go(4,false,t),gears.end-gears.at)
await frames(2)
assert.match(await p.evaluate(()=>guide.card()[2]),/ověřit odpověď/)
await p.evaluate(()=>guide.go(0))
await press(1,1)
assert.equal(await p.evaluate(()=>guide.playing),false)
await press(1,4)
assert.equal(await p.evaluate(()=>guide.index),1)
await press(1,5)
assert.equal(await p.evaluate(()=>guide.index),0)
await press(1,4,5)
assert.equal(await p.evaluate(()=>guide.active),false)
assert.equal((await state()).hour,1)
console.log('XR daylight, narration, pause and manual advance OK')
await p.evaluate(()=>sess.end())
await p.waitForTimeout(300)
await p.keyboard.press('9')
await p.waitForTimeout(300);assert.equal((await state()).selected,8)
console.log('Movement, snap turn, A/B selection, XR exit and return to 2D OK.')
if(process.argv.includes('lights')){
 await p.keyboard.press('1')
 let i=0;
 for(let vec of [[-.15,.156,1],[-.35,.2,1],[-.6,.14,1],[-.41,.63,-1]]){
  await p.evaluate(vec=>window.lightTest(vec),vec)
  await p.waitForTimeout(580);await p.screenshot({path:'build/viewL'+i+++'.jpg',type:'jpeg',quality:90})
 }
}
await p.setViewportSize({width:1550,height:1030})
 for(const [i,args] of [[1,[21,31,30,-.595,-.72]],[2,[5,39,22,-.26,-1.03]],[3,[29,35,-20,-2.16,-.77]]]){
 await p.evaluate(args=>overview(...args),args);await p.waitForTimeout(550);await p.screenshot({path:'build/viewAbove'+i+'.jpg',type:'jpeg',quality:94})
 }
 assert.deepEqual(errs,[])
}finally{await browser.close()}
})()
