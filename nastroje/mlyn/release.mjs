import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {join,resolve} from 'node:path'

const school = fileURLToPath(new URL('../../', import.meta.url))
const web = join(school,'web/mlyn')
const input = resolve(process.argv[2] || '.')
const read = f => fs.readFileSync(join(input,f))
const digest = bytes => createHash('sha256').update(bytes).digest('hex').slice(0,16)
const data = JSON.parse(read('dist/index.html').toString().match(/<script id="data" type="application\/json">(.*?)<\/script>/s)[1])
delete data.sheet // served as Pracovni-list.html from the school site
const bundle = read('build/viewer.js')
const viewer = `viewer-${digest(bundle)}.js`
const entries = [], chunks = [], parts = []
let offset = 0
function take(key, index) {
  const text = index == null ? data[key] : data[key][index]
  const prefix = text.startsWith('data:') ? text.slice(0,text.indexOf(',')+1) : ''
  const bytes = Buffer.from(text.slice(prefix.length),'base64')
  entries.push({key,index,offset,size:bytes.length,prefix})
  chunks.push(bytes)
  offset += bytes.length
  if (index == null) data[key] = null
  else data[key][index] = null
}
// Large, stable objects first so editing the narration leaves the model chunks intact.
for (const key of ['model','radiance','painting','plan','photos','sounds','voice','flightVoice']) {
  if (Array.isArray(data[key])) data[key].forEach((_,i)=>take(key,i))
  else take(key)
}
const payload = Buffer.concat(chunks)
const limit = 760*1024
for (let start=0; start<payload.length; start+=limit) {
  const bytes = payload.subarray(start,start+limit)
  const name = `data-${digest(bytes)}.bin`
  fs.writeFileSync(join(web,name),bytes)
  parts.push({name,size:bytes.length})
}
if (bundle.length>995000) throw Error('Příliš velká ConfigMap pro JavaScript')
fs.writeFileSync(join(web,viewer),bundle)
const page = read('src/page.html').toString()
  .replace('<head>','<head>\n<link rel="icon" href="ikona.svg" type="image/svg+xml">')
  .replace('__DATA__',()=>JSON.stringify({viewer,parts,entries,data}))
  .replace('__CODE__',()=>fs.readFileSync('loader.js','utf8'))
  .replace(/Pro Quest přes USB .*?Navod\.txt\./,'V brýlích Quest otevřete tuto stránku přímo v prohlížeči.')
fs.writeFileSync(join(web,'index.html'),page)
fs.copyFileSync(join(input,'dist/Pracovni-list.html'),join(web,'Pracovni-list.html'))
const groups = [['index.html','ikona.svg','Pracovni-list.html'],[viewer],...Array.from(new Set(parts.map(p=>p.name)),name=>[name])]
const names = groups.map((_,i)=>'vrskola-mlyn-'+i)
const required = new Set(groups.flat())
for (const f of fs.readdirSync(web)) {
  if (/^(viewer-[0-9a-f]{16}\.js|data-[0-9a-f]{16}\.bin)$/.test(f) && !required.has(f)) fs.unlinkSync(join(web,f))
}
function insert(file,body) {
  const path = join(school,file)
  const src = fs.readFileSync(path,'utf8')
  const region = /(# >>> mlyn\n)[\s\S]*?(?= *# <<< mlyn)/
  if (!region.test(src)) throw Error('Chybí značky v '+file)
  fs.writeFileSync(path,src.replace(region,(_,head)=>head+body+'\n'))
}
insert('kustomization.yaml',groups.map((files,i)=>
  '  - name: '+names[i]+'\n    files:\n'+files.map(f=>'      - web/mlyn/'+f).join('\n')).join('\n'))
insert('deploy/deployment.yaml',names.map(n=>'              - configMap:\n                  name: '+n).join('\n'))
console.log('Web /mlyn/',payload.length,'bytes,',groups.length,'ConfigMaps')
