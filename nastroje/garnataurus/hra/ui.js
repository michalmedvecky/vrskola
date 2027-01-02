import { V, pads, line, X, Z, obstacles } from '../src/world.js'
const paths = {
  footprint:
    'M11 22C7 20 9 16 6 14L1 8Q0 5 4 7L9 11L10 3Q12 -2 14 3L15 11L21 6Q25 5 22 10L17 16Q17 23 11 22Z',
  play: 'M6 3L21 12L6 21Z',
  pause: 'M6 4H9V20H6ZM15 4H18V20H15Z',
  heart: 'M12 21L3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z',
  logo: 'M2 19L10 6L14 12L17 9L23 19H2ZM7 11L10 13L12 11M15 5A3 3 0 0 1 21 5M3 22H19',
  full: 'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
  sound: 'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
  mute: 'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
  map: 'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22',
  star: 'M12 1L15 8L23 9L17 15L19 23L12 19L5 23L7 15L1 9L9 8Z',
  energy: 'M14 1L3 14H11L10 23L21 9H13Z',
  eye: 'M1 12Q12 -3 23 12Q12 27 1 12ZM9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12',
  key: 'M3 5H21V19H3ZM6 9H7M11 9H12M16 9H17M7 15H17',
  rock: 'M2 14L6 6L15 4L22 11L20 18L9 20ZM6 6L11 12L22 11M11 12L9 20',
  water: 'M12 2C10 6 4 11 5 15A7 7 0 0 0 19 15C20 11 14 6 12 2ZM9 14Q8 17 12 18',
  whistle: 'M3 14A6 6 0 0 1 9 8H21V12L15 15A6 6 0 0 1 3 14ZM8 14H10M14 4L16 1M9 4L8 1',
  light: 'M2 15L11 6L17 12L8 21ZM11 6L12 2L22 12L17 12M18 5L21 2',
  hide: 'M2 18L7 14L13 16L10 21M7 14L12 8L18 13L22 12M13 16L19 21M13 4A2 2 0 1 1 17 4A2 2 0 1 1 13 4',
  drone: 'M7 11H17V16H7ZM7 12L4 6M17 12L20 6M1 5H8M16 5H23M12 17V20',
  bag: 'M4 20V10Q4 6 8 6H16Q20 6 20 10V20Q20 22 18 22H6Q4 22 4 20M9 6V3H15V6M7 21V14H17V21M8 10H16',
  hand: 'M9 12V4A1.5 1.5 0 0 1 12 4V10M12 6Q15 3 15 7V11M15 8Q18 6 18 9V12M18 10Q21 8 21 12V16Q20 22 14 22H11Q7 22 3 13Q3 10 6 12L9 15V11',
  run: 'M3 20L8 18L10 13L16 16L18 22M10 13L13 7L17 11H22M13 7L8 6L5 10M13 3A2 2 0 1 0 17 3A2 2 0 1 0 13 3',
  sun: 'M7 12A5 5 0 1 0 17 12A5 5 0 1 0 7 12M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M18 6L20 4M4 20L6 18',
  leaf: 'M4 20L16 8M6 18C-3 5 15 6 21 2Q23 23 6 18Z',
  radio: 'M6 9H18V22H6ZM8 9V2M11 12H15M10 18H14M13 3Q16 4 16 6M16 1Q20 2 20 6',
  flag: 'M5 22V3H20L16 8L20 13H5',
}
export const $ = (id) => document.getElementById(id)
export function icon(name) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    paths[name] +
    '" ' +
    (['footprint', 'play', 'pause', 'heart', 'energy', 'star'].includes(name)
      ? 'fill="currentColor" stroke-width=".7"'
      : '') +
    '/></svg>'
  )
}
// A tablet may report a mouse as its primary pointer even with the touchscreen available.
export const touch =
  navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse), (any-pointer: coarse)').matches

