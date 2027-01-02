const DATA={}
;(async function loadCamp(){
 const parts=/*ASSETS*/{}
 const status=document.getElementById('load')
 const total=Object.values(parts).flat().reduce((n,[,size])=>n+size,0)
 let loaded=0
 async function part([name,size]){
  const res=await fetch(name)
  if(!res.ok)throw Error(name+' / HTTP '+res.status)
  const bytes=await res.arrayBuffer()
  if(bytes.byteLength!==size)throw Error('Neúplný soubor '+name)
  loaded+=size
  status.textContent='Načítám Slunečné údolí · '+Math.round(loaded/total*100)+' %'
  return bytes
 }
 try{
  await Promise.all(Object.entries(parts).map(async([key,files])=>{
   const blob=new Blob(await Promise.all(files.map(part)))
   DATA[key]=await new Promise((ok,fail)=>{
    const r=new FileReader()
    r.onload=()=>ok(r.result.split(',')[1])
    r.onerror=()=>fail(r.error)
    r.readAsDataURL(blob)
   })
  }))
  const js=document.createElement('script')
  js.src='hra.js?v=/*GAME*/'
  js.onerror=()=>{status.textContent='Hru se nepodařilo načíst. Obnov stránku.'}
  document.body.appendChild(js)
 }catch(e){
  console.error(e)
  status.textContent='Načítání se přerušilo. Zkontroluj připojení a obnov stránku.'
 }
})()
