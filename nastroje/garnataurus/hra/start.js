import { insignia } from './maskot.js'
import * as T from 'three'
import { scene, V, clamp } from '../src/world.js'
import {
  setup,
  camera,
  view,
  renderer,
  pos,
  stepOnFoot,
  level,
  floor,
  teleport,
  render,
  indoors,
} from './engine.js'
import { story, read, erase, chapters, stages } from './pribeh.js'
import { sparks, waterToy } from './veci.js'
import { range } from './cesty.js'
import { $, icon, touch, cue, cartography, tone, sfx, audio } from './ui.js'

let blaster,
  game,
  map,
  mode = 'loading',
  yaw = 0,
  pitch = 0,
  keys = {},
  joy = [0, 0],
  drag,
  runTouch = false,
  time = 0,
  prev = 0,
  tip = 0,
  toast = 0,
  back,
  fly,
  zoom = false,
  aimed = false,
  menuCam = false,
  foot = 0,
  dronePos,
  flyYaw,
  flyPitch,
  loadView = false
const screen = $('screen'),
  hud = $('hud')
const info = [
  ['heart', 'Zdraví', '#ff8271'],
  ['star', 'Důvěra', '#ffcf4f'],
  ['energy', 'Výdrž', '#87ebba'],
  ['eye', 'Ohrožení', '#ffa36f'],
]
const tools = [
  ['Q', 'rock', 'Hodit kamínek', 'rockCD'],
  ['R', 'water', 'Vodní pistole', 'waterCD'],
  ['X', 'whistle', 'Zapískat', 'whistleCD'],
  ['F', 'light', 'Svítilna', 'flash'],
  ['C', 'hide', 'Přikrčit se nebo vstát', 'crouch'],
  ['G', 'drone', 'Dron', 'drone'],
]
const book = {
  radio: 'Vysílačka',
  fruit: 'Košík jablek',
  kit: 'Lékárnička',
  blanket: 'Deka',
  whistle: 'Píšťalka',
  sound: 'Reproduktory',
}
const torch = new T.SpotLight(0xfff0ce, 0, 45, 0.48, 0.61, 1.27),
  light = new T.DirectionalLight(0xfff1b1, 0)