export function cue(name) {
  return '<span class="cue">' + icon(name) + '</span>'
}
export function cartography() {
  const map = document.createElement('canvas'),
    s = (map.width = map.height = 1200),
    c = map.getContext('2d')
  c.scale(3, 3)
  c.translate(180, 181)
  c.fillStyle = '#426755'
  c.fillRect(-180, -181, 400, 400)
  c.fillStyle = '#78945d'
  c.beginPath()
  for (let [u, v] of [
    [-60, 450],
    [470, 350],
    [960, 290],
    [1450, 720],
    [2030, 1040],
    [2010, 1410],
    [1160, 1480],
    [990, 1860],
    [760, 1250],
    [513, 1030],
    [20, 946],
  ])
    c.lineTo(X(u), Z(v))
  c.fill()
  c.lineCap = c.lineJoin = 'round'
  function trail(pts, w, color) {
    c.beginPath()
    for (let [x, z] of pts) c.lineTo(x, z)
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke()
  }
  trail(
    line.map((p) => [p.x, p.z]),
    22,
    '#60c3ce',
  )
  for (let pts of [
    [
      [820, 1990],
      [870, 1580],
      [742, 1270],
      [590, 1064],
      [780, 935],
      [969, 861],
      [1112, 562],
      [1140, 518],
    ],
    [
      [210, 976],
      [355, 967],
      [529, 999],
      [591, 1062],
      [790, 854],
      [875, 883],
      [1210, 1110],
    ],
    [
      [287, 989],
      [534, 810],
      [633, 748],
    ],
    [
      [860, 950],
      [533, 652],
      [230, 702],
      [119, 901],
    ],
    [
      [889, 970],
      [1012, 1150],
      [936, 1350],
      [1004, 1520],
    ],
    [
      [709, 825],
      [835, 651],
      [864, 503],
      [1145, 384],
    ],
  ])
    trail(
      pts.map(([u, v]) => [X(u), Z(v)]),
      3,
      '#c7b588',
    )
  c.fillStyle = '#2d5647'
  for (let p of obstacles)
    if (p.name === 'Kmen') {
      c.beginPath()
      c.arc(p.x, p.z, 2.4, 0, 6.29)
      c.fill()
    }
  for (let p of pads) {
    c.save()
    c.translate(p.x, p.z)
    c.rotate(Math.atan2(p.s, p.c))
    c.fillStyle = '#293f3c'
    c.fillRect(-p.w - 1, -p.d - 1, 2 * p.w + 2, 2 * p.d + 2)
    c.fillStyle = p.w === 11.5 ? '#b8c2bf' : '#f6d79e'
    c.fillRect(-p.w, -p.d, p.w * 2, p.d * 2)
    c.restore()
  }
  return (canvas, full, pos, yaw, enemies, garn, goals, route, marks) => {
    const c = canvas.getContext('2d'),
      n = canvas.width,
      k = full ? n / 354 : n / 119
    c.save()
    c.fillStyle = '#234d42'
    c.fillRect(0, 0, n, n)
    c.translate(n / 2, n / 2)
    c.scale(k, k)
    if (!full) {
      c.rotate(yaw)
      c.translate(-pos.x, -pos.z)
    } else c.translate(-25, 13)
    c.drawImage(map, -180, -181, 400, 400)
    function dot(p, r, color, border = '#122324') {
      c.beginPath()
      c.arc(p.x, p.z, r / k, 0, 6.29)
      c.fillStyle = color
      c.fill()
      c.strokeStyle = border
      c.lineWidth = 3 / k
      c.stroke()
    }
    if (full)
      for (let [name, u, v] of [
        ['SÁZAVA', 1150, 144],
        ['Sruby A', 226, 572],
        ['Sruby C', 1171, 1366],
        ['Jídelna', 707, 1165],
        ['Budova B', 626, 601],
        ['Hala', 198, 1043],
        ['Hřiště', 1230, 908],
        ['Lanové centrum', 822, 531],
        ['S', 1940, 110],
      ]) {
        c.fillStyle = '#fff9dc'
        c.font = 'bold 8px Arial'
        c.textAlign = 'center'
        c.lineWidth = 2
        c.strokeStyle = '#183f36'
        c.strokeText(name, X(u), Z(v))
        c.fillText(name, X(u), Z(v))
      }
    c.strokeStyle = '#ffe486'
    c.lineWidth = 4 / k
    c.setLineDash([6 / k, 9 / k])
    c.beginPath()
    c.moveTo(pos.x, pos.z)
    for (let p of route) c.lineTo(p.x, p.z)
    c.stroke()
    c.setLineDash([])
    for (let m of marks) dot(m, 7, '#ffb365')
    for (let e of enemies)
      if (e.visible) dot(e.p, full ? 9 : 10, e.trapped ? '#7b8490' : e.chase ? '#ff3e37' : '#ff7964')
    for (let q of goals) dot(q, full ? 13 : 14, '#ffc635', '#fff2bc')
    if (garn) dot(garn, 12, '#44feb6')
    c.translate(pos.x, pos.z)
    c.rotate(-yaw)
    c.scale(1 / k, 1 / k)
    c.beginPath()
    c.moveTo(0, -22)
    c.lineTo(-15, 16)
    c.lineTo(0, 10)
    c.lineTo(15, 16)
    c.closePath()
    c.fillStyle = 'white'
    c.fill()
    c.strokeStyle = '#0c2431'
    c.lineWidth = 4
    c.stroke()
    c.restore()
  }
}
let ctx, master, noise
export let audible = true
export function audio(toggle = false) {
  if (toggle) audible = !audible
  $('sound').innerHTML = icon(audible ? 'sound' : 'mute')
  if (!window.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    let a = noise.getChannelData(0)
    for (let j = 0; j < a.length; j++) a[j] = Math.random() * 2 - 1
  }
  master.gain.value = audible ? 0.55 : 0
  ctx.resume().catch(() => {})
}
export function tone(f, to, d = 0.18, gain = 0.13, delay = 0, type = 'sine') {
  if (!ctx || !audible) return
  const at = ctx.currentTime + delay,
    q = ctx.createGain(),
    o = type === 'noise' ? ctx.createBufferSource() : ctx.createOscillator()
  if (type === 'noise') {
    o.buffer = noise
    let l = ctx.createBiquadFilter()
    l.type = 'bandpass'
    l.frequency.value = f
    l.frequency.exponentialRampToValueAtTime(to, at + d)
    o.connect(l)
    l.connect(q)
  } else {
    o.type = type
    o.frequency.value = f
    o.frequency.exponentialRampToValueAtTime(to, at + d)
    o.connect(q)
  }
  q.gain.setValueAtTime(0.0001, at)
  q.gain.exponentialRampToValueAtTime(gain, at + 0.018)
  q.gain.exponentialRampToValueAtTime(0.0001, at + d)
  q.connect(master)
  o.start(at)
  o.stop(at + d + 0.01)
}
export function sfx(name) {
  const tunes = {
    win: [392, 494, 587, 784, 880, 988, 1175, 1568],
    ok: [523, 659, 784],
    friend: [392, 587, 659, 784],
    radio: [932, 1175],
    step: [132, 112],
    bad: [220, 185, 146, 110],
    call: [901, 1244, 1108],
  }
  if (tunes[name])
    tunes[name].forEach((n, j) =>
      tone(
        n,
        name === 'call' ? n * 1.17 : n,
        name === 'win' ? 0.96 : 0.44,
        0.16,
        j * 0.136,
        name === 'bad' ? 'triangle' : 'sine',
      ),
    )
  if (name === 'roar') {
    tone(330, 65, 0.93, 0.35, 0, 'noise')
    tone(160, 47, 0.87, 0.15, 0, 'sawtooth')
  }
  if (name === 'water') tone(1850, 740, 0.54, 0.27, 0, 'noise')
  if (name === 'throw') tone(544, 87, 0.23, 0.34, 0.23, 'noise')
}
