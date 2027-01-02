const { chromium } = require('playwright')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
const assert = require('node:assert/strict')
const www = path.resolve('../../web')
;(async () => {
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || undefined,
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    // Stejné URL jako u nasazené hry, bez přístupu k síti.
    await page.route('http://skola.test/**', async (route) => {
      const name = decodeURIComponent(new URL(route.request().url()).pathname)
      const file = path.resolve(www, '.' + name + (name.endsWith('/') ? 'index.html' : ''))
      if (file.startsWith(www + path.sep) && fs.existsSync(file)) return route.fulfill({ path: file })
      return route.fulfill({ status: 404 })
    })
    await page.goto('http://skola.test/')
    await page.locator('a[href="/garnataurus/"]').first().click()
    await page.click('#start')
    await page.keyboard.press('e')
    await page.waitForFunction(() => document.querySelector('#task').textContent.includes('stopu'))
    await page.keyboard.press('m')
    await page.waitForSelector('#map')
    await page.reload()
    await page.waitForSelector('#start')
    assert.equal(await page.locator('#start').innerText(), 'Pokračovat')
    assert.equal(await page.evaluate(() => typeof window.qa), 'undefined')
    console.log('Rozcestník, webová data, vysílačka, mapa a pokračování fungují.')
    await page.goto(pathToFileURL(path.resolve('hra-test.html')).href)
    await page.click('#start')
    const results = await page.evaluate(() => {
      const { game: g, scene, pos, teleport, stepOnFoot } = qa
      const check = (v, why) => {
        if (!v) throw Error(why)
      }
      const d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
      scene.traverse((m) => {
        if (m.isMesh)
          check(m.geometry.attributes.position.array.every(Number.isFinite), 'Geometrie ' + m.name)
      })
      const initial = qa.read()
      let distance = 0,
        legs = 0
      function walk(target) {
        const route = g.path.route(pos, target)
        check(route.length, 'Chybí cesta')
        for (let p of route) {
          let len = d(pos, p),
            count = Math.max(1, Math.ceil(len / 0.06))
          distance += len
          let dx = (p.x - pos.x) / count,
            dz = (p.z - pos.z) / count
          for (let i = 0; i < count; i++) stepOnFoot(dx, dz)
        }
        check(d(target, pos) < 0.5, 'Překážka u cíle ' + legs)
        legs++
      }
      function next(n) {
        for (let j = 0; j < n && qa.mode === 'game'; j++) g.update(0.05, j * 0.05, false, false)
      }
      function use() {
        g.refresh()
        check(g.data.near, 'Nedostupná interakce ' + g.s.step)
        g.use()
      }
      // Kolize všech tras se ověřují bez souběžného pronásledování.
      use()
      for (let j = 0; j < 3; j++) {
        walk(g.data.goal.q)
        use()
      }
      const den = g.friend.p.clone()
      for (let q of [1, 2, 3]) {
        walk(g.stock[q].q)
        use()
      }
      walk(den)
      use()
      g.gear('C')
      use()
      walk(g.stock[4].q)
      use()
      for (let p of [...g.nets, den, ...g.stops, ...g.stones, g.approach]) walk(p)
      check(g.s.step === 8, 'Chyba sběru')
      // Aktivace návnad i přivolání mláděte používají skutečnou simulaci.
      for (let j = 0; j < 2; j++) {
        const p = g.nets[j]
        teleport(p)
        use()
        teleport(p.clone().add({ x: 0, y: 0, z: 5 }))
        for (let k = 0; k < 430 && g.data.action; k++) next(1)
        check(g.s.nets.length === j + 1, 'Past ' + j)
      }
      teleport(den)
      use()
      for (let p of g.stops) {
        teleport(p)
        for (let j = 0; j < 400 && d(g.friend.p, p) > 3.2; j++) {
          next(1)
          for (let e of g.pack)
            if (e.chase) {
              qa.ui.face(Math.atan2(pos.x - e.p.x, pos.z - e.p.z), 0)
              g.gear('R')
            }
        }
        check(qa.mode === 'game' && d(g.friend.p, p) < 7, 'Doprovod')
        use()
      }
      check(g.s.step === 12, 'Strážci')
      for (let i = 0; i < 3; i++) {
        teleport(g.stones[i])
        use()
        check(qa.mode === 'puzzle', 'Kód')
        const puzzle = qa.puzzle
        puzzle.ready = true
        for (let k of puzzle.pattern) document.getElementById('r' + k).click()
      }
      teleport(g.approach)
      g.friend.p.copy(g.approach)
      use()
      check(qa.mode === 'movie', 'Finále')
      for (let i = 0; i < 120 && qa.mode === 'movie'; i++) g.finale(i * 0.09, 0.09)
      check(qa.mode === 'win' && !qa.read(), 'Vítězství')
      qa.start(initial)
      use()
      for (let i = 0; i < 3; i++) {
        teleport(g.data.goal.q)
        use()
      }
      next(170)
      let e = g.pack[2]
      e.p.copy(pos)
      next(2)
      check(qa.mode === 'loss', 'Chycení')
      document.getElementById('retry').click()
      check(qa.mode === 'game' && g.s.step === 4, 'Návrat k úkolu')
      e.p.copy(pos)
      e.p.z -= 3
      qa.ui.face(0, 0)
      g.gear('R')
      check(e.stun > 0, 'Zásah vodou')
      return { legs, meters: Math.round(distance), chapters: 6 }
    })
    console.log(results)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()
