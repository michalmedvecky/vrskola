import * as T from 'three'
import { scene, X, Z, V, floorHeight, clamp, obstacles } from '../src/world.js'
import { rooms } from '../src/rooms.js'
import { venues } from '../src/venues.js'
import { pos, level, teleport } from './engine.js'
import { field, range as d } from './cesty.js'
import { dinosaur, node, oval, bake } from './zvirata.js'
import { prop, sanctuary } from './veci.js'
import { sfx, tone, touch, cue } from './ui.js'

export const chapters = [
  'Záhadné stopy',
  'Tajemství louky',
  'První přátelství',
  'Léčka na smečku',
  'Útěk k řece',
  'Strážci údolí',
]
export const stages = [0, 0, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5]
export const names = ['Blesk', 'Echo', 'Stopař', 'Stín', 'Kobalt']
export const at = (u, v) => new V(X(u), 0, Z(v))
export const loc = (r, x, z, y = 0) =>
  new V(x, y, z).applyQuaternion(r.group.quaternion).add(r.group.position)
export function down(p) {
  p.y = floorHeight(p.x, p.z)
  return p
}
const turns = (p, t) => Math.atan2(t.x - p.x, t.z - p.z)
const arc = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const waterRange = 12
const shotAngle = (target) => turns(pos, target.p) - Math.PI
const coords = (p) => [p.x, p.z]
const vector = ([x, z]) => new V(x, 0, z)
const savekey = 'Garnataurus.udoli.v1'
export function read() {
  try {
    const s = JSON.parse(localStorage.getItem(savekey))
    if (s?.v === 1 && s.step >= 0 && s.step < 14) return s
  } catch {}
}
export function erase() {
  try {
    localStorage.removeItem(savekey)
  } catch {}
}
export function story(ui) {
  const gate = down(at(1219, 383))
  obstacles.push({
    name: 'Brána',
    x: gate.x,
    z: gate.z,
    w: 3.48,
    d: 0.58,
    c: Math.cos(0.83),
    s: Math.sin(0.83),
  })
  const park = field(true),
    path = field(false),
    site = node(scene)
  const F = (x, z) => down(park.free(at(x, z)))
  const start = loc(rooms[7], 1.27, -0.575)
  const stock = [
    [
      'radio',
      'Vysílačka',
      'Vezmi vysílačku ze stolu',
      touch ? `Srub 54 · Klepni na žlutou ruku ${cue('hand')}.` : 'Srub 54  ·  společná místnost',
      loc(rooms[7], 1.34, -2.015, 0.807),
      loc(rooms[7], 1.34, -0.864),
      rooms[7],
    ],
    [
      'fruit',
      'Jablka',
      'Najdi košík jablek',
      'Jídelna  ·  první řada stolů',
      loc(rooms[9], -1.48, 7.334, 0.8),
      loc(rooms[9], -0.17, 7.34),
      rooms[9],
    ],
    [
      'kit',
      'Lékárnička',
      'Vyzvedni lékárničku',
      'Budova B  ·  lavička ve vstupní hale',
      loc(venues[0], 2.826, 3.54, 0.519),
      loc(venues[0], 2, 3.54),
      venues[0],
    ],
    [
      'blanket',
      'Deka',
      'Vezmi složenou deku',
      'Srub 44  ·  společná místnost',
      loc(rooms[2], 1.5, -2.015, 0.81),
      loc(rooms[2], 1.16, -0.774),
      rooms[2],
    ],
    [
      'sound',
      'Reproduktory',
      'Vyzvedni reproduktory',
      'Sportovní hala  ·  zadní část',
      loc(venues[2], -6, -1, 0.014),
      loc(venues[2], -5, -1),
      venues[2],
    ],
  ].map(([kind, label, title, hint, p, q, r]) => ({
    kind,
    label,
    title,
    hint,
    p,
    q,
    model: prop(site, kind, p, r.group.rotation.y),
  }))
  const clues = [F(1146, 1083), F(1321, 1140)]
  const prints = clues.map((p, i) => prop(site, 'clue', p, i ? 0.04 : 1.55))
  const dens = [F(1573, 1111), F(1456, 1252), F(1544, 932)]
  const nets = [F(892, 862), F(1153, 846)]
  const traps = nets.map((p) => prop(site, 'trap', p))
  const stops = [F(1124, 726), F(1113, 517)]
  const portal = sanctuary(site, gate)
  const stones = [F(1023, 466), F(1078, 329), F(1255, 483)],
    beacons = stones.map((p) => prop(site, 'beacon', p))
  const approach = down(park.free(gate.clone().add(new V(-3, 0, 3))))
  const sentry = [
    [
      [1009, 970],
      [682, 924],
      [859, 817],
    ],
    [
      [505, 867],
      [385, 790],
      [322, 929],
    ],
    [
      [1293, 1024],
      [1272, 1210],
      [1383, 1124],
    ],
    [
      [1007, 760],
      [947, 613],
      [1174, 703],
    ],
    [
      [1186, 531],
      [1001, 399],
      [1118, 323],
    ],
  ]
  function actor(id) {
    const rig = dinosaur(scene, id),
      p = rig.root.position
    return {
      id,
      rig,
      p,
      rot: 0,
      velocity: 0,
      route: [],
      next: 0,
      stun: 0,
      bait: 0,
      alert: 0,
      wait: 0,
      cycle: 0,
      patrol: id < 0 ? [] : sentry[id].map((a) => F(...a)),
    }
  }
  const friend = actor(-1),
    pack = names.map((n, i) => actor(i))
  const herd = [dinosaur(scene), dinosaur(scene)]
  herd.forEach((a) => (a.root.visible = false))
  const spray = node(scene)
  for (let i = 0; i < 28; i++)
    oval(
      spray,
      (Math.random() - 0.5) * 0.49,
      (Math.random() - 0.5) * 0.5,
      Math.random() * 1.8 - 1,
      0.024,
      0.027,
      0.093,
      0x68eaff,
    )
  bake(spray)
  spray.visible = false
  const pebble = node(scene)
  oval(pebble, 0, 0, 0, 0.068, 0.084, 0.093, 0x777368)
  bake(pebble)
  pebble.visible = false
  let S,
    backup,
    immune,
    health,
    trust,
    stamina,
    danger,
    stay,
    pulse,
    alarm,
    caught,
    night,
    near,
    goal,
    route,
    tick,
    aim,
    prev,
    splash,
    rock,
    saved = true
  const shotOrigin = new V()
  let waterCD,
    pendingShot,
    sprayYaw,
    rockCD,
    whistleCD,
    flash,
    crouch,
    exhaust,
    drone,
    flight,
    elapsed,
    action,
    cinema = 0
  const here = (q, p, angle = 0) => {
    q.p.copy(p)
    q.rot = angle
    q.rig.root.rotation.y = angle
    q.route = []
    q.next = 0
    q.velocity = 0
    q.rig.root.visible = true
  }
  function getBack(s) {
    S = structuredClone(s)
    elapsed = S.elapsed || 0
    cinema = 0
    pulse = 0
    near = false
    caught = false
    immune = 8
    danger = alarm = tick = splash = rock = 0
    prev = null
    exhaust = stay = crouch = drone = false
    pendingShot = false
    sprayYaw = 0
    flight = 26
    waterCD = rockCD = whistleCD = 0
    health = Math.max(65, S.hp || 0)
    trust = S.step < 4 ? 0 : S.step < 6 ? 18 : S.step < 7 ? 65 : 100
    stamina = 100
    night = dark()
    flash = S.step >= 10
    teleport(vector(S.player), S.level)
    ui.face(S.yaw, S.pitch)
    here(friend, down(vector(S.garn)), turns(vector(S.garn), pos) - 1.382)
    pack.forEach((e, i) => {
      let p = e.patrol.find((q) => d(q, pos) > 22 && d(q, friend.p) > 13) || e.patrol[1]
      here(e, p, i)
      Object.assign(e, {
        stun: 0,
        alert: 0,
        bait: 0,
        wait: 0,
        chase: false,
        reaction: null,
        cycle: 0,
        pace: 0,
        rest: 0,
        trapped: false,
      })
    })
    herd.forEach((a) => (a.root.visible = false))
    portal.door.position.y = 0
    site.visible = true
    sync()
    refresh()
    ui.clear()
  }
  function begin(save) {
    if (save) getBack(save)
    else {
      let den = Math.floor(Math.random() * dens.length)
      getBack({
        v: 1,
        step: 0,
        player: coords(start),
        yaw: rooms[7].group.rotation.y,
        pitch: -0.349,
        level: 0,
        garn: coords(dens[den]),
        den,
        bag: [],
        nets: [],
        runes: [],
        elapsed: 0,
      })
    }
    checkpoint()
    ui.say(
      save
        ? 'Jsme zpátky. Žlutá značka ukazuje cestu k dalšímu úkolu.'
        : 'Vzbuď se! Všichni z tábora jsou v bezpečí, ale na louce někdo potřebuje pomoc. Slyšíš tu vysílačku?',
      7,
    )
  }
  function checkpoint() {
    Object.assign(S, {
      hp: health,
      elapsed,
      player: coords(pos),
      garn: coords(friend.p),
      yaw: ui.yaw(),
      pitch: ui.pitch(),
      level,
    })
    backup = structuredClone(S)
    try {
      localStorage.setItem(savekey, JSON.stringify(S))
      saved = true
    } catch {
      saved = false
    }
  }
  function sync() {
    for (let o of stock) o.model.visible = !S.bag.includes(o.kind)
    prints.forEach((o, i) => (o.visible = S.step >= i + 1 && S.step < 4))
    traps.forEach((o, i) => {
      o.visible = S.step >= 8
      o.net.visible = S.nets.includes(i)
      o.bulb.material.color.setHex(o.net.visible ? 0x51fbb7 : 0xffae24)
    })
    for (let j = 0; j < 3; j++) {
      let c = S.runes.includes(j) ? 0x63ffe2 : 0xffae24
      beacons[j].bulb.material.color.setHex(c)
      portal.gems[j].material.color.setHex(c)
    }
    for (const e of pack) {
      e.visible = S.step >= 2 && (e.id !== 4 || S.step >= 9)
      e.rig.root.visible = e.visible
      e.trapped = S.nets.includes(e.id)
      if (e.trapped) here(e, nets[e.id], e.id * 1.65)
    }
  }
  function advance(step, msg) {
    const changed = stages[S.step] !== stages[step]
    S.step = step
    sync()
    refresh()
    checkpoint()
    immune = Math.max(immune, 3.7)
    if (changed) ui.note('Kapitola ' + (stages[step] + 1) + '  ·  ' + chapters[stages[step]], 3.1)
    sfx(changed ? 'friend' : 'ok')
    ui.say(msg, 7)
  }
  function dark() {
    return [0, 0.03, 0.04, 0.055, 0.085, 0.16, 0.22, 0.31, 0.52, 0.62, 0.75, 0.86, 0.96, 1, 1][S.step]
  }
  function goals() {
    const o = (p, title, hint, act, key = '', idx = 0) => ({ p, q: p, title, hint, act, key, idx })
    const collect = (k) => ({ ...stock[k], act: 'Vzít předmět', key: 'item' })
    switch (S.step) {
      case 0:
        return [collect(0)]
      case 1:
        return [o(clues[0], 'Prozkoumej stopu', 'Před sruby C  ·  sleduj žlutou značku', 'Prohlédnout otisk')]
      case 2:
        return [
          o(clues[1], 'Po stopách na louce', 'Další otisky vedou za fotbalovou branku.', 'Prozkoumat stopy'),
        ]
      case 3:
        return [
          o(
            friend.p,
            'Najdi Garnataura',
            'Přibliž se pomalu a prohlédni mu ocásek.',
            'Prohlédnout ocásek',
            'pal',
          ),
        ]
      case 4:
        return [1, 2, 3].filter((i) => !S.bag.includes(stock[i].kind)).map(collect)
      case 5:
        return [
          o(
            friend.p,
            'Ošetři Garnataura',
            'Vrať se k němu s jídlem, dekou a lékárničkou.',
            'Ošetřit ocásek a dát mu jablka',
            'pal',
          ),
        ]
      case 6:
        return [
          o(
            friend.p,
            'Získej si jeho důvěru',
            crouch
              ? touch
                ? `Pohlaď ho klepnutím na ruku ${cue('hand')}.`
                : 'Pohlaď ho klávesou E.'
              : touch
                ? `Přikrč se klepnutím na postavu ${cue('hide')}.`
                : 'Přikrč se klávesou C a jemně ho pohlaď.',
            'Pohladit Garnataura',
            'pal',
          ),
        ]
      case 7:
        return [collect(4)]
      case 8:
        return nets
          .map((p, i) =>
            o(
              p,
              'Nastraž zvukové pasti',
              i ? 'Volejbalové hřiště' : 'U ohniště pod lanovým centrem',
              'Zapnout zvukovou návnadu',
              'net',
              i,
            ),
          )
          .filter((q) => !S.nets.includes(q.idx))
      case 9:
        return [
          o(
            friend.p,
            'Přivolej Garnataura',
            touch
              ? `Přijď k němu a klepni na píšťalku ${cue('whistle')}.`
              : 'Vrať se k němu a zapískej klávesou X.',
            'Zapískat a vyrazit',
            'pal',
          ),
        ]
      case 10:
      case 11: {
        const i = S.step - 10
        if (stay || d(friend.p, pos) > 17)
          return [
            o(
              friend.p,
              'Počkej na Garnataura',
              touch
                ? `Přivolej ho píšťalkou ${cue('whistle')}. Raptory zažeň vodou ${cue('water')}.`
                : 'Písknutím X ho přivoláš. Raptory zažeň vodou.',
              'Přivolat',
              'wait',
            ),
          ]
        return [
          o(
            stops[i],
            i ? 'Doveď ho na břeh' : 'Doprovod k lanovému centru',
            touch
              ? `Držte se spolu. Na raptory použij vodu ${cue('water')}.`
              : 'Držte se spolu. Raptory zažeň vodou (R).',
            'Potvrdit bezpečný průchod',
            'escort',
          ),
        ]
      }
      case 12:
        return stones
          .map((p, i) =>
            o(
              p,
              'Rozsviť tři strážce',
              'U každého sloupu zopakuj světelný kód.',
              'Probudit strážce',
              'rune',
              i,
            ),
          )
          .filter((q) => !S.runes.includes(q.idx))
      default:
        return [
          o(
            approach,
            'Otevři bránu údolí',
            'Přiveď Garnataura až k bráně u Sázavy.',
            'Odemknout bránu',
            'gate',
          ),
        ]
    }
  }
  function refresh() {
    let list = goals().sort((a, b) => d(a.q, pos) - d(b.q, pos))
    goal = list[0]
    route = path.route(pos, goal.q)
    if (!route.length) route = [goal.q]
    let r = d(pos, goal.p)
    let len = 0,
      q = pos
    for (let p of route) {
      len += d(q, p)
      q = p
    }
    const pal = goal.key === 'pal' || goal.key === 'wait'
    near = level === 0 && r < (pal ? 3.9 : goal.key === 'item' ? 2.36 : 3.1) && len < (pal ? 5.4 : 3.75)
    aim = route.find((p) => d(p, pos) > 1.65) || goal.q
    if (near || d(pos, goal.q) < 1.9) aim = goal.p
    tick = 0.31
  }
  function finishPuzzle(index) {
    if (S.step !== 12 || S.runes.includes(index)) return
    S.runes.push(index)
    advance(
      S.runes.length === 3 ? 13 : 12,
      [
        'Zelený paprsek! Ještě zbývají dva strážci.',
        'Slyším od řeky dunění. Zbývá jediný strážce.',
        'Zámek povolil! Za branou už čeká jeho stádo.',
      ][S.runes.length - 1],
    )
  }
  function use() {
    if (drone) {
      drone = false
      return
    }
    refresh()
    if (!near) {
      ui.note(level ? 'Sejdi do přízemí.' : 'Přibliž se ke žluté značce.')
      return
    }
    const step = S.step
    if (goal.key === 'item') S.bag.push(goal.kind)
    switch (step) {
      case 0:
        advance(
          1,
          touch
            ? 'Tady Klára! Tahem prstu se otoč ke dveřím. Páčkou vlevo vyjdi ven. Před srubem 54 jsou obří otisky!'
            : 'Tady Klára ze záchranné stanice. Otoč se ke dveřím a vyjdi ven. Před srubem 54 jsou obří otisky!',
        )
        break
      case 1:
        advance(
          2,
          `Modří raptoři! Odlákej je kamínkem ${touch ? cue('rock') : '(Q)'}. Když tě honí, ${touch ? 'klepni na kapku ' + cue('water') : 'stiskni R'}. Voda míří i za tebe!`,
        )
        break
      case 2:
        advance(
          3,
          'Vedle otisků je vidět rýha po ocásku. Je to Garnataurus! Sleduj značku a přibliž se bez běhu.',
        )
        break
      case 3:
        trust = 18
        advance(
          4,
          'Má poraněný ocásek. Obstarej jablka v jídelně, deku ve srubu 44 a lékárničku v budově B. ' +
            (touch ? `Mapu otevřeš vpravo nahoře ${cue('map')}.` : 'Mapa je pod M.'),
        )
        break
      case 4: {
        const complete = S.bag.length === 4
        advance(
          complete ? 5 : 4,
          complete
            ? 'Máš všechno. Vrať se na louku a ošetři kamaráda.'
            : 'V batohu už máš ' + (S.bag.length - 1) + ' ze 3 zásob. Sleduj značku k dalšímu předmětu.',
        )
        break
      }
      case 5:
        health = 100
        trust = 65
        advance(6, 'Už zase stojí! Stále se trochu bojí. Přikrč se a pohlaď ho po čumáku.')
        break
      case 6:
        if (!crouch) {
          ui.note(touch ? 'Klepni dole na skrčenou postavu.' : 'Nejdřív se přikrč pomocí C.')
          return
        }
        trust = 100
        crouch = false
        S.bag = ['radio', 'whistle']
        advance(
          7,
          'Věří ti! Nech ho ukrytého na louce. V hale najdeš reproduktory se zvukem dinosauřího volání.',
        )
        break
      case 7:
        advance(
          8,
          'Polož reproduktory do připravených sítí u ohniště a na hřišti. Než zvuk přiláká raptory, odstup.',
        )
        break
      case 8: {
        if (action && action.idx === goal.idx) {
          ui.note('Odstup od sítě a počkej.')
          return
        }
        if (action) {
          ui.note('Nejprve počkej na první past.')
          return
        }
        action = { idx: goal.idx, t: 0 }
        sfx('call')
        ui.say('Raptor běží za zvukem. Ustup alespoň čtyři metry od sítě!', 5)
        break
      }
      case 9:
        whistle()
        break
      case 10:
      case 11:
        if (goal.key === 'wait') {
          stay = true
          whistle()
          return
        }
        if (d(friend.p, goal.p) > 7) {
          ui.note('Chvíli počkej na Garnataura.')
          return
        }
        advance(
          step + 1,
          step === 10
            ? 'Dál k řece! Stopař vycítí Garnataura i ve tmě.' +
                (flash ? '' : touch ? ` Klepni na svítilnu ${cue('light')}.` : ' Zapni svítilnu klávesou F.')
            : 'Tady je vchod do údolí. Rozsviť tři strážce. Zapamatuj si, v jakém pořadí blikají.',
        )
        break
      case 12:
        ui.puzzle(goal.idx, finishPuzzle)
        break
      case 13:
        if (d(friend.p, approach) > 8) {
          stay = false
          ui.note('Garnataurus musí být u brány s tebou.')
          return
        }
        cinema = 0.001
        S.step = 14
        ui.scene('Kobalt zatarasil cestu!')
        sfx('roar')
        break
    }
  }
  function whistle() {
    if (S.step === 9) {
      if (d(pos, friend.p) > 5) {
        ui.note('Přijď ke Garnataurovi blíž.')
        return
      }
      sfx('call')
      stay = false
      advance(10, 'Jde za tebou! Vyražte kolem hřiště. Písknutím ho můžeš zastavit a znovu přivolat.')
      return
    }
    if (S.step < 10) {
      ui.note('Píšťalku použiješ po nastražení obou pastí.')
      return
    }
    if (whistleCD > 0) return
    stay = d(pos, friend.p) > 7 ? false : !stay
    whistleCD = 1
    sfx('call')
    ui.note(stay ? 'Garnataurus čeká.' : 'Garnataurus tě následuje.')
    refresh()
  }
  function gear(k) {
    if (k === 'G') {
      if (!drone && flight < 4) {
        ui.note('Dron se nabíjí.')
        return
      }
      pendingShot = false
      drone = !drone
      return
    }
    if (drone) return
    if (k === 'X') return whistle()
    if (k === 'C') {
      crouch = !crouch
      if (S.step === 6) refresh()
      ui.note(crouch ? 'Tichá chůze' : 'Normální chůze')
      return
    }
    if (k === 'F') {
      flash = !flash
      return
    }
    if (k === 'Q' && rockCD <= 0) {
      rockCD = 5
      rock = 0.64
      sfx('throw')
      const angle = ui.yaw()
      prev = pos.clone()
      let to = pos.clone()
      for (let j = 1; j <= 16; j++) {
        const p = pos.clone().add(new V(-Math.sin(angle) * j, 0, -Math.cos(angle) * j))
        if (!path.straight(pos, p)) break
        to = p
      }
      pebble.to = down(to)
      pebble.visible = true
    }
    if (k === 'R') {
      const threat = closestThreat()
      if (threat && (waterCD > 0 || !threat.clear || threat.distance > waterRange)) {
        pendingShot = true
        ui.note(
          waterCD > 0 ? 'Výstřel počká na doplnění vody.' : 'Výstřel počká na volnou cestu do 12 m.',
          1.5,
        )
      } else if (waterCD <= 0) fire(threat?.enemy)
    }
  }

  // Při honičce má přednost útočník, kterého můžeme opravdu zasáhnout.
  function closestThreat() {
    if (drone || level !== 0) return null
    let best = null
    for (const enemy of pack) {
      if (!enemy.chase || !enemy.visible || enemy.trapped || enemy.stun > 0) continue
      const distance = d(pos, enemy.p)
      const clear = path.straight(pos, enemy.p)
      if (!best || (clear && !best.clear) || (clear === best.clear && distance < best.distance)) {
        best = { enemy, distance, clear, angle: arc(ui.yaw() - shotAngle(enemy)) }
      }
    }
    return best
  }

  function fire(target) {
    pendingShot = false
    waterCD = 2
    splash = 0.45
    sfx('water')
    spray.visible = true
    shotOrigin.copy(pos)
    sprayYaw = target ? shotAngle(target) : ui.yaw()
    let hit = false
    for (const e of pack) {
      if (
        !e.visible ||
        e.trapped ||
        level !== 0 ||
        d(pos, e.p) > waterRange ||
        Math.abs(arc(shotAngle(e) - sprayYaw)) >= 0.78 ||
        !path.straight(pos, e.p)
      )
        continue
      e.stun = 6.7
      e.alert = 0
      e.chase = false
      e.reaction = null
      e.next = 0
      e.bait = 0
      hit = true
    }
    ui.note(
      hit ? (target ? names[target.id] + ' ustupuje!' : 'Zásah! Raptor ustupuje.') : 'Dosah vody je 12 m.',
      1.4,
    )
  }

  // Jedno klepnutí odpovídá jednomu výstřelu. Po skončení honičky požadavek zanikne.
  function tryPendingShot() {
    const threat = closestThreat()
    if (!threat) pendingShot = false
    else if (waterCD <= 0 && threat.clear && threat.distance <= waterRange) fire(threat.enemy)
  }

  function move(e, target, speed, t, dt, look = target, mood = 0) {
    e.next -= dt
    if (!target) {
      e.route = []
      e.next = 0
    } else if (e.next <= 0 || (!e.route.length && d(e.p, target) > 1.3 && e.next < 0.21)) {
      e.route = park.route(e.p, target)
      e.next = 0.52 + Math.random() * 0.17
    }
    let p = e.route[0]
    while (p && d(e.p, p) < 0.15) {
      e.route.shift()
      p = e.route[0]
    }
    if (p) {
      const ratio = Math.min(1, (speed * dt) / Math.max(0.001, d(e.p, p)))
      e.p.x += (p.x - e.p.x) * ratio
      e.p.z += (p.z - e.p.z) * ratio
      down(e.p)
    }
    if (p || look) e.rot += arc(turns(e.p, p || look) - e.rot) * Math.min(1, dt * 7)
    const root = e.rig.root
    if (e === friend) {
      // Mládě při zastavení nastaví svůj profil k hráči.
      let face = p ? e.rot : e.rot - 1.382
      root.rotation.y += arc(face - root.rotation.y) * Math.min(1, dt * 7)
    } else root.rotation.y = e.rot
    e.velocity = p ? speed : 0
    e.rig.update(t, dt, e.velocity, look ? arc(turns(e.p, look) - e.rot) : 0, mood)
    const m = e.rig.shadow
    m.rotation.x =
      -Math.PI * 0.5 - (floorHeight(e.p.x, e.p.z + 0.35) - floorHeight(e.p.x, e.p.z - 0.35)) / 0.7
    m.rotation.y = (floorHeight(e.p.x + 0.35, e.p.z) - floorHeight(e.p.x - 0.35, e.p.z)) / 0.7
  }
  function loss(reason) {
    if (caught) return
    caught = true
    sfx('bad')
    ui.loss(reason)
  }
  function ai(dt, t, moving, running) {
    let together = S.step >= 10,
      dist = d(pos, friend.p)
    move(
      friend,
      together && !stay && dist > 2.65 ? pos : null,
      dist > 9 ? 7.34 : 4.7,
      t,
      dt,
      dist < 12 ? pos : null,
      S.step < 6 ? -0.52 : dist < 4 ? 0.53 : 0,
    )
    danger = 0
    alarm -= dt
    immune -= dt
    pulse -= dt
    if (action) {
      traps[action.idx].bulb.material.color.setHex(Math.sin(t * 9) > 0 ? 0xfff388 : 0xff6420)
      action.t += dt
      if (Math.floor(action.t * 1.35) !== Math.floor((action.t - dt) * 1.35)) tone(359, 898, 0.3, 0.085)
    }
    for (const e of pack) {
      if (!e.visible) continue
      const i = e.id,
        l = d(e.p, pos),
        f = d(e.p, friend.p)
      e.stun -= dt
      e.bait -= dt
      e.alert -= dt
      e.rest -= dt
      if (e.trapped) {
        e.rig.update(t, dt, 0, 0.4, -0.17)
        continue
      }
      let target = null,
        speed = 1.72,
        trap = action?.idx === i
      const see = level === 0 && l < 33 && path.straight(e.p, pos)
      const watch = see && (l < 6 || Math.cos(turns(e.p, pos) - e.rot) > 0.22)
      const radius = (crouch ? 6.6 : running ? 27 : 16.5) + (i === 4 ? 4 : 0)
      let found =
        (watch && l < radius) || (see && moving && l < (crouch ? 3 : running ? 18 : 8) * (i === 1 ? 1.8 : 1))
      if (e.stun > 0) {
        target = e.patrol.reduce((p, q) => (d(pos, p) > d(pos, q) ? p : q))
        speed = 3.63
      } else if (trap) {
        target = nets[i]
        speed = 8.12
        if (d(e.p, target) < 1.32 || action.t > 18) {
          if (d(pos, target) < 3.7) {
            target = null
            ui.note('Ustup od sítě alespoň čtyři metry.', 1)
          } else {
            S.nets.push(i)
            action = null
            const done = S.nets.length === 2
            if (done) S.bag = S.bag.filter((k) => k !== 'sound')
            advance(
              done ? 9 : 8,
              names[i] +
                ' je bezpečně uvnitř sítě! ' +
                (done ? 'Přivolej Garnataura.' : 'Teď zapni druhou návnadu.'),
            )
            continue
          }
        }
      } else if (e.bait > 0) {
        target = e.lure
        speed = 4.2
      } else {
        if (immune <= 0 && found) {
          e.alert = 3.35
          e.last = pos.clone()
        }
        let hunt = together && f < (i === 2 ? 29 : 13) && immune <= 0 && park.straight(e.p, friend.p)
        if (i === 4 && e.alert > 0)
          for (let other of pack)
            if (other !== e && other.stun < 0 && d(e.p, other.p) < 27) {
              other.alert = 2
              other.last = e.last
            }
        if (hunt && (f < l + 1 || e.alert <= 0 || i === 2)) target = friend.p
        else if (e.alert > 0) target = e.last
        const chase = !!target
        if (chase) {
          if (!e.chase) {
            e.next = 0
            if (alarm <= 0) {
              sfx('roar')
              ui.note(
                names[i] +
                  (target === friend.p ? ' jde po Garnataurovi!' : ' tě vidí!') +
                  (touch ? ' Klepni na kapku i za běhu!' : '  ·  R zamíří i dozadu'),
              )
              alarm = 4.4
            }
          }
          e.pace += dt
          if (i === 0 && e.pace > 3.6) {
            e.rest = 3.6
            e.pace = 0
          }
          speed = e.rest > 0 ? 1.41 : [6.5, 4.52, 4.41, 5.1, 5.24][i]
          // Jediný krátký nápřah při prvním přiblížení během pronásledování.
          if (e.reaction === null && see && l < 4 && immune <= 0) e.reaction = 1.35
          if (e.reaction > 0) {
            speed = Math.min(speed, 1.2)
            e.reaction -= dt
          } else if (see && l < 1.62 && immune <= 0 && park.open(pos)) {
            loss(names[i] + ' tě dostihl. Příště ho zkus odlákat kamínkem nebo vběhni do budovy.')
            return
          }
          if (hunt && f < 2.1 && pulse <= 0) {
            health -= 19
            pulse = 3.32
            ui.note(touch ? 'Chraň kamaráda! Klepni na kapku.' : 'Chraň kamaráda! Použij vodní pistoli.', 2.5)
            sfx('bad')
            if (health <= 0) {
              loss('Garnataurus potřebuje odpočinek. Zkus se držet blíž a odehnat raptory vodou.')
              return
            }
          }
        } else {
          if (d(e.p, e.patrol[e.cycle]) < 1.5) {
            e.cycle = (e.cycle + 1) % e.patrol.length
            e.wait = i === 3 ? 5 : 1.55
          }
          e.wait -= dt
          if (e.wait <= 0) target = e.patrol[e.cycle]
          e.pace = 0
        }
        e.chase = chase
      }
      if (e.stun > 0 || trap || e.bait > 0) e.chase = false
      if (!e.chase) e.reaction = null
      if (e.stun <= 0)
        danger = Math.max(
          danger,
          e.chase
            ? clamp(1.16 - Math.min(l, together ? f : 99) / 32, 0.54, 1)
            : see
              ? Math.max(0, 0.55 - l / 42)
              : 0,
        )
      move(e, target, speed, t, dt, target, e.chase ? 0.83 : e.stun > 0 ? -0.44 : 0.09)
      if (l < 11 && speed > 3 && Math.floor(t * 4) !== Math.floor((t - dt) * 4)) tone(100, 50, 0.12, 0.19)
    }
  }
  function update(dt, t, moving, running) {
    elapsed += dt
    waterCD -= dt
    rockCD -= dt
    whistleCD -= dt
    splash -= dt
    rock -= dt
    tick -= dt
    night = T.MathUtils.damp(night, dark(), 0.48, dt)
    if (drone) {
      flight = Math.max(0, flight - dt)
      if (flight <= 0) drone = false
    } else flight = Math.min(26, flight + dt * 0.42)
    stamina = clamp(stamina + dt * (running && moving ? -14 : 10), 0, 100)
    if (stamina === 0) exhaust = true
    if (stamina > 27) exhaust = false
    if (pebble.visible) {
      const p = 1 - Math.max(0, rock / 0.64)
      pebble.position.copy(prev).lerp(pebble.to, p)
      pebble.position.y += Math.sin(Math.PI * p) * 2.34
      if (rock <= 0) {
        pebble.visible = false
        tone(400, 120, 0.2, 0.3, 0, 'noise')
        for (let e of pack)
          if (d(e.p, pebble.to) < (e.id === 1 ? 44 : 27)) {
            e.bait = 7
            e.lure = pebble.to.clone()
            e.next = 0
            e.alert = 0
          }
      }
    }
    spray.visible = splash > 0
    if (splash > 0) {
      const a = sprayYaw,
        r = 0.61 + (0.45 - splash) * 24
      spray.position
        .copy(shotOrigin)
        .add(
          new V(
            -Math.sin(a) * r + 0.19 * Math.cos(a),
            -0.155 - r * 0.022,
            -Math.cos(a) * r - 0.19 * Math.sin(a),
          ),
        )
      spray.rotation.y = a
      spray.scale.set(1 + r * 0.22, 1 + r * 0.083, 1)
    }
    if (tick <= 0) refresh()
    if (pendingShot) tryPendingShot()
    ai(dt, t, moving, running)
    if (!caught && danger > 0.74 && Math.floor(t * 1.88) !== Math.floor((t - dt) * 1.88))
      tone(114, 41, 0.25, 0.25)
    if (Math.random() < dt * 0.19 && night < 0.66 && !danger) {
      tone(1980, 3220, 0.23, 0.031)
      tone(2570, 2100, 0.19, 0.03, 0.19)
    }
    if (Math.random() < dt * 0.78 && night > 0.55) tone(3530, 3680, 0.129, 0.012)
  }
  function cover(t, dt, portrait) {
    site.visible = false
    const p = down(at(1194, 1162)),
      base = Math.PI * 0.5
    const offset = (x, z) => down(p.clone().add(new V(z, 0, -x)))
    here(friend, offset(0, 0), base - 1.467)
    friend.rig.update(t, dt, 0, 0.27 + Math.sin(t * 0.8) * 0.16, 0.19)
    pack.forEach((e, i) => {
      e.rig.root.visible = i === 0 || i === 4
      if (!e.rig.root.visible) return
      here(e, i === 0 ? offset(-2.575, -5.24) : offset(3.43, -6.29), base + (i === 0 ? 0.81 : -0.86))
      e.rig.update(t + i, dt, 0, 0, 0.43)
    })
    herd.forEach((a) => (a.root.visible = false))
    const cam = offset(portrait ? -0.3 : -0.53, portrait ? 4.28 : 3.74)
    cam.y = p.y + 1.18 + Math.sin(t * 0.55) * 0.039
    return [cam, new V(p.x, p.y + (portrait ? 0.05 : 0.855), p.z + (portrait ? 0.139 : 1.061))]
  }
  function finale(t, dt) {
    cinema += dt
    let c = cinema
    function spot(x, z) {
      return down(new V(x, 0, z).applyQuaternion(portal.g.quaternion).add(gate))
    }
    const dir = portal.g.rotation.y
    let boss = pack[4],
      r = clamp((c - 3.1) / 2.45, 0, 1)
    for (let e of pack) e.rig.root.visible = e === boss && c < 6.2
    here(boss, spot(1.54 + 5 * r, 3.8 + 6 * r), dir - 1.42 + 2.18 * r)
    boss.rig.update(t, dt, r > 0 ? 6 : 0, 0, 0.92)
    const u = clamp((c - 1.22) / 1.62, 0, 1),
      v = clamp((c - 6) / 3.12, 0, 1)
    here(friend, spot(-2 + 1.29 * u, 2.4 + 1.44 * u - 4.9 * v), dir + 1.32 + v * 1.81)
    friend.rig.update(t, dt, (u > 0 && u < 1) || v > 0 ? 3.5 : 0, 0.14, c > 2 ? 0.999 : 0)
    portal.door.position.y = clamp((c - 3.84) * 2.34, 0, 5.8)
    portal.portal.material.opacity = clamp((c - 4) * 0.36, 0, 0.94)
    for (let i = 0; i < 2; i++) {
      let o = herd[i]
      o.root.visible = c > 5.09
      o.root.position.copy(spot(i ? 1.28 : -1.28, 0.21))
      o.root.rotation.y = dir + (i ? -1.35 : 1.35)
      o.update(t + i, dt, 0, 0.15, 0.4)
    }
    if (c > 2.4 && c - dt <= 2.4) {
      ui.scene('Garnataurus tě kryje! Kobalt couvá.')
      sfx('friend')
    }
    if (c > 5.25 && c - dt <= 5.25) {
      ui.scene('Brána se otevřela. Jeho rodina je tady!')
      sfx('win')
    }
    if (c > 9.75) {
      erase()
      ui.win(elapsed)
    }
    const cam = spot(-0.32, 8.48 + c * 0.26)
    cam.y = gate.y + 1.61 + c * 0.14
    return [cam, new V(gate.x, gate.y + 1.89, gate.z)]
  }
  function reset() {
    action = null
    pebble.visible = spray.visible = false
  }
  return {
    get s() {
      return S
    },
    get data() {
      return {
        night,
        goal,
        near,
        route,
        aim,
        health,
        trust,
        stamina,
        danger,
        stay,
        crouch,
        exhaust,
        waterCD,
        pendingShot,
        sprayYaw,
        rockCD,
        whistleCD,
        flash,
        drone,
        flight,
        splash,
        saved,
        action,
        elapsed,
      }
    },
    get goals() {
      return goals()
    },
    begin(save) {
      reset()
      begin(save)
    },
    retry() {
      reset()
      getBack(backup)
      ui.say('Zpátky v bezpečí. Máš osm vteřin náskok.')
      sfx('ok')
    },
    use,
    gear,
    closestThreat,
    update,
    cover,
    finale,
    pack,
    friend,
    site,
    gate,
    path,
    park,
    refresh,
    stock,
    stops,
    nets,
    stones,
    approach,
  }
}
