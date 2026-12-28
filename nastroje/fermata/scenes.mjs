// Adapt the VR school renderer to a single file, including for file: and offline use.
// Build from the local /muzikal sources only. This command makes no network requests.
import {readFileSync,writeFileSync} from 'node:fs'
const vr=new URL('../../web/muzikal/',import.meta.url)
const read=(path,encoding='utf8')=>readFileSync(new URL(path,vr),encoding).trimEnd()
const moduleBody=file=>read(file).replace(/^import .*$/gm,'').replace(/^export /gm,'')
const css=read('styl.css')
const videos=JSON.parse(read('podcast/videa.json'))
const order=JSON.parse(read('podcast/seznam.json')).epizody
const page=new URL('../../web/fermata/index.html',import.meta.url)
let html=readFileSync(page,'utf8')
const catalog=JSON.parse(html.split('const radio=')[1].split('\n')[0])
if(catalog.length!==order.length||catalog.some((e,i)=>e.files.join()!==order[i].casti.join()))throw Error('Podcast files changed. Check the catalog and quiz keys before rebuilding.')
function inject(section,body){
 const from='/* '+section+' */',to='/* end '+section+' */'
 const left=html.indexOf(from),right=html.indexOf(to,left)
 if(left<0||right<0)throw Error('Missing markers')
 html=html.slice(0,left+from.length)+'\n'+body.replace(/[ \t]+$/gm,'')+'\n'+html.slice(right)
}
inject('VR style',[
 '/* '+read('noty-LICENCE.txt')+' */',
 css.split('\n')[0].replace('noty.woff2','data:font/woff2;base64,'+read('noty.woff2','base64')),
 css.slice(css.indexOf('.osnova { stroke:'),css.indexOf('.osnova .b-ok')),
 css.slice(css.indexOf('.vd-obal {'),css.indexOf('.vd-prepinac {')),
 '.vd-platno h2,.vd-platno p{color:white}.vd-platno ol{padding:0;margin:0}.vd-platno .vd-kino{min-width:36px;min-height:36px}.vd-platno:not(.kino){font-size:clamp(8px,2.1vw,14px)}@media(prefers-reduced-motion:reduce){.vd-platno *{animation:none!important;transition:none!important}}'
].join('\n'))
const code=['const drawMovie=(()=>{',
 moduleBody('hudba.js'),
 moduleBody('osnova.js'),
 'const VIDEA='+JSON.stringify(order.map(e=>videos[e.id]||null)).replaceAll('<','\\u003c'),
 moduleBody('video.js').split('const esc =').map((part,i)=>i?'const esc ='+part:'').join(''),
 'return vytvorVideo','})()'].join('\n')
if(/<\/script/i.test(code))throw Error('Unsafe closing tag')
inject('VR video',code)
writeFileSync(page,html)
