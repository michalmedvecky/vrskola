const fs=require('node:fs'),path=require('node:path')
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../../../web/fermata/index.html'),'utf8')
const mocks=fs.readFileSync(path.join(__dirname,'check.cjs'),'utf8').split('const fs=')[0]
const script=html.split('<script>')[1].split('</script>')[0]
new Function('require',mocks+script+'\n;('+verify.toString()+')()')(require)
function verify(){
 const makePad=(w,h)=>{
  const handles={},status={},ghost={},older={}
  const svg={getBoundingClientRect:()=>({width:w,height:h,left:10,top:32,right:w+10,bottom:h+32}),
    setAttribute(k,v){this[k]=v},setPointerCapture(){},addEventListener(k,f){handles[k]=f},
    querySelector(){return ghost}}
  const pad={isConnected:true,addEventListener(k,f){handles[k]=f},focus(){handles.focus()},
    querySelector:k=>({svg,output:status,small:older})[k]}
  const send=(type,y,x=100,extra={})=>{
   const [,top,,height]=svg.viewBox.split(' ').map(Number)
   handles['pointer'+type]({pointerId:1,button:0,isPrimary:true,clientX:x,clientY:32+(y-top)*h/height,...extra})
  }
  const key=key=>handles.keydown({key,preventDefault(){}})
  return {send,key,pad,svg,status,ghost}
 }
 const snapshotBefore=JSON.stringify(s)
 let ui
 const rootQuery=root.querySelector
 root.querySelector=k=>k==='[data-staff]'?ui.pad:rootQuery(k)
 for(const [w,h] of [[295,280],[660,252]]){
  ui=makePad(w,h)
  click('day:1');click('lesson:2:0')
  assert.match(card().q,/přirozenou a moll/)
  assert.match(root.innerHTML,/data-staff/);assert(!root.innerHTML.includes('letterKeys" open'))
  const {send,key,status,ghost}=ui
  // a, h, c1, d1, e1, f1, g1, a1. Treble E4 is the bottom line at y=95.
  for(const [i,y] of [119,113,107,101,95,89,83,77].entries()){
   send('move',y);assert(ghost.innerHTML.includes('ellipse'))
   if(i===0)assert.equal(status.textContent,'a')
   send('down',y+6,115,{pointerType:'touch'})
   send('move',y,115,{pointerType:'touch'})
   send('up',y,115,{pointerType:'touch'})
   assert.equal(draft.notes.length,i+1)
  }
  assert.equal(draft.notes.map(n=>n.note).join(' '),'a0 h0 c1 d1 e1 f1 g1 a1')
  draft.fields=[0];assert.equal(evaluateLesson(card(),draft).score,100)
  click('clear')
  for(const [y,note] of [[149,'c0'],[29,'h2'],[47,'f2'],[95,'e1']]){
   send('down',y);send('up',y);assert.equal(draft.notes.at(-1).note,note)
  }
  click('clear')
  send('down',95);send('cancel',95);send('up',95)
  send('down',95);send('up',95,-10)
  send('down',95);send('up',160)
  send('down',95,100,{button:2});send('up',95)
  assert.equal(draft.notes.length,0)
  key('ArrowDown');key('Enter');assert.equal(draft.notes[0].note,'d1')
  click('undo');assert.equal(draft.notes.length,0)
  start(12,true)
  click('acc:1');click('len:0.5');send('down',89);send('up',89)
  assert.deepEqual(draft.notes,[{note:'fis1',len:.5}])
  assert.equal(draft.acc,0);click('line');click('note:_')
  assert(draft.notes[1].bar);assert.equal(draft.notes[2].note,'_')
  start(13,true)
  click('len:2');send('down',77);send('up',77);click('len:1');send('down',53);send('up',53)
  click('line');click('len:2');click('note:_');click('len:1');click('acc:2');send('down',47);send('up',47)
  assert.equal(mark(13,draft).score,100)
  send('down',-1);send('up',-1);assert.equal(draft.notes.at(-1).note,'h1')
 }
 assert.equal(JSON.stringify(s),snapshotBefore)
 console.log('Staff input: a minor, G/F clefs, ledger lines, touch drag, keyboard, accidentals, rhythm, undo, cancellation and grading OK')
}
