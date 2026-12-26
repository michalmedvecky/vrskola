export const wheelCentre=[7.48,-2.445,3.105],radius=1.92,buckets=36
export const outlet=[7.48,-.281,2.939],sawCentre=[2.09,-2.12,-4.21]
const S=[-1,1],{PI,sin,cos}=Math,T=2*PI
export function waterRotor(g,power,d,saw=false){
 const {spin,bearing}=power
 const {mat,tint,old,wood,iron,black,rock,zone,beam,rod,box,face,range}=g
 const [x,y,z]=saw?sawCentre:wheelCentre,R=saw?1.825:radius,H=saw?.36:.325,n=saw?34:buckets
 const zinc=mat('iron',0xffe6bf,1.3),wet=mat('oak',0xffdfc1,.71),oak=mat('oak',0xffdec0,1.38)
 const pt=(a,t,dx=0)=>[x+dx,y+t*sin(a),z+t*cos(a)]
 const arc=(a,b,da,db,r,t,u,v,m)=>{
  const A=pt(a,r,u),B=pt(b,r,u),C=pt(b+db,t,u),D=pt(a+da,t,u)
  const E=pt(a,r,v),F=pt(b,r,v),G=pt(b+db,t,v),V=pt(a+da,t,v)
  for(const q of [[A,B,C,D],[V,G,F,E],[B,F,G,C],[A,D,V,E],[D,C,G,V],[A,E,F,B]])face(q,m)
 }
 spin(d,()=>{
  for(let s of S){
   const X=x+s*(H-(saw?.111:.058)), hub=saw?.097:.153
   rod([X-hub,y,z],[X+hub,y,z],.277,oak,24)
   for(let v of S)rod([X+v*(hub-.057),y,z],[X+v*(hub-.012),y,z],.29,black,24)
   for(let j=0;j<12;j++){
    const a=j*T/12
    beam(pt(a,.19,(H-.061)*s),pt(a,R-.169,(H-.061)*s),.11,.132,tint(oak,range(.76,1.24)))
    const timber=tint(oak,range(.81,1.16))
    for(let k=0;k<6;k++){
     const l=a+k*T/72,r=l+T/72
     arc(l,r,0,0,R-.321,R-.034,s*(H-.102),s*(H-.009),timber)
     arc(l,r,0,0,R-.038,R,s*(H-.108),s*H,black)
    }
    arc(a-.038,a+.038,0,0,R-.355,R-.026,s*(H-.01),s*(H+.013),iron)
    for(let r of [R-.276,R-.092,.225])rod(pt(a,r,(H+.008)*s),pt(a,r,(H+.039)*s),.026,zinc,6)
   }
  }
  for(let j=0;j<n;j++){
   const a=j*T/n,b=(j+1)*T/n
   arc(a,b,0,0,R-.318,R-.281,-H+.076,H-.076,tint(wet,range(.74,1.18)))
   arc(a,a+.018,.025,.025,R-.294,R-.13,-H+.092,H-.092,tint(oak,.87))
   arc(a+.025,a+.043,.057,.057,R-.144,R-.008,-H+.092,H-.092,tint(wet,range(.83,1.52)))
   rod(pt(a+.083,R-.063,-H-.018),pt(a+.083,R-.063,H+.018),.011,zinc,7)
  }
 })
 const low=y-R+.038,lip=y+R+.244,end=z-.166,back=saw?-.85:5.19
 const h=saw?-3.17:-2.95
 const width=saw?.574:.86
 const C=x
 for(let s of S){
  const k=C+s*width
  box(k,(h+low)/2-.17,z,.165,h-low+.53,2*R+.603,rock)
  for(let j=0;j<8;j++)box(k,h+.136,z+(j-3.5)*.546,.188,.115,.541,tint(rock,range(.8,1.16)))
  beam([x+s*(H-.072),lip-.013,end],[x+s*(H-.072),lip+.056,back],.053,.168,old)
  for(let a of [end+.12,back-.32])box(x+s*(H-.044),lip-.029,a,.031,.167,.051,iron)
 }
 box(x,low-.29,z,2*width,.14,4.569,rock)
 zone(saw?'Voda pod pilou':'Voda v lednici')
 box(x,low,z,2*width,.022,2*R+.497,mat('tail'))
 zone(saw?'Pilnice · vodní komora':'Lednice · zděná komora')
 for(let s of S){
  box(x,(low+h)/2,z+s*(R+.252),width*2.15,h-low+.121,.138,rock)
  if(s<0){
   box(x,low+.111,z-R-.168,width*1.35,.235,.034,black)
   for(let j=-5;j<=5;j++)box(x+j*width*.122,low+.135,z-R-.137,.019,.287,.041,iron)
  }
 }
 beam([x,lip-.096,end],[x,lip-.027,back],2*H-.113,.043,wood)
 beam([x,lip,end],[x,lip+.069,back],2*H-.19,.015,mat('sluice'))
 if(saw){
  box(x,lip+.05,back-.033,.642,.217,.092,black)
  bearing(d,1.441,-3.17);bearing(d,2.662,-3.17)
 }else{
  bearing(d,6.574,-2.95);bearing(d,8.386,-2.95)
  // Sloped, covered elbow behind the arch of the courtyard inlet.
  for(let s of S)beam([x+s*.248,lip+.058,back],[7.35+s*.452,.139,5.92],.084,.178,wood)
  beam([x,lip+.069,back],[7.35,.135,5.92],.473,.032,mat('sluice'))
  box(7.46,-1.876,5.323,9.34,2.966,.29,rock)
  box(-4.57,-1.62,5.32,14.91,2.931,.148,rock)
  g.block(x,z,2.21,4.54,-2.95,2.93)
  g.lamps.push([8.11,-.766,1.473,1.31,2.51],[7.329,-1.77,3.916,1.034,2.872])
  for(let j=0;j<17;j++)box(9.809,-2.933,1.006+j*.243,2.48,.036,.238,tint(g.grey,range(.61,1.19)))
  box(7.478,-3.04,.826,2.788,.211,.258,rock)
  box(6.293,-3.087,3.126,.769,.285,4.502,rock)
  box(8.621,-3.084,3.126,.546,.274,4.502,rock)
  box(7.48,-3.081,5.305,2.862,.292,.377,rock)
  for(let j of [1.035,4.821]){
   box(8.67,-2.566,j,.105,.791,.112,wood)
   box(8.67,-2.184,j,.118,.089,.129,iron)
  }
 }
}
