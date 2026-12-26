import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import validator from 'gltf-validator'
let file=fs.readFileSync('dist/Stary-mlyn.glb'),index=fs.readFileSync('dist/index.html','utf8')
const result=await validator.validateBytes(file)
const d=JSON.parse(index.match(/<script id="data" type="application\/json">(.*?)<\/script>/s)[1])
assert(file.equals(gunzipSync(Buffer.from(d.model,'base64'))))
assert.equal(d.photos.length,19)
for(let photo of [...d.photos,d.painting]){
 const bytes=Buffer.from(photo.split(',')[1],'base64')
 assert(!bytes.includes(Buffer.from('Exif\0\0'))&&!bytes.includes(Buffer.from('http://ns.adobe.com/xap/')))
}
console.log('19 photos and painting, identical embedded GLB. Errors / warnings:',result.issues.numErrors,result.issues.numWarnings)
assert.equal(result.issues.numErrors+result.issues.numWarnings,0)