scene.add(torch, torch.target, light)
function click(id, fn) {
  $(id).onclick = (e) => {
    e.preventDefault()
    audio()
    fn()
    e.currentTarget.blur()
  }
}
function resetKeys() {
  keys = {}
  drag = null
  joy = [0, 0]
  runTouch = zoom = false
  $('pad').firstChild.style.transform = ''
}
function change(m) {
  mode = m
  resetKeys()
  screen.className = ''
  screen.hidden = m === 'game' || m === 'movie'
  $('utils').hidden = screen.hidden
  hud.hidden = m !== 'game'
  if (blaster) blaster.visible = false
  $('sceneText').hidden = m !== 'movie'
  if (m !== 'game') {
    document.exitPointerLock?.()
    $('veil').style.opacity = 0
  }
}
function button(id, text, style = 'minor') {
  return '<button class="' + style + '" id="' + id + '">' + text + '</button>'
}
function show(m, html, close) {
  change(m)
  screen.innerHTML = '<section class="panel ' + (m === 'map' ? 'mapPane' : '') + '">' + html + '</section>'
  back = close
}
function title() {
  let save = read()
  change('title')
  menuCam = true
  screen.className = 'cover'
  screen.innerHTML =
    '<div id="brand">' +
    insignia() +
    ' GARNATAURUS</div><div class="title"><div class="kicker">Příběhová hra</div><h1>Záchrana <strong>v údolí' +
    icon('footprint') +
    '</strong></h1><p>Modří raptoři jsou na stopě malému Garnataurovi.<br>Najdi ho a doveď ho zpátky ke stádu.</p><div class="actions">' +
    button('start', icon('play') + (save ? 'Pokračovat' : 'Začít příběh'), 'cta') +
    button('help', icon(touch ? 'hand' : 'key') + 'Ovládání') +
    (save ? button('new', 'Nová hra') : '') +
    '</div></div><div class="foot">' +
    icon('map') +
    ' Slunečné údolí <i></i> 6 kapitol <i></i> 1 hráč</div>'
  click('start', () => start(save))
  click('help', () => help(title))
  if (save) click('new', () => restart(title))
}
function start(save) {
  menuCam = false
  game.begin(save)
  resume()
}
function restart(cancel) {
  show(
    'confirm',
    '<h2>Nový příběh?</h2><p>Nová hra přepíše poslední uložený postup.</p><div class="actions">' +
      button('yes', 'Začít znovu', 'cta') +
      button('back', 'Zpět') +
      '</div>',
    cancel,
  )
  click('yes', () => {
    erase()
    start()
  })
  click('back', cancel)
}
function resume() {
  change('game')
  loadView = true
}
function pause() {
  if (!game?.s || mode === 'movie') return
  show(
    'pause',
    '<div class="kicker">Kapitola ' +
      (stages[game.s.step] + 1) +
      ' / 6</div><h2>' +
      chapters[stages[game.s.step]] +
      '</h2><p>' +
      game.data.goal.title +
      '. ' +
      game.data.goal.hint +
      '</p><div class="actions">' +
      button('resume', icon('play') + 'Pokračovat', 'cta') +
      button('help', 'Ovládání') +
      button('chart', 'Mapa') +
      button('items', 'Batoh') +
      button('retry', 'Poslední uložení') +
      button('menu', 'Hlavní nabídka') +
      '</div><small>' +
      (game.data.saved
        ? 'Postup se ukládá po každém úkolu v tomto prohlížeči.'
        : 'V tomto prohlížeči se postup udrží jen do zavření hry.') +
      '</small>',
    resume,
  )
  click('resume', resume)
  click('help', () => help(pause))
  click('chart', () => chart(pause))
  click('items', () => pack(pause))
  click('menu', title)
  click('retry', retry)
}
function help(cancel) {
  const pairs = touch
    ? [
        ['Chůze', 'Páčka vlevo'],
        ['Rozhlížení', 'Táhni prstem po scéně'],
        ['Běh', 'Při chůzi drž ' + cue('run')],
        ['Vzít nebo použít', 'Klepni na ' + cue('hand')],
        ['Zahnat raptora i zezadu', 'Klepni na ' + cue('water')],
        ['Obrana ve sprintu', 'Přejeď z ' + cue('run') + ' na ' + cue('water')],
        ['Výběr nástroje', 'Klepni na ikonu dole'],
        ['Přikrčit se nebo vstát', cue('hide')],
        ['Přivolat nebo zastavit', cue('whistle')],
        ['Vzlet a návrat', cue('drone')],
        ['Mapa, batoh, pauza', cue('map') + cue('bag') + cue('pause')],
      ]
    : [
        ['Pohyb a běh', 'W A S D  +  Shift'],
        ['Rozhlížení', 'Tažení nebo klik do hry'],
        ['Prozkoumat nebo vzít', 'E'],
        ['Kamínek a vodní pistole', 'Q  /  R'],
        ['Přivolat nebo zastavit', 'X'],
        ['Plížení a svítilna', 'C  /  F'],
        ['Dron a dalekohled', 'G  /  drž Z'],
        ['Mapa, batoh, pauza', 'M  /  B  /  Esc'],
      ]
  show(
    'help',
    '<div class="kicker">Terénní příručka</div><h2>Ovládání</h2>' +
      pairs
        .map(
          ([k, a]) =>
            '<div class="row">' + k + (touch ? '<span>' + a + '</span>' : '<kbd>' + a + '</kbd>') + '</div>',
        )
        .join('') +
      '<p>Žlutá značka ukazuje cestu. Červené tečky jsou raptoři. Kamínkem je odlákáš. Při honičce voda sama zamíří i dozadu. Když je raptor daleko nebo se pistole doplňuje, výstřel počká. V budovách jsi v bezpečí. Dron ovládáš jako chůzi, má 26 sekund na průzkum.</p><p style="font-size:12px">Upravený terén © <a style="color:var(--mint)" href="https://ags.cuzk.gov.cz/arcgis2/rest/services/dmr5g/ImageServer" target="_blank" rel="noopener">ČÚZK, DMR 5G</a> · <a style="color:var(--mint)" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p>' +
      button('back', 'Zpět', 'cta'),
    cancel,
  )
  click('back', cancel)
}
function pack(cancel = resume) {
  show(
    'pack',
    '<div class="kicker">Vybavení na cestu</div><h2>Batoh · ' +
      game.s.bag.length +
      '/6</h2><p>' +
      (game.s.bag.map((k) => book[k]).join(' · ') || 'Najdi vysílačku a začni pátrání.') +
      '</p>' +
      tools
        .map(([k, i, l]) =>
          touch
            ? '<div class="row item">' + cue(i) + l + '</div>'
            : '<div class="row">' + icon(i) + ' ' + l + ' <kbd>' + k + '</kbd></div>',
        )
        .join('') +
      '<p>' +
      (touch ? 'Ve hře klepni na ikonu na dolní liště.' : 'Vybavení na opasku máš vždy po ruce.') +
      ' Voda zasáhne raptora do 12 m a doplní se za 2 sekundy. Při honičce míří i za tebe.</p>' +
      button('back', 'Zpět', 'cta'),
    cancel,
  )
  click('back', cancel)
}
function drawMap(full) {
  const a = game.data
  map(
    $(full ? 'map' : 'rad'),
    full,
    pos,
    yaw,
    game.pack,
    game.s.step >= 3 ? game.friend.p : null,
    game.goals.map((q) => q.p),
    a.route,
    game.s.step >= 8 ? game.nets : [],
  )
}
function chart(cancel = resume) {
  show(
    'map',
    '<div class="kicker">' +
      icon('map') +
      ' Mapa údolí</div><canvas id="map" width="1024" height="1024"></canvas><div class="actions">' +
      button('back', 'Zpět', 'cta') +
      '<span style="color:#ffcb50">● Cíl</span><span style="color:#ff8974">● Raptor</span><span style="color:#79edc0">● Garnataurus</span></div>',
    cancel,
  )
  drawMap(true)
  click('back', cancel)
}
let puzzleState
function puzzle(i, finish) {
  const pattern = [
    [0, 1, 2],
    [2, 0, 2, 1],
    [1, 0, 2, 1, 0],
  ][i]
  const tokens = [
    ['sun', 'Slunce'],
    ['leaf', 'List'],
    ['water', 'Řeka'],
  ]
  const state = (puzzleState = { i, pattern, j: 0, finish, ready: false, round: 0 })
  show(
    'puzzle',
    '<div class="kicker">Strážce ' +
      (i + 1) +
      ' / 3</div><h2>Světelný kód</h2><p id="query">Zapamatuj si pořadí symbolů.</p><div class="puzzle">' +
      tokens.map(([n, l], j) => button('r' + j, icon(n) + l, '')).join('') +
      '</div><div class="actions">' +
      button('again', 'Přehrát znovu', 'cta') +
      button('back', 'Zpět') +
      '</div>',
    resume,
  )
  function replay() {
    state.ready = false
    state.j = 0
    state.round++
    const n = state.round
    function later(fn, t) {
      setTimeout(() => {
        if (mode === 'puzzle' && puzzleState === state && state.round === n) fn()
      }, t)
    }
    $('query').textContent = 'Zapamatuj si pořadí symbolů.'
    for (let j = 0; j < 3; j++) $('r' + j).classList.remove('lit')
    pattern.forEach((v, j) => {
      later(
        () => {
          $('r' + v).classList.add('lit')
          tone(350 + v * 130, 350 + v * 130, 0.56)
        },
        450 + j * 713,
      )
      later(() => $('r' + v).classList.remove('lit'), 962 + j * 713)
    })
    later(
      () => {
        state.ready = true
        $('query').textContent = 'Teď ty! Zopakuj pořadí. 0 / ' + pattern.length
      },
      430 + pattern.length * 713,
    )
  }
  for (let j = 0; j < 3; j++)
    click('r' + j, () => {
      if (!state.ready) return
      if (j !== pattern[state.j]) {
        state.ready = false
        sfx('bad')
        $('query').textContent = 'Zkus to znovu. Sleduj světla.'
        const n = state.round
        setTimeout(() => {
          if (puzzleState === state && mode === 'puzzle' && n === state.round) replay()
        }, 1030)
        return
      }
      state.j++
      tone(350 + j * 130, 350 + j * 130, 0.42)
      $('query').textContent = 'Správně! ' + state.j + ' / ' + pattern.length
      if (state.j === pattern.length) {
        resume()
        finish(i)
      }
    })
  click('again', replay)
  click('back', resume)
  replay()
}
function retry() {
  game.retry()
  resume()
}
function loss(p) {
  show(
    'loss',
    '<div class="kicker">Zpátky do bezpečí</div><h2>Další pokus</h2><p>' +
      p +
      '</p><div class="actions">' +
      button('retry', 'Od posledního úkolu', 'cta') +
      button('menu', 'Hlavní nabídka') +
      '</div>',
    retry,
  )
  click('retry', retry)
  click('menu', title)
}
function win(elapsed) {
  show(
    'win',
    '<div class="kicker">' +
      icon('star') +
      ' 6 / 6 kapitol</div><h2>Údolí je v bezpečí!</h2><p>Garnataurus našel své stádo. Když se Kobalt přiblížil, maličký se postavil mezi vás. Zachránili jste jeden druhého.</p><p>Čas výpravy  ·  ' +
      Math.floor(elapsed / 60) +
      ' min ' +
      Math.floor(elapsed % 60) +
      ' s</p><div class="actions">' +
      button('retry', 'Hrát znovu', 'cta') +
      button('menu', 'Hlavní nabídka') +
      '</div>',
    title,
  )
  click('menu', title)
  click('retry', () => start())
}
function note(msg, n = 2.3) {
  $('notice').hidden = false
  $('notice').textContent = msg
  toast = time + n
}
function say(msg, n = 6) {
  $('talk').hidden = false
  $('talk').innerHTML = '<b>' + icon('radio') + ' Klára  ·  vysílačka</b>' + msg
  tip = time + n
  tone(923, 1186, 0.129, 0.072, 0.15)
}
const ui = {
  note,
  say,
  puzzle,
  win,
  loss,
  clear() {
    tip = toast = 0
    dronePos = null
  },
  scene(msg) {
    change('movie')
    $('sceneText').textContent = msg
  },
  face(a, b) {
    yaw = a
    pitch = b
  },
  yaw: () => yaw,
  pitch: () => pitch,
}
function controls() {
  document.documentElement.classList.toggle('touch', touch)
  if (!touch) {
    $('pause').title += ' (Esc)'
    $('mapKey').title += ' (M)'
  }
  for (let b of document.querySelectorAll('[data-icon]')) b.innerHTML = icon(b.dataset.icon)
  $('sound').onclick = () => audio(true)
  $('full').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {}
  }
  $('btm').innerHTML = info
    .map(
      ([i, l, c], j) =>
        '<div class="stat" style="color:' +
        c +
        '">' +
        icon(i) +
        '<label>' +
        l +
        '</label><i><em id="bar' +
        j +
        '"></em></i></div>',
    )
    .join('')
  $('tools').innerHTML = tools
    .map(
      ([k, i, l]) =>
        '<button class="tool" aria-label="' +
        l +
        '" title="' +
        l +
        '" id="tool' +
        k +
        '">' +
        (touch ? '' : '<kbd>' + k + '</kbd>') +
        icon(i) +
        '<small></small></button>',
    )
    .join('')
  for (const [k] of tools) if (k !== 'R') click('tool' + k, () => game.gear(k))
  // Další prst při držení páčky nemusí vyvolat click. Střílíme hned při dotyku.
  for (const id of ['toolR', 'defend']) {
    const shoot = () => {
      if (mode === 'game' && (id !== 'defend' || game.closestThreat())) game.gear('R')
    }
    $(id).onpointerdown = (event) => {
      if (event.button !== 0) return
      event.preventDefault()
      shoot()
    }
    $(id).onclick = (event) => {
      if (event.detail === 0) shoot()
    }
  }
  click('drone', () => game.gear('G'))
  click('pause', pause)
  click('mapKey', () => chart())
  click('radar', () => chart())
  click('pack', () => pack())
  click('use', () => game.use())
  click('prompt', () => (needsCrouch(game.s, game.data) ? game.gear('C') : game.use()))
  onkeydown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
    let k = e.code
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft'].includes(k)) e.preventDefault()
    if (mode === 'title') {
      if (k === 'Enter') $('start').click()
      return
    }
    if (mode !== 'game') {
      if (mode === 'movie' || mode === 'loading') return
      if (
        k === 'Escape' ||
        (mode === 'map' && k === 'KeyM') ||
        (mode === 'pack' && k === 'KeyB') ||
        (k === 'KeyP' && mode === 'pause')
      )
        back?.()
      if (mode === 'puzzle' && /^Digit[123]$/.test(k)) $('r' + (+k.at(-1) - 1)).click()
      return
    }
    keys[k] = true
    if (k === 'KeyE' || k === 'Space') game.use()
    if (k === 'KeyM') chart()
    if (k === 'KeyB') pack()
    if (k === 'Escape' || k === 'KeyP') pause()
    if (/^Key[QRXFCG]$/.test(k)) game.gear(k.slice(-1))
  }
  onkeyup = (e) => (keys[e.code] = false)
  onblur = () => {
    resetKeys()
    if (mode === 'game') pause()
  }
  function look(dx, dy) {
    const scale = zoom ? 0.00098 : 0.0032
    if (dronePos) {
      flyYaw -= dx * scale
      flyPitch = clamp(flyPitch - dy * scale, -1.56, 0.32)
    } else {
      yaw -= dx * scale
      pitch = clamp(pitch - dy * scale, -1.48, 1.48)
    }
  }
  view.onpointerdown = (e) => {
    if (mode !== 'game' || document.pointerLockElement || e.button !== 0) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, len: 0 }
    view.setPointerCapture(e.pointerId)
  }
  view.onpointermove = (e) => {
    if (drag?.id !== e.pointerId || mode !== 'game') return
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y
    drag.len += Math.hypot(x, y)
    drag.x = e.clientX
    drag.y = e.clientY
    look(x, y)
  }
  view.onpointerup = (e) => {
    if (e.pointerType === 'mouse' && drag?.len < 4)
      view.requestPointerLock?.()?.catch(() => note('Rozhlížej se tažením myši.'))
    drag = null
  }
  document.onpointerlockchange = () => {
    drag = null
    if (!document.pointerLockElement && mode === 'game' && aimed) pause()
    aimed = !!document.pointerLockElement
  }
  document.onmousemove = (e) => {
    if (document.pointerLockElement && mode === 'game') look(e.movementX * 0.72, e.movementY * 0.72)
  }
  let pad = $('pad')
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId)
    pad.onpointermove(e)
  }
  pad.onpointermove = (e) => {
    if (!pad.hasPointerCapture(e.pointerId)) return
    let r = pad.getBoundingClientRect(),
      x = e.clientX - r.left - 52,
      y = e.clientY - r.top - 52,
      n = Math.max(34, Math.hypot(x, y))
    joy = [x / n, -y / n]
    pad.firstChild.style.transform = 'translate(' + joy[0] * 32 + 'px,' + -joy[1] * 32 + 'px)'
  }
  pad.onlostpointercapture = () => {
    joy = [0, 0]
    pad.firstChild.style.transform = ''
  }
  let overWater = false
  $('run').onpointerdown = (e) => {
    overWater = false
    e.currentTarget.setPointerCapture(e.pointerId)
    runTouch = true
  }
  // Při přejetí na kapku zůstává prst zachycený na běhu až do zvednutí.
  $('run').onpointermove = (e) => {
    if (!runTouch || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const inside = $('defend').contains(document.elementFromPoint(e.clientX, e.clientY))
    if (inside && !overWater && game.closestThreat()) game.gear('R')
    overWater = inside
  }
  $('run').onlostpointercapture = () => (runTouch = false)
}

