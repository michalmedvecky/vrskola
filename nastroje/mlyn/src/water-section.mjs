// A section, not a plan of the unverified conduit. The wheel turns
// clockwise in this view. Only the descending buckets retain water.
export function waterSection(canvas){
 const g=canvas.getContext('2d')
 const tau=2*Math.PI,gold='#ffd394',ivory='#fff0ce',blue='#8ee6f5',oak='#ba9366'
 const wet='#348898',deep='#24515d',rock='#726553',ink='#211d18'
 g.scale(3,3);g.lineJoin=g.lineCap='round'
 function line(color,w,...p){
  g.beginPath();g.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  if(w){g.lineWidth=w;g.strokeStyle=color;g.stroke()}
  else{g.fillStyle=color;g.fill()}
 }
 function circle(x,y,r,color,w=0){
  g.beginPath();g.arc(x,y,r,0,tau)
  if(w){g.lineWidth=w;g.strokeStyle=color;g.stroke()}
  else{g.fillStyle=color;g.fill()}
 }
 function label(x,y,s,c){
  g.font='600 11px system-ui';g.fillStyle=c;g.textAlign='center';g.fillText(s,x,y)
 }
 let frame=-1
 return t=>{
  const n=Math.floor(t*30)
  if(frame===n)return
  frame=n
  g.clearRect(0,0,320,124)
  const head=t>=22.92&&t<32.68,gate=t>=32.68&&t<47.6,turn=t>=47.6&&t<62.56,tail=t>=62.56
  const lift=Math.min(1,Math.max(0,(t-41.15)*.85))
  const flow=Math.min(1,Math.max(0,(t-42.33)/2.25))
  const phase=Math.max(0,t-44.58)*.84
  const full=phase>=Math.PI
  // A cut through the dam, a short gate and a timber flume.
  line('#514638',0,2,63,59,63,82,19,100,19,140,96,169,96,169,115,2,115)
  for(let j=0;j<6;j++)line(rock,1,69+j*12,74+j*4,50+j*12,93+j*4)
  line('#937955',1.7,59,63,82,19,100,19,140,96,169,96)
  line(deep,0,2,26,78,26,59,63,2,63)
  line(wet,0,2,26,78,26,72,37,2,37)
  line(ink,10,57,33,116,36)
  line(wet,6,56,33,116,36)
  for(let i=0;i<4;i++){
   const x=6+14*i+2*Math.sin(i+t)
   line(blue,1,x,42+i%2*4,x+8,42+i%2*4)
  }
  line(blue,1.8,2,26,77,26)
  line(oak,3,111,41,213,47)
  for(let x of [132,162]){
   line(oak,2.4,x,43,x,96)
   line(oak,1.6,x,65,x+14,45)
  }
  line(oak,2,110,39,110,14,124,14,124,40)
  const y=30-lift*14
  line(gate?gold:oak,3,117,6,117,y)
  line(gate?gold:oak,7,117,y,117,y+7)
  line(ivory,1.6,111,6,123,6)
  if(flow>0){
   line(blue,4.7,119,36,119+95*flow,36+5.9*flow)
   for(let j=0;j<4;j++){
    const u=(t*.46+j/4)%1
    if(u<flow)line('#dbf8ff',1,118+91*u,35+5.5*u,121+91*u,35.2+5.5*u)
   }
  }
  const X=204,Y=79,R=31
  // Mill gable and bearing.
  line('#846f55',1.4,164,34,205,5,245,34,238,30,238,98)
  line(oak,1.2,170,30,170,39,238,39)
  line('#91785a',1.2,200,30,200,21,210,21,210,30,200,30)
  circle(X,Y,R-5,ink);circle(X,Y,R,turn?gold:oak,1.6)
  g.save();g.translate(X,Y);g.rotate(phase)
  for(let i=0;i<20;i++){
   const angle=i*tau/20
   g.save();g.rotate(angle)
   const arc=(angle+phase+Math.PI/2)%tau
   if(arc>.1&&arc<Math.min(2.78,phase+.1))line(blue,4.8,27,-3,27,3)
   line(turn?gold:oak,1.5,23,-3,28,-1,31,2)
   if(i%2===0)line(oak,2.2,0,0,23,0)
   g.restore()
  }
  g.restore()
  circle(X,Y,23,oak,2);circle(X,Y,6,oak);circle(X,Y,3.8,ink)
  line(ivory,1.6,X-2*Math.cos(phase),Y-2*Math.sin(phase),X+2*Math.cos(phase),Y+2*Math.sin(phase))
  if(flow===1)line(blue,4,213,42,217,43,221,51)
  if(turn)line(gold,2.1,248,61,248,88,243,82,248,88,253,82)
  // Tailwater and the exit towards the stream.
  line(rock,2.2,168,97,177,119,239,119,317,122)
  line(deep,0,177,112,239,112,317,115,317,121,177,118)
  line(blue,1.6,177,112,239,112,317,115)
  if(full)for(let j=0;j<5;j++){
   const u=(t*.97+j*.2)%1,x=218+u*92
   line(tail?ivory:blue,1.6,x,115+u*3,x+5,115.2+u*3)
   circle(217+4*Math.sin(j+phase),104+7*u,1.25,blue)
  }
  if(head){
   g.setLineDash([3,3]);line(gold,1,5,112,170,112);g.setLineDash([])
   line(gold,1.4,22,29,22,109,18,104,22,109,26,104)
   line(gold,1.4,18,34,22,29,26,34)
   label(44,88,'Spád',gold)
  }
  label(35,17,'Rybník',t<32.68?ivory:oak)
  label(145,27,'Žlab',gate?ivory:oak)
  label(279,54,'Kolo',turn?ivory:oak)
  line(oak,1,238,65,257,50,262,50)
  label(281,102,'Odtok',tail?ivory:oak)
  if(tail)line(gold,1.7,299,110,315,110,311,106)
 }
}
