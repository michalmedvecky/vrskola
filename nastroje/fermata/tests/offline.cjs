const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const events={}
const self={location:'https://test.invalid/fermata/sw.js',addEventListener:(type,f)=>events[type]=f}
const media=fs.readFileSync(path.join(__dirname,'../../../web/fermata/clips/galen.mp3'))
const caches={open:async key=>({match:async req=>{
 assert.equal(key,req.url.includes('/muzikal/')?'fermata-radio':'fermata-s1-v12')
 return new Response(media,{headers:{'Content-Type':'audio/mpeg'}})
}})}
new Function('self','caches','fetch',fs.readFileSync(path.join(__dirname,'../../../web/fermata/sw.js'),'utf8'))(self,caches,()=>assert.fail('network requested'))
function request(file,range){
 let result
 events.fetch({request:new Request(new URL(file,self.location),{headers:range?{Range:range}:{}}),respondWith:v=>result=v})
 return result
}
async function run(){
 for(const file of ['zakulisi.html','zakulisi.css','zakulisi.js','karty.js','arena.css','legends.js','arena.js','atlas1.webp','atlas2.webp','atlas3.webp','atlas4.webp']){
  const cached=await request(file)
  assert.equal(cached.status,200,file)
 }
 for(const file of ['clips/galen.mp3','clips/1.mp3','/muzikal/podcast/test-01.mp3']){
  const r=await request(file,'bytes=0-1')
  assert.equal(r.status,206);assert.equal(r.headers.get('Content-Range'),'bytes 0-1/'+media.length)
  assert(Buffer.from(await r.arrayBuffer()).equals(media.subarray(0,2)))
  const tail=await request(file,'bytes=201-')
  assert(Buffer.from(await tail.arrayBuffer()).equals(media.subarray(201)))
  assert.equal((await request(file,'bytes=9999999-')).status,416)
 }
 assert.equal(request('/api/muzikal/stav'),undefined)
 assert.equal(request('https://else.invalid/muzikal/podcast/test.mp3'),undefined)
 console.log('Offline MP3 range responses and service worker scope verified')
}
run().catch(e=>{console.error(e);process.exitCode=1})
