import * as T from 'three'

// A single stereo surface in tracking space. The headset controls orientation at
// all times. Only refresh the canvas on caption changes or a button press.
export function xrGuide(rig) {
 const canvas=document.createElement('canvas')
 canvas.width=1280;canvas.height=300
 const c=canvas.getContext('2d')
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=false
 map.minFilter=T.LinearFilter
 const plane=new T.Mesh(new T.PlaneGeometry(1.76,.4125),new T.MeshBasicMaterial({
   map,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,fog:false
 }))
 plane.matrixAutoUpdate=false;plane.renderOrder=5000;plane.visible=false
 rig.add(plane)
 const offset=new T.Matrix4().makeRotationX(-.35).setPosition(0,-.619,-1.7)
 let on=true,held=false,last='',intro=0
 function paint(headline,text,hint){
  const key=headline+'|'+text+'|'+hint
  if(last===key)return
  last=key
  c.clearRect(0,0,1280,300)
  c.beginPath();c.roundRect(2,2,1276,296,30)
  c.fillStyle='rgba(29,22,17,.91)';c.fill()
  c.strokeStyle='#bd9867';c.lineWidth=3;c.stroke()
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#ffda98';c.font='bold 38px Georgia, serif'
  c.fillText(headline,640,45,1190)
  c.font='47px system-ui, sans-serif';c.fillStyle='#fff9ed'
  const lines=['']
  for(const word of text.split(' ')){
   const combined=(lines.at(-1)+' '+word).trim()
   if(c.measureText(combined).width>1190)lines.push(word)
   else lines[lines.length-1]=combined
  }
  for(const [i,s] of lines.entries())c.fillText(s,640,144+(i-(lines.length-1)*.5)*53,1190)
  c.font='600 33px system-ui, sans-serif';c.fillStyle='#efcf9b';c.fillText(hint,640,255,1190)
  map.needsUpdate=true
 }
 return {
  enter(){intro=performance.now()+5700;held=false},
  hide(){plane.visible=false;intro=0},
  get visible(){return plane.visible},
  update(matrix,lesson,button,flight){
   if(button&&!held&&lesson.active)on=!on
   held=button
   if(lesson.active)intro=0
   plane.visible=lesson.active?(on||!lesson.playing||lesson.textOnly):performance.now()<intro
   if(!plane.visible)return
   if(lesson.active)paint(...lesson.card())
   else if(flight)paint('Volný let · '+flight,'Levá páčka řídí let, pravá výšku a otáčení.','A a B   pohledy     ·     levý úchop   zpět na zem')
   else paint('Závršský mlýn','Pravý úchop spustí výklad, levý volný let.','A  dále     ·     B  zpět     ·     stisk pravé páčky  titulky')
   plane.matrix.fromArray(matrix).multiply(offset);plane.matrixWorldNeedsUpdate=true
  }
 }
}
