import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import validator from 'gltf-validator'
let file=fs.readFileSync('dist/Stary-mlyn.glb'),index=fs.readFileSync('dist/index.html','utf8')
const result=await validator.validateBytes(file)
const d=JSON.parse(index.match(/<script id="data" type="application\/json">(.*?)<\/script>/s)[1])
assert(file.equals(gunzipSync(Buffer.from(d.model,'base64'))))
assert.equal(d.photos.length,42)
for(const [i,photo] of [...d.photos,d.painting].entries()){
 const bytes=Buffer.from(photo.split(',')[1],'base64')
 assert.equal(bytes.readUInt16BE(0),0xffd8)
 assert.equal(bytes.indexOf(Buffer.from([255,217])),bytes.length-2)
 // FF is escaped in the compressed scan, so this also detects metadata
 // between scans without sharing the exporter's JPEG parsing code.
 assert(!/\xff[\xe0-\xef\xfe]/.test(bytes.toString('latin1')),'JPEG metadata in image '+(i+1))
 assert(!bytes.includes(Buffer.from('Exif\0\0'))&&!bytes.includes(Buffer.from('http://ns.adobe.com/xap/')))
}
console.log('42 photos and painting, identical embedded GLB. Errors / warnings:',result.issues.numErrors,result.issues.numWarnings)
assert.equal(result.issues.numErrors+result.issues.numWarnings,0)
