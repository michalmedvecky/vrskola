const CACHE='fermata-s1-v12'
const root=new URL('./',self.location)
const files=['./','index.html','zakulisi.html','zakulisi.css','zakulisi.js','karty.js','arena.css','legends.js','arena.js','atlas1.webp','atlas2.webp','atlas3.webp','atlas4.webp','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','qrcode.js','clips/galen.mp3',...[1,2,3,4,5].map(i=>'clips/'+i+'.mp3')].map(f=>new URL(f,root).href)
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(async cache=>{await cache.addAll(files);await self.skipWaiting()})))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('fermata-s1-')&&key!==CACHE)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 const audio=u.origin===root.origin&&/^\/muzikal\/podcast\/[a-zA-Z0-9._-]+\.mp3$/.test(u.pathname)
 if(req.method!=='GET'||(!audio&&!files.includes(u.href)))return
 event.respondWith((async()=>{
  const cache=await caches.open(audio?'fermata-radio':CACHE)
  if(req.mode==='navigate'){
   try{const r=await fetch(req);if(r.ok)await cache.put(req,r.clone());return r}catch{}
  }
  const hit=await cache.match(req)
  if(!hit)return fetch(req)
  const range=req.headers.get('Range')
  if(!range)return hit
  const m=/^bytes=(\d+)-(\d*)$/.exec(range)
  if(!m)return fetch(req)
  const data=await hit.arrayBuffer(),n=data.byteLength,start=+m[1],end=m[2]?Math.min(+m[2],n-1):n-1
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}})
  return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+n,'Accept-Ranges':'bytes'}})
 })())
})
