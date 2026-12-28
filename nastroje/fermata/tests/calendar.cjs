const fs=require('node:fs'),path=require('node:path')
const src=fs.readFileSync(path.join(__dirname,'../../../web/fermata/index.html'),'utf8').split('<script>')[1].split('</script>')[0]
const mocks=fs.readFileSync(path.join(__dirname,'check.cjs'),'utf8').split('const fs=')[0]
class PragueDate extends Date{
 constructor(...args){super(...(args.length?args:['2026-12-30T23:05:00Z']))}
}
new Function('require','Date',mocks+src+'\n;('+verify.toString()+')()')(require,PragueDate)
function verify(){
 const countJobs=()=>root.innerHTML.split('data-action="openJob:').length-1
 const checkPage=()=>assert(!/undefined|NaN|Infinity|0 \/ 0/.test(root.innerHTML),page)
 assert.equal(progress.day,4)
 assert.equal(calendarToday(),4)
 assert.equal(weekdays[0],'Po')
 assert.equal(root.innerHTML.split('data-action="pickDay:').length-1,18) // 17 days + today
 assert.equal(root.innerHTML.split('aria-current="date"').length-1,1)
 assert.equal(race().pct,0)
 assert.equal(dayStatus(4).minutes,60)
 assert.equal(dayStatus(4).total,3)
 assert(!root.innerHTML.includes('Cvičebna'))
 assert.equal(periodStatus(schoolDays[0]).total,66)
 assert.equal(periodStatus(schoolDays[1]).total,51)
 assert.equal(periodStatus(schoolDays[0]).remaining,1360)
 assert.deepEqual(prizes,[17,33,50,66])
 assert(agenda(8).at(-1).includes('kit'))
 for(let i=3;i<=7;i++)assert.equal(blockTasks(4,i),null)
 for(const d of [9,10]){
  click('pickDay:'+d);checkPage()
  assert.equal(agenda(d).length,0)
  assert(!/data-action="(?:lesson|job):|Cvičebna|Mám hotovo/.test(root.innerHTML))
  assert.equal(root.innerHTML.includes('allJobs:reserve'),d===9)
  click('summary');checkPage()
  assert(!root.innerHTML.includes('data-action="lesson:'))
  click('course')
 }
 click('allJobs:all');checkPage()
 assert.equal(countJobs(),117)
 click('allJobs:due');assert.equal(countJobs(),30)
 click('openJob:4:0')
 assert.equal(progress.day,4);assert.equal(page,'job')
 click('doneJob:0:1')
 assert.equal(dayStatus(4).remaining,35)
 assert.equal(race().total,1)
 click('allJobs:left');assert.equal(countJobs(),116)
 click('pickDay:9');click('allJobs:reserve')
 assert.equal(countJobs(),65)
 assert(!root.innerHTML.includes('openJob:4:0"'))
 assert(!root.innerHTML.includes('openJob:11:'))
 click('openJob:4:1');click('doneJob:1:1')
 assert.equal(race().total,2)
 click('pickDay:11');click('job:0');click('doneJob:0:1')
 assert.equal(periodStatus(schoolDays[1]).done,1)
 assert.equal(race().total,2)
 for(const d of raceDays)agenda(d).forEach((_,i)=>putWork('done.'+d+'.'+i,1))
 click('pickDay:9')
 assert(!root.innerHTML.includes('allJobs:reserve'))
 assert.equal(race().pct,100);assert.equal(race().packs,4)
 for(const d of plannedDays){
  click('pickDay:'+d);checkPage()
  assert.equal(progress.day,d)
 }
 console.log('Calendar: 17 dates, Prague midnight, 66+51 blocks, holiday, reserve day, exam, filters and progress OK')
}