function needsCrouch(s, a) {
  return touch && s.step === 6 && !a.crouch
}

function suggestedTool(s, a) {
  if (!touch) return
  if (a.drone) return 'G'
  if (a.danger >= 0.54) return 'R'
  if (needsCrouch(s, a)) return 'C'
  if (s.step === 9 || a.goal.key === 'wait') return 'X'
  if (s.step === 11 && !a.flash) return 'F'
}

function defenseButton(a) {
  const threat = game.closestThreat()
  const button = $('defend')
  button.hidden = !threat
  if (!threat) return
  const { angle, distance } = threat
  const direction =
    Math.abs(angle) > 2.35 ? 'Za tebou' : Math.abs(angle) < 0.79 ? 'Vpředu' : angle > 0 ? 'Vpravo' : 'Vlevo'
  button.classList.toggle('armed', a.pendingShot)
  $('direction').textContent = a.pendingShot ? 'Zaměřeno' : direction
  $('distance').textContent = a.waterCD > 0 ? 'Za ' + Math.ceil(a.waterCD) + ' s' : Math.ceil(distance) + ' m'
}

let hudTick = 0
function hudFrame(dt) {
  const a = game.data,
    s = game.s,
    m = a.goal,
    idx = stages[s.step],
    hudGoal = $('guide')
  $('talk').hidden = time > tip
  $('notice').hidden = time > toast
  $('veil').style.opacity = a.danger * 0.79
  const v = a.aim.clone()
  v.y = a.near ? m.p.y + 0.59 : floor(v.x, v.z) + 1.2
  const proj = v.clone().project(camera),
    edge = proj.z > 1 || Math.abs(proj.x) > 0.88
  const x = proj.z > 1 ? Math.sign(proj.x) * -1 : proj.x
  hudGoal.style.left = 50 + clamp(x, -0.89, 0.89) * 50 + '%'
  hudGoal.style.top =
    50 - clamp(proj.z > 1 ? 0 : proj.y, innerWidth < 630 && time < tip ? -0.04 : -0.35, 0.37) * 50 + '%'
  hudGoal.hidden = (a.near && !dronePos) || level !== 0
  hudTick -= dt
  if (hudTick > 0 && !loadView) return
  hudTick = 0.089
  loadView = false
  const qty = { 4: s.bag.length - 1 + '/3', 8: s.nets.length + '/2', 12: s.runes.length + '/3' }[s.step] || ''
  $('chapter').textContent = '0' + (idx + 1) + ' / 06   ·   ' + chapters[idx]
  $('task').textContent = m.title + (qty ? '   ' + qty : '')
  $('hint').innerHTML = level
    ? 'Vrať se po schodech do přízemí.'
    : a.action
      ? 'Ustup od sítě a počkej na raptora.'
      : m.hint
  $('pack').innerHTML = icon('bag') + s.bag.length + ' / 6'
  const h = [a.health, a.trust, a.stamina, a.danger * 100]
  h.forEach((v, i) => ($('bar' + i).style.width = Math.max(0, v) + '%'))
  hudGoal.innerHTML =
    '<span>' +
    icon(s.step < 3 ? 'footprint' : 'flag') +
    '</span><b>' +
    Math.ceil(range(pos, m.p)) +
    ' m</b>' +
    (edge ? '<i style="' + (x < 0 ? 'right' : 'left') + ':100%">' + (x < 0 ? '◀' : '▶') + '</i>' : '')
  const b = $('prompt')
  b.hidden = dronePos || !a.near || (!!a.action && a.action.idx === m.idx)
  if (!b.hidden) {
    b.innerHTML = needsCrouch(s, a)
      ? icon('hide') + 'Přikrčit se'
      : (touch ? icon('hand') : '<kbd>E</kbd>') + m.act
  }
  if (touch) defenseButton(a)
  const suggested = suggestedTool(s, a)
  for (let [k, i, l, key] of tools) {
    let b = $('tool' + k),
      cool = typeof a[key] === 'number' && a[key] > 0
    b.classList.toggle('suggested', !cool && suggested === k)
    b.classList.toggle('on', a[key] === true)
    b.classList.toggle('wait', cool)
    b.lastChild.textContent = cool ? Math.ceil(a[key]) : ''
  }
  $('drone').hidden = !dronePos
  if (dronePos)
    $('drone').innerHTML =
      'Dron · ' + Math.ceil(a.flight) + ' s · ' + (touch ? 'Návrat ' + cue('drone') : 'G pro návrat')
  drawMap(false)
}
function playFrame(dt) {
  let k = (...s) => +s.some((i) => keys[i])
  let x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + joy[0],
    z = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') + joy[1]
  const a = game.data
  if (a.drone && !dronePos) {
    flyYaw = yaw
    flyPitch = -0.89
    dronePos = pos.clone()
    dronePos.y += 27
  }
  if (!a.drone) dronePos = null
  zoom = !!keys.KeyZ
  const speed = dronePos ? 13.5 : a.crouch ? 1.88 : indoors ? 2.54 : 4.29,
    running = !dronePos && !a.crouch && !a.exhaust && (runTouch || k('ShiftLeft', 'ShiftRight'))
  let r = (speed * (running ? 1.95 : 1) * dt) / Math.max(1, Math.hypot(x, z)),
    angle = dronePos ? flyYaw : yaw
  let dx = (Math.cos(angle) * x - Math.sin(angle) * z) * r,
    dz = (-Math.sin(angle) * x - Math.cos(angle) * z) * r
  if (dronePos) {
    dronePos.x = clamp(dronePos.x + dx, -143, 182)
    dronePos.z = clamp(dronePos.z + dz, -142, 160)
  } else if (x || z) {
    let j = Math.max(1, Math.ceil(r / 0.071))
    for (let n = 0; n < j; n++) stepOnFoot(dx / j, dz / j)
    foot -= Math.hypot(dx, dz)
    if (foot <= 0) {
      tone(264, 91, 0.144, a.crouch ? 0.013 : 0.049, 0, 'noise')
      foot = running ? 1.751 : 1.55
    }
  }
  pos.y = floor(pos.x, pos.z) + (a.crouch ? 1.066 : 1.62)
  game.update(dt, time, !!(x || z) && !dronePos, running)
  if (mode !== 'game') return
  const orig = pos.clone()
  if (dronePos) pos.copy(dronePos)
  camera.rotation.set(dronePos ? flyPitch : pitch, angle, 0, 'YXZ')
  lens(zoom ? 25 : innerWidth < 630 ? 83 : 72)
  blaster.visible = !dronePos && a.waterCD > 1.3 && Math.cos(a.sprayYaw - yaw) > 0.7
  if (blaster.visible) {
    let z = clamp((a.waterCD - 1.3) * 3, 0, 1)
    blaster.position.set(0.19, -0.18 - (1 - z) * 0.47, -0.418 + Math.max(0, a.splash) * 0.12)
    blaster.rotation.set(0.15 + Math.max(0, a.splash) * 0.3, 0.24, -0.11)
  }
  torch.intensity = a.flash && !dronePos ? 31 : 0
  torch.position.copy(pos)
  torch.target.position.copy(camera.getWorldDirection(new V()).add(pos))
  fly.visible = !indoors && !dronePos && a.night > 0.51
  fly.position.copy(pos)
  fly.position.y += Math.sin(time) * 0.41
  fly.rotation.y = time * 0.029
  render(time, a.night, a.flash, !!dronePos)
  pos.copy(orig)
  hudFrame(dt)
}
function lens(f) {
  if (camera.fov !== f) {
    camera.fov = f
    camera.updateProjectionMatrix()
  }
}
function frame(now) {
  requestAnimationFrame(frame)
  let dt = Math.min(0.09, (now - prev) / 1000 || 0.016)
  prev = now
  if (mode === 'game') {
    time += dt
    light.intensity = 0
    playFrame(dt)
  } else if (menuCam || mode === 'movie') {
    time += dt
    torch.intensity = 0
    const portrait = innerWidth / innerHeight < 0.91
    const [cam, target] = menuCam ? game.cover(time, dt, portrait) : game.finale(time, dt)
    lens(menuCam ? (portrait ? 66 : Math.max(44, 69 / camera.aspect)) : 49)
    pos.copy(cam)
    camera.lookAt(target)
    light.position.set(6, 5, -4)
    light.intensity = menuCam ? 1.13 : 1.41
    fly.position.copy(cam)
    fly.visible = true
    fly.rotation.y = time * 0.03
    render(time, menuCam ? 0.085 : 0.7)
  }
}
async function boot() {
  $('load').innerHTML = icon('footprint') + 'Připravuji Slunečné údolí…'
  await setup()
  $('load').innerHTML = icon('footprint') + 'Hledám dinosauří stopy…'
  await new Promise((ok) => setTimeout(ok, 1))
  scene.add(camera)
  blaster = waterToy(camera)
  blaster.visible = false
  game = story(ui)
  map = cartography()
  fly = sparks(scene)
  controls()
  title()
  if (TEST)
    window.qa = {
      scene,
      game,
      ui,
      pos,
      camera,
      teleport,
      stepOnFoot,
      renderer,
      read,
      get level() {
        return level
      },
      get mode() {
        return mode
      },
      get puzzle() {
        return puzzleState
      },
      resume,
      start,
      playFrame,
    }
  frame(performance.now())
  $('load').hidden = true
}
boot().catch((e) => {
  console.error(e)
  $('load').textContent = 'Hra se nenačetla. ' + e.message
})
