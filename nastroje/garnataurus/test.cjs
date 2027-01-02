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
    await page.waitForSelector('#prompt kbd')
    assert.equal(await page.locator('#toolC kbd').innerText(), 'C')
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
    await page.close()
    await checkTouch(browser, errors)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()

async function checkTouch(browser, errors) {
  const page = await browser.newPage({
    viewport: { width: 360, height: 740 },
    isMobile: true,
    hasTouch: true,
  })
  page.on('pageerror', (e) => errors.push(e.message))
  async function checkInstructions() {
    assert.equal(await page.locator('kbd:visible').count(), 0)
    assert.doesNotMatch(
      await page.locator('body').innerText(),
      /kláves|pomocí C|Písknutím X|R pro vodu|pod M\.|\([QRCXFM]\)|G pro návrat|Shift|Esc/i,
    )
  }
  async function checkLayout() {
    await page.waitForSelector('#hint')
    const covered = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#hud button, #pad'))
        .filter((el) => {
          const r = el.getBoundingClientRect()
          return (
            r.width &&
            (r.left < 0 ||
              r.right > innerWidth ||
              r.top < 0 ||
              r.bottom > innerHeight ||
              !el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)))
          )
        })
        .map((el) => el.id),
    )
    assert.deepEqual(covered, [])
    await checkInstructions()
  }
  await page.goto(pathToFileURL(path.resolve('hra-test.html')).href)
  await page.tap('#help')
  await page.waitForSelector('.row .cue')
  await checkInstructions()
  await page.tap('#back')
  await page.tap('#start')
  await page.waitForSelector('#prompt svg')
  await checkLayout()
  await page.tap('#pack')
  assert.equal(await page.locator('.row.item svg').count(), 6)
  await checkInstructions()
  await page.tap('#back')
  await page.tap('#use')
  await page.waitForSelector('#task:text("Prozkoumej stopu")')
  await page.evaluate(() => qa.teleport(qa.game.data.goal.q))
  await page.tap('#use')
  assert.equal(await page.locator('#talk .cue').count(), 2)
  await checkInstructions()
  await page.setViewportSize({ width: 844, height: 390 })
  await page.evaluate(() => {
    for (let i = 0; i < 2; i++) {
      qa.teleport(qa.game.data.goal.q)
      qa.game.use()
    }
  })
  await page.waitForSelector('#task:text("0/3")')
  await page.waitForSelector('#talk .cue')
  await checkLayout()
  await page.tap('#mapKey')
  await page.waitForSelector('#map')
  await page.tap('#back')
  await page.evaluate(() => qa.start({ ...qa.read(), step: 6, player: qa.read().garn }))
  await page.waitForSelector('#toolC.suggested')
  await page.tap('#use')
  await page.waitForSelector('#notice:text("skrčenou")')
  await checkLayout()
  await page.tap('#pause')
  await page.waitForSelector('.panel p .cue')
  await checkInstructions()
  await page.tap('#resume')
  await page.tap('#prompt:text("Přikrčit se")')
  await page.waitForSelector('#toolC.on')
  await page.tap('#toolC')
  await page.waitForSelector('#toolC.suggested')
  await page.tap('#toolC')
  await page.waitForSelector('#hint:text("Pohlaď")')
  await page.tap('#use')
  assert.equal(await page.evaluate(() => qa.game.s.step), 7)
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.evaluate(() => qa.start({ ...qa.read(), step: 9, player: qa.read().garn }))
  await page.waitForSelector('#toolX.suggested')
  await checkLayout()
  await page.tap('#toolX')
  assert.equal(await page.evaluate(() => qa.game.s.step), 10)
  await page.tap('#toolG')
  await page.waitForSelector('#drone')
  await checkLayout()
  await page.tap('#drone')
  await page.waitForSelector('#drone', { state: 'hidden' })
  await page.tap('#toolX')
  await page.waitForSelector('#hint:text("Přivolej ho")')
  await checkInstructions()
  await page.waitForSelector('#toolX.suggested')
  await page.tap('#toolX')
  await page.evaluate(() => {
    const g = qa.game
    qa.teleport(g.stops[0])
    g.friend.p.copy(g.stops[0])
    if (g.data.flash) g.gear('F')
    g.use()
  })
  await page.waitForSelector('#toolF.suggested')
  await checkInstructions()
  await page.tap('#toolF')
  await page.waitForSelector('#toolF.on')
  // Simulace pronásledování během ochranné lhůty po načtení.
  await page.evaluate(() => {
    const enemy = qa.game.pack[2]
    enemy.alert = 3
    enemy.last = qa.pos.clone()
  })
  await page.waitForSelector('#notice:text("kapku")')
  await page.waitForSelector('#toolR.suggested')
  await checkInstructions()
  await page.tap('#toolR')
  await page.waitForSelector('#toolR.wait')
  await page.close()
  console.log('Dotykové pokyny a ovládání na telefonu i tabletu fungují.')
}
