const fs=require('node:fs'),path=require('node:path')
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../../../web/fermata/index.html'),'utf8')
const mocks=fs.readFileSync(path.join(__dirname,'check.cjs'),'utf8').split('const fs=')[0]
const script=html.split('<script>')[1].split('</script>')[0]
new Function('require',mocks.replace('focus(){}','classList:{toggle(){},contains(){return false}},addEventListener(){},pause(){this.paused=true},currentTime:0,readyState:2,async play(){this.paused=false},removeAttribute(){},load(){},focus(){}')+script+'\n;('+verify.toString()+')()')(require)
async function verify(){
 const validate=()=>assert(!/undefined|NaN/.test(root.innerHTML.replace(/data:audio[^"]+/g,'')),page)
 const session=JSON.stringify(s)
 let quizN=0,tracks=0
 for(const [d,day] of days.entries()){
  click('day:'+d);validate()
  const jobs=agenda(d)
  const minutes=jobs.reduce((a,j)=>a+j[1],0)
  if(jobs.length===9)assert(minutes>=180&&minutes<=240)
  jobs.forEach((v,i)=>{click('job:'+i);validate();click('doneJob:'+i);assert(checked(d,i))})
  if(d>10&&d<16){click('paper');validate();assert(root.innerHTML.includes('id="live"'));await planAction('paperPlay');assert(!busy);assert.equal(page,'paper');click('paperKey');validate();click('course')}
  for(const a of ['study','story','review','kit','summary','library']){click(a);validate()}
 }
 for(const [i,e] of radio.entries()){
  assert.equal(e.files.length,e.lens.length)
  click('air:'+i);validate()
  for(let j=0;j<e.files.length;j++){
   assert.equal(chapter,j);tracks++
   assert(airPlayer.src.startsWith('data:audio/mpeg')||airPlayer.src.endsWith(e.files[j]))
   for(let n=0;n<e.lens[j];n+=.5){airPlayer.currentTime=n;airPlayer.ontimeupdate()}
   airPlayer.onended()
  }
  assert.equal(!!movie,i!==1)
  click('askAir:'+i);validate()
  for(const [q,opts,right] of e.quiz){
   assert(right>=0&&right<opts.length)
   click('pickAir:'+right);validate();click('nextQuiz');quizN++
  }
  assert.equal(quizResult(i),12)
 }
 assert.equal(JSON.stringify(s),session)
 assert.equal(quizN,132)
 console.log('18 schedules, written rehearsals, '+tracks+' MP3 parts, '+quizN+' quiz questions verified')
}
