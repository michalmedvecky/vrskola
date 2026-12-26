import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const web = new URL('../../web/mlyn/',import.meta.url)
const html = fs.readFileSync(new URL('index.html',web),'utf8')
const {data,entries,parts} = JSON.parse(html.match(/<script id="data" type="application\/json">(.*?)<\/script>/s)[1])
const payload = Buffer.concat(parts.map(({name,size})=>{
  assert(/^data-[0-9a-f]{16}\.bin$/.test(name))
  const bytes=fs.readFileSync(new URL(name,web))
  assert.equal(bytes.length,size)
  assert.equal(name,'data-'+createHash('sha256').update(bytes).digest('hex').slice(0,16)+'.bin')
  return bytes
}))
for (const dir of ['reference/audio','build/audio','dist']) fs.mkdirSync(dir,{recursive:true})
const write = fs.writeFileSync
for (const f of fs.readdirSync('podklady')) {
  fs.copyFileSync('podklady/'+f,(f==='power.json'?'build/':'dist/')+f)
}
for (const key of ['lamps','blocks','trees']) write('build/'+key+'.json',JSON.stringify(data[key]))
const names = {model:'build/model.gz',radiance:'build/radiance.gz',voice:'reference/audio/vyklad.mp3',flightVoice:'reference/audio/prelet.mp3',plan:'dist/Plan.png',painting:'reference/obraz.jpg'}
for (const {key,index,offset,size} of entries) {
  const name = key==='photos' ? 'reference/'+String(index+1).padStart(2,'0')+'.jpg'
    : key==='sounds' ? 'build/audio/'+['stream','wheel','rollers'][index]+'-loop.wav' : names[key]
  write(name,payload.subarray(offset,offset+size))
}
fs.copyFileSync(new URL('Pracovni-list.html',web),'dist/Pracovni-list.html')
fs.copyFileSync('reference/audio/vyklad.mp3','dist/Vyklad.mp3')
fs.copyFileSync(names.flightVoice,'dist/Prelet.mp3')
const glb = gunzipSync(fs.readFileSync(names.model))
write('dist/Stary-mlyn.glb',glb)
// The GLB is also the texture library for the geometry generator.
const length = glb.readUInt32LE(12)
const doc = JSON.parse(glb.toString('utf8',20,20+length))
for (const mat of doc.materials) {
  const name = mat.name==='gauze'?'cloth':mat.name
  if (name==='obraz'||/^\d+$/.test(name)) continue
  assert(/^[a-zA-Z0-9_-]+$/.test(name))
  const tex = doc.textures[mat.pbrMetallicRoughness.baseColorTexture.index]
  const image = doc.images[tex.source],view = doc.bufferViews[image.bufferView]
  const start = length + 28 + (view.byteOffset || 0)
  write('build/'+name+(image.mimeType==='image/png'?'.png':'.jpg'),glb.subarray(start,start+view.byteLength))
}
console.log('Verified',parts.length,'chunks, restored GLB and',doc.images.length,'material images')
