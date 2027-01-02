import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { buildSync } from 'esbuild'
import { insignia } from './hra/maskot.js'

const web = fileURLToPath(new URL('../../web/garnataurus/', import.meta.url))
const offline = process.argv.includes('--offline'),
  test = process.argv.includes('--test')
const parts = {
  aerial_grass_rock: ['aerial_grass_rock.jpg'],
  brown_mud_leaves_01: ['brown_mud_leaves_01-0.bin', 'brown_mud_leaves_01-1.bin'],
  day: ['day-0.bin', 'day-1.bin'],
  grass_path_2: ['grass_path_2.jpg'],
  leafy_grass: ['leafy_grass-0.bin', 'leafy_grass-1.bin'],
  relief: ['relief.bin'],
  rough_wood: ['rough_wood.jpg'],
}
const version = (data) => createHash('sha256').update(data).digest('hex').slice(0, 14)
const license = fs.readFileSync('THREE-LICENSE.txt', 'utf8')
const script =
  '/*' +
  license +
  '*/\n' +
  buildSync({
    entryPoints: ['hra/start.js'],
    target: 'es2020',
    bundle: true,
    write: false,
    define: { TEST: String(test) },
    minify: true,
    legalComments: 'inline',
  }).outputFiles[0].text.replace(/[ \t]+$/gm, '')
const page = fs.readFileSync('hra/hra.html', 'utf8')
if (offline || test) {
  const data = {}
  for (const [key, files] of Object.entries(parts))
    data[key] = Buffer.concat(files.map((n) => fs.readFileSync(web + n))).toString('base64')
  const code = 'const DATA=' + JSON.stringify(data) + ';\n' + script.replace(/<\/script/gi, '<\\/script')
  fs.writeFileSync(
    test ? 'hra-test.html' : 'Zachrana-v-udoli.html',
    page.replace('/*JS*/', () => code),
  )
} else {
  const meta = {}
  for (const [key, files] of Object.entries(parts)) {
    meta[key] = files.map((name) => {
      const bytes = fs.readFileSync(web + name)
      if (bytes.length > 760 * 1024) throw Error('Příliš velká část ' + name)
      return [name + '?v=' + version(bytes), bytes.length]
    })
  }
  const loader = fs
    .readFileSync('loader.js', 'utf8')
    .replace('/*ASSETS*/{}', () => JSON.stringify(meta))
    .replace('/*GAME*/', version(script))
  const html = page
    .replace('<head>', '<head><link rel="icon" href="ikona.svg" type="image/svg+xml">')
    .replace('/*JS*/', () => loader)
  const svg = insignia().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
  if (Buffer.byteLength(script + html + svg) > 990000) throw Error('Příliš velká ConfigMap pro hru')
  fs.writeFileSync(web + 'hra.js', script)
  fs.writeFileSync(web + 'index.html', html)
  fs.writeFileSync(web + 'ikona.svg', svg + '\n')
}
