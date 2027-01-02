import * as T from 'three'
import { Build, world, M, canvas, texture, tex, obstacles, floors, V, rad } from './world.js'
import { ao, soft, sphere } from './rooms.js'

export const venues = [],
  suites = [],
  rise = 2.82
const sides = [-1, 1],
  wood = 0xe6a45e,
  cream = 0xfff9ee,
  rail = 0x5b6362,
  plaster = 0xf2eee3,
  copper = 0xad733c,
  wallH = 2.69
let seed = 551
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
function materials() {
  const c = canvas(1024)
  for (let j = 0; j < 20; j++) {
    const y = j * 51.2
    for (let l = -1; l < 4; l++) {
      let x = l * 342 + (j % 3) * 114
      c.fillStyle = 'hsl(' + (29 + random() * 8) + ' 54% ' + (64 + random() * 14) + '%)'
      c.fillRect(x, y, 342.5, 52)
      for (let q = 0; q < 56; q++) {
        let t = y + random() * 51
        c.fillStyle = 'rgba(104,56,19,' + random() * 0.13 + ')'
        c.fillRect(x + random() * 90, t, random() * 250, 0.4 + random())
      }
      c.fillStyle = '#653a183d'
      c.fillRect(x, y, 1.3, 52)
      c.fillRect(x, y, 342, 1.4)
      c.fillStyle = '#fff5'
      c.fillRect(x, y + 1.6, 342, 0.81)
    }
  }
  c.save()
  c.translate(0, 1024)
  c.rotate(-Math.PI / 2)
  c.globalAlpha = 0.19
  c.drawImage(tex.rough_wood.image, 0, 0)
  c.restore()
  M.oakFloor = new T.MeshPhongMaterial({
    name: 'Dubová podlaha',
    vertexColors: true,
    map: texture(c.canvas),
    shininess: 45,
    specular: 0x443020,
  })
  const tiles = canvas(512)
  tiles.fillStyle = '#99948a'
  tiles.fillRect(0, 0, 512, 512)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      tiles.fillStyle = 'hsl(35 12% ' + (94 + random() * 5) + '%)'
      tiles.fillRect(i * 128 + 1, j * 128 + 1, 126, 126)
      tiles.fillStyle = '#fff'
      tiles.fillRect(i * 128 + 2, j * 128 + 2, 125, 1)
    }
  M.ceramic = new T.MeshPhongMaterial({
    name: 'Keramika',
    vertexColors: true,
    map: texture(tiles.canvas),
    specular: 0x343434,
  })
  M.chrome = new T.MeshPhongMaterial({
    name: 'Kov',
    vertexColors: true,
    shininess: 53,
    specular: 0xa7bcc1,
    envMap: tex.day,
    combine: T.MixOperation,
    reflectivity: 0.24,
  })
  M.voile = new T.MeshLambertMaterial({
    name: 'Záclona',
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.32,
    vertexColors: true,
    depthWrite: false,
  })
  const tent = canvas(512)
  tent.fillStyle = '#fff2dd'
  tent.fillRect(0, 0, 512, 512)
  for (let j = 0; j < 512; j++) {
    tent.fillStyle = 'rgba(166,135,90,' + random() * 0.074 + ')'
    tent.fillRect(0, j, 512, 1)
  }
  for (let q = 0; q < 25; q++) {
    const t = random() * 512
    let g = tent.createLinearGradient(t, 0, t + 14, 0)
    g.addColorStop(0, '#80501000')
    g.addColorStop(0.4, '#8050100a')
    g.addColorStop(0.65, '#ffffff27')
    g.addColorStop(1, '#ffffff00')
    tent.fillStyle = g
    tent.fillRect(t, 0, 14, 512)
  }
  M.awning = new T.MeshLambertMaterial({
    name: 'Plachta',
    map: texture(tent.canvas),
    vertexColors: true,
    emissive: 0xffcb85,
    emissiveIntensity: 0.23,
    side: T.DoubleSide,
  })
}
function local(b, name, x, y, z, turn = 0) {
  const p = b.point(x, y, z),
    obj = new Build(name, 846, 1030, b.a / rad + turn, p.y)
  obj.x = p.x
  obj.z = p.z
  return obj
}
function solid(b, x, z, w, d, color = plaster, h = wallH, y = 0, k = 'paint') {
  b.box(x, y + h / 2, z, w, h, d, color, k)
  b.block(x, z, w, d)
}
function tag(from, level) {
  for (let i = from; i < obstacles.length; i++) obstacles[i].level = level
}
function upright(b, x, z, turn, text) {
  b.sign(text, x, 1.69, z, 0.83, 0.225, turn, '#25463f', '#fff2c7')
}
function lamp(b, x, z) {
  b.rod([x, wallH, z], [x, 2.447, z], 0.011, 0x443526)
  b.rod([x, 2.48, z], [x, 2.39, z], 0.045, 0x766f64)
  sphere(b, x, 2.338, z, 0.132, cream, 'light')
}
// Místní -Z vede od chodby k oknům. Všechny pokoje mají shodnou šířku 6,25 m.
function panes(b, x, z, w, lo, hi) {
  const h = hi - lo,
    y = (hi + lo) / 2
  b.box(x, y, z, w, h, 0.014, 0xd7e9ef, 'pane')
  for (let s of sides) {
    b.box(x + (s * w) / 2, y, z, 0.067, h + 0.097, 0.204, cream)
    b.box(x, y + (s * h) / 2, z, w + 0.1, 0.071, 0.209, cream)
  }
  b.box(x, lo - 0.047, z + 0.046, w + 0.19, 0.058, 0.338, cream)
  b.box(x, y, z - 0.012, 0.038, h, 0.106, cream)
  b.box(x, y + 0.34, z - 0.02, w, 0.038, 0.115, cream)
}
function endWall(b, shade, publicRoom = false) {
  const low = publicRoom ? 1.71 : 0.785,
    high = 2.32,
    z = -4.805
  solid(b, 0, z, 6.25, 0.182, 0xf5dfb9, low)
  b.box(0, (high + rise) / 2, z, 6.25, rise - high, 0.182, 0xf5dfb9)
  for (let [x, w] of [
    [-2.476, 1.298],
    [0, 0.382],
    [2.476, 1.298],
  ])
    b.box(x, (low + high) / 2, z, w, high - low, 0.182, 0xf5dfb9)
  for (let s of sides) panes(b, s * 1.01, z, 1.638, low, high)
  function skin(x, y, w, h) {
    b.box(x, y, -4.704, w, h, 0.025, shade)
  }
  skin(0, low / 2, 6.13, low)
  skin(0, (high + wallH) / 2, 6.13, wallH - high)
  for (let [x, w] of [
    [-2.448, 1.238],
    [0, 0.382],
    [2.448, 1.238],
  ])
    skin(x, (high + low) / 2, w, high - low)
  b.box(0, 0.064, -4.67, 6.15, 0.128, 0.05, 0x836043)
}
function drapes(b, tint) {
  for (let s of sides) {
    const x = s * 1.024
    b.rod([x - 1.024, 2.4, -4.46], [x + 1.024, 2.4, -4.46], 0.025, copper)
    for (let q of sides) sphere(b, x + q * 1.02, 2.4, -4.46, 0.047, copper)
    for (let j = 0; j < 16; j++) {
      let u = x + (j - 7.5) * 0.11
      b.box(
        u,
        1.526,
        -4.517,
        0.123,
        1.685 + 0.033 * Math.sin(j),
        0.006,
        0xfffcf8,
        'voile',
        0,
        (j % 2 ? 1 : -1) * 0.434,
      )
    }
    for (let j = 0; j < 8; j++) {
      let u = s * (1.657 + j * 0.053)
      b.box(
        u,
        1.34,
        -4.405,
        0.077,
        2.089 + 0.022 * Math.sin(j),
        0.017,
        tint,
        'cloth',
        0,
        (j % 2 ? 1 : -1) * 0.795,
      )
      b.rod([u, 2.35, -4.397], [u, 2.417, -4.445], 0.009, 0xe9cc90)
    }
  }
  b.box(0.87, 0.421, -4.516, 1.28, 0.556, 0.116, 0xeee8d8)
  for (let i = 0; i < 26; i++) b.box(0.261 + i * 0.048, 0.421, -4.45, 0.019, 0.52, 0.021, cream)
}
function doorway(b, x, z, w, open = true) {
  for (let s of sides) b.box(x + (s * w) / 2, 1.094, z, 0.084, 2.188, 0.193, copper, 'pine')
  b.box(x, 2.172, z, w + 0.087, 0.105, 0.198, copper, 'pine')
  b.box(x, 2.447, z, w, 0.493, 0.13, plaster)
  if (open) {
    const u = x + w * 0.5 - 0.09
    solid(b, u, z - 0.59, 0.061, 1.04, 0xdeac76, 2.094, 0.018, 'pine')
    b.box(u - 0.052, 1.016, z - 0.985, 0.036, 0.213, 0.057, rail, 'chrome')
    b.box(u - 0.107, 1.042, z - 0.915, 0.048, 0.041, 0.171, rail, 'chrome')
  }
}
function roomEntry(b) {
  for (let s of sides) {
    let x = 1.8725 * s
    solid(b, x, 0, 2.505, 0.139)
    b.box(x, 0.065, -0.076, 2.505, 0.126, 0.041, 0x88624c)
    b.box(x, 0.52, 0.074, 2.505, 1.034, 0.021, 0x99ab94)
    b.box(x, 1.055, 0.084, 2.505, 0.044, 0.035, 0x5e715e)
  }
  doorway(b, 0, 0, 1.24)
}
function radiatorBed(b, x, z, bunk, across, quilt) {
  const w = across ? 2.002 : 0.923,
    d = across ? 0.9 : 2.025
  ao(b, x, z, w + 0.74, d + 0.74, 0.017)
  b.block(x, z, w, d)
  for (let s of sides)
    for (let q of sides)
      b.box(
        x + s * (w / 2 - 0.044),
        bunk ? 0.981 : 0.22,
        z + q * (d / 2 - 0.044),
        0.078,
        bunk ? 1.96 : 0.44,
        0.078,
        wood,
        'pine',
      )
  for (let y of bunk ? [0.308, 1.492] : [0.331]) {
    b.box(x, y, z, w, 0.155, d, bunk ? wood : 0x8c6f61, 'pine')
    soft(b, x, y + 0.151, z, w - 0.049, 0.154, d - 0.067, 0xfff9eb)
    soft(
      b,
      x + (across ? -0.693 : 0),
      y + 0.283,
      z - (across ? 0 : 0.697),
      across ? 0.405 : 0.741,
      0.164,
      across ? 0.718 : 0.438,
      quilt,
      0.078,
    )
    soft(
      b,
      x + (across ? 0.247 : 0),
      y + 0.286,
      z + (across ? 0 : 0.214),
      across ? 1.27 : 0.839,
      0.111,
      across ? 0.819 : 1.324,
      quilt,
      0.044,
    )
    soft(
      b,
      x - (across ? 0.292 : 0),
      y + 0.342,
      z - (across ? 0 : 0.332),
      across ? 0.194 : 0.842,
      0.084,
      across ? 0.813 : 0.225,
      quilt,
      0.035,
    )
    for (let i of [0, 0.032, 0.066])
      b.box(
        x + (across ? 0.718 + i : 0),
        y + 0.342,
        z + (across ? 0 : 0.718 + i),
        across ? 0.012 : 0.768,
        0.005,
        across ? 0.761 : 0.012,
        0xf0f0d7,
      )
  }
  if (bunk) {
    for (let s of sides) {
      b.box(x + s * 0.432, 1.892, z - 0.21, 0.055, 0.149, 1.58, wood, 'pine')
      b.box(x, 1.9, z + s * 0.977, 0.916, 0.144, 0.065, wood, 'pine')
    }
    for (let q of [0.485, 0.892]) b.box(x - 0.482, 0.961, z + q, 0.054, 1.924, 0.056, wood)
    for (let j = 0; j < 6; j++) b.box(x - 0.49, 0.189 + j * 0.27, z + 0.684, 0.078, 0.037, 0.436, wood)
  }
}
function washbasin(b, x, z) {
  const silver = 0x98a4a6
  soft(b, x, 0.795, z, 0.6, 0.176, 0.42, 0xfbf9f5, 0.078, 'paint')
  b.append(new T.SphereGeometry(1, 16, 8), x, 0.881, z + 0.033, 0.233, 0.018, 0.14, 0xc3c9c6, 'paint')
  b.rod([x, 0.882, z + 0.028], [x, 0.905, z + 0.028], 0.026, rail, 'chrome')
  b.rod([x, 0.875, z - 0.131], [x, 1.027, z - 0.131], 0.027, silver, 'chrome')
  b.rod([x, 1.02, z - 0.14], [x, 1.02, z + 0.014], 0.019, silver, 'chrome')
  b.rod([x, 0.721, z], [x, 0.472, z], 0.034, silver, 'chrome')
  b.rod([x, 0.473, z], [x, 0.472, z - 0.248], 0.037, silver, 'chrome')
  b.block(x, z, 0.58, 0.41)
}
function shower(b, x, z) {
  b.box(x, 0.111, z, 0.926, 0.16, 0.922, 0xb09979, 'ceramic')
  b.box(x, 0.196, z, 0.488, 0.013, 0.043, rail, 'chrome')
  b.block(x, z, 0.936, 0.936)
  for (let s of sides) {
    b.box(x + s * 0.45, 1.109, z + 0.447, 0.028, 1.917, 0.026, rail, 'chrome')
    b.box(x + 0.45, 1.109, z + s * 0.45, 0.028, 1.917, 0.026, rail, 'chrome')
  }
  for (let y of [0.191, 2.033]) {
    b.box(x, y, z + 0.45, 0.927, 0.038, 0.033, rail, 'chrome')
    b.box(x + 0.45, y, z, 0.033, 0.038, 0.927, rail, 'chrome')
  }
  b.box(x, 1.103, z + 0.448, 0.9, 1.838, 0.016, 0xa6c8cf, 'pane')
  b.box(x + 0.45, 1.103, z, 0.016, 1.84, 0.9, 0xa6c8cf, 'pane')
  b.box(x + 0.315, 1.043, z + 0.48, 0.027, 0.297, 0.039, 0xbabeba, 'chrome')
  b.rod([x - 0.38, 0.783, z], [x - 0.38, 1.921, z], 0.016, 0xa9a7a5, 'chrome')
  b.rod([x - 0.38, 1.87, z], [x - 0.218, 1.915, z], 0.02, rail, 'chrome')
  b.rod([x - 0.212, 1.924, z], [x - 0.194, 1.889, z], 0.088, rail, 'chrome')
  b.rod([x - 0.362, 1.048, z - 0.139], [x - 0.362, 1.048, z + 0.139], 0.029, rail, 'chrome')
  let prev
  for (let i = 0; i <= 12; i++) {
    let t = i / 12,
      q = [x - 0.36 + 0.165 * t, 1.025 + 0.85 * t - 2.993 * t * (1 - t), z + 0.11 * Math.sin(t * Math.PI)]
    if (prev) b.rod(prev, q, 0.009, rail, 'chrome')
    prev = q
  }
}
function toilet(b, x, z) {
  soft(b, x, 0.253, z, 0.419, 0.371, 0.523, 0xf4f3ec, 0.133, 'paint')
  soft(b, x, 0.461, z, 0.448, 0.058, 0.552, 0xfffef9, 0.026, 'paint')
  b.box(x, 0.838, z + 0.275, 0.405, 0.738, 0.148, cream)
  b.box(x, 1.152, z + 0.184, 0.195, 0.112, 0.021, 0xbac1c4, 'chrome')
  b.block(x, z, 0.454, 0.682)
}
function bathroom(b) {
  const t = 0xfffaf7
  solid(b, -1.899, -2.085, 2.247, 0.111)
  solid(b, -0.817, -0.26, 0.105, 0.415)
  solid(b, -0.817, -1.749, 0.105, 0.647)
  b.box(-0.817, 2.393, -0.952, 0.107, 0.596, 0.97, plaster)
  for (let z of [-0.466, -1.428]) b.box(-0.82, 1.07, z, 0.154, 2.137, 0.05, 0xb28561)
  b.box(-0.82, 2.114, -0.946, 0.154, 0.064, 1.01, 0xb28561)
  b.box(-1.949, 0.024, -1.037, 2.157, 0.045, 1.971, 0xb9a894, 'ceramic')
  for (let z of [-2.016, -0.089]) b.box(-1.957, 1.063, z, 2.16, 2.125, 0.027, t, 'ceramic')
  b.box(-3.023, 1.063, -1.047, 0.032, 2.125, 1.95, t, 'ceramic')
  for (let [z, d] of [
    [-0.27, 0.374],
    [-1.733, 0.596],
  ])
    b.box(-0.884, 1.063, z, 0.024, 2.125, d, t, 'ceramic')
  shower(b, -2.52, -1.526)
  washbasin(b, -1.478, -1.778)
  b.box(-1.472, 1.474, -1.987, 0.628, 0.794, 0.02, 0xc7dddf, 'chrome')
  b.box(-1.472, 1.907, -1.935, 0.493, 0.041, 0.057, cream, 'light')
  b.rod([-1.706, 0.879, -1.87], [-1.706, 1.029, -1.87], 0.05, 0x346767)
  toilet(b, -2.514, -0.477)
  b.box(-1.831, 0.056, -1.031, 0.382, 0.018, 0.7, 0x383432, 'cloth')
  sphere(b, -1.98, 2.59, -1.021, 0.129, cream, 'light')
}
function bedroom(b, style) {
  const blue = style === 1
  endWall(b, style === 0 ? 0x806660 : style === 1 ? 0xffedc9 : 0xe9e5d1)
  roomEntry(b)
  bathroom(b)
  drapes(b, [0x896e58, 0xb8b09a, 0x273945][style])
  const quilt = blue ? 0x9caab5 : 0x9acc61
  radiatorBed(b, -2.443, -3.35, false, false, quilt)
  radiatorBed(b, 0.022, -3.943, false, true, quilt)
  radiatorBed(b, 2.387, -3.316, true, false, quilt)
  solid(b, 2.728, -0.826, 0.549, 1.331, 0xf3cb8b, 2.176, 0, 'pine')
  for (let j = 0; j < 5; j++) b.box(2.396, 0.228 + j * 0.405, -0.836, 0.131, 0.044, 1.299, wood)
  b.box(2.395, 1.195, -1.452, 0.137, 1.946, 0.05, wood)
  b.box(2.395, 1.195, -0.205, 0.137, 1.946, 0.05, wood)
  b.box(1.623, 0.776, -0.417, 1.293, 0.086, 0.574, 0xf3cd99, 'pine')
  for (let s of sides) b.box(1.623 + s * 0.558, 0.39, -0.417, 0.072, 0.77, 0.522, wood)
  b.block(1.623, -0.417, 1.29, 0.582)
  lamp(b, 0.42, -2.01)
}

function lounge(b) {
  endWall(b, 0x709183)
  roomEntry(b)
  drapes(b, 0x7d7863)
  for (let s of sides) {
    const x = s * 1.609
    b.box(x, 0.761, -2.61, 1.574, 0.086, 0.81, oakTint, 'pine')
    for (let q of sides) {
      for (let p of sides) b.box(x + q * 0.638, 0.38, -2.61 + p * 0.31, 0.076, 0.761, 0.076, wood)
      b.box(x, 0.447, -2.61 + q * 0.813, 1.651, 0.073, 0.285, wood)
      for (let p of sides) b.box(x + p * 0.59, 0.216, -2.61 + q * 0.813, 0.073, 0.447, 0.27, copper)
    }
    b.block(x, -2.61, 1.65, 1.938)
    lamp(b, x, -2.61)
  }
  b.box(-2, 0.974, -0.122, 1.726, 1.32, 0.08, 0x345045)
  b.box(-2, 1.665, -0.135, 1.756, 0.06, 0.12, oakTint)
}
const oakTint = 0xf6d8a6
function facility(b, showers) {
  endWall(b, cream, true)
  roomEntry(b)
  b.box(0, 0.01, -2.39, 6.12, 0.025, 4.62, 0xb7b9b7, 'ceramic')
  b.box(0, 0.834, -4.653, 6.075, 1.665, 0.041, cream, 'ceramic')
  for (let j = 0; j < 5; j++) washbasin(b, -0.43 + j * 0.676, -4.395)
  if (showers) {
    for (let j = 0; j < 2; j++) shower(b, -2.5 + j * 1.09, -4.159)
    for (let u of [-1.97, -0.88]) solid(b, u, -3.762, 0.06, 1.75, 0xd1d2c8, 1.91, 0.132)
  } else {
    toilet(b, 2.501, -0.517)
    solid(b, 1.98, -0.814, 0.051, 1.46, 0xd7d8d1, 1.877, 0.166)
    for (let j = 0; j < 2; j++) {
      toilet(b, -2.501 + j * 1.045, -0.517)
      solid(b, -1.98 + j * 1.045, -0.814, 0.051, 1.46, 0xd7d8d1, 1.877, 0.166)
    }
  }
  for (let s of sides) lamp(b, s * 1.5, -2.39)
}
function levelBase(b, f) {
  // Strop nad přízemím vynechává přesný otvor nad schodištěm.
  const start = floors.length
  function slab(x, z, w, d) {
    b.box(x, -0.068, z, w, 0.135, d, 0xf5dfcc, 'oakFloor')
    b.box(x, -0.131, z, w, 0.01, d, 0xfffcf6)
    b.deck(x, 0, z, w, d)
  }
  slab(0, 2.4475, 31.8, 7.005)
  for (let s of sides) slab(s * 9.6, -3.5025, 12.6, 4.895)
  slab(f ? 2.6675 : -2.6675, -3.5025, 1.265, 4.895)
  // Pod schodištěm je uzavřený prostor, který nezasahuje do cesty.
  if (!f) b.box(0.6325, -0.06, -3.5025, 5.335, 0.12, 4.895, 0x988976)
  for (let i = start; i < floors.length; i++) floors[i].level = f
}
function lobby(b, f) {
  for (let s of sides) {
    solid(b, s * 15.817, 0, 0.165, 11.9, 0xf5dfb9, rise)
    for (let z of [-3.45, 3.45]) {
      solid(b, s * 9.55, z, 0.128, 4.82)
      solid(b, s * 3.3, z, 0.128, 4.82)
    }
    solid(b, s * 2.235, 5.851, 2.13, 0.185, 0xf5dfb9, rise)
    b.box(s * 2.227, 0.092, 5.742, 2.08, 0.184, 0.042, 0x8e8477)
    solid(b, s * 2.826, 3.512, 0.661, 2.199, 0xc79962, 0.4)
    soft(b, s * 2.826, 0.452, 3.512, 0.64, 0.118, 2.207, 0x719489)
    b.box(s * 3.14, 0.704, 3.512, 0.113, 0.624, 2.211, 0x517466)
  }
  if (f) {
    solid(b, 0, 5.851, 2.34, 0.185, 0xf5dfb9, 0.798)
    b.box(0, 2.578, 5.851, 2.34, 0.484, 0.185, 0xf5dfb9)
    panes(b, 0, 5.851, 2.34, 0.798, 2.342)
  } else {
    b.box(0, 2.53, 5.851, 2.34, 0.58, 0.181, 0xf5dfb9)
    for (let s of sides) {
      b.box(s * 1.137, 1.115, 5.836, 0.094, 2.23, 0.225, rail)
      b.box(s * 1.091, 1.118, 6.427, 0.059, 2.217, 1.122, oakTint, 'pine')
      b.box(s * 1.091, 1.514, 6.427, 0.076, 0.883, 0.892, 0x6a868a, 'chrome')
      b.block(s * 1.091, 6.427, 0.088, 1.125)
    }
  }
  // Průchod ve spodním podlaží je vlevo, nahoře vpravo.
  let sign = f ? 1 : -1
  solid(b, -sign * 0.654, -1.051, 5.293, 0.134, plaster)
  const away = -sign * 2.654
  solid(b, away, -3.46, 1.299, 4.705, 0xe4e1d4)
  upright(b, 0, -0.965, 0, f ? 'Přízemí  →' : '←  Do patra')
  b.sign(f ? '1. PATRO' : 'PŘÍZEMÍ', 0, 2.153, -0.965, 1.269, 0.286, 0, '#274b40', '#ffe1a3')
  for (let t of sides) {
    const u = t * 1.237
    b.sign(
      f ? (t < 0 ? '←  B06 – B09' : 'B10 – B13  →') : t < 0 ? '← B01 · Klubovna · WC' : 'B02 – B05  →',
      u,
      1.672,
      -0.964,
      1.425,
      0.226,
      0,
      '#274b40',
      '#fff3dc',
    )
  }
  b.sign(
    f ? '↓   Přízemí' : '↑   1. patro',
    sign * 2.636,
    1.586,
    -5.748,
    1.041,
    0.282,
    0,
    '#274b40',
    '#fff3dc',
  )
  for (let x = -14; x <= 14; x += 3.5) lamp(b, x, 0)
  lamp(b, 0, 3.674)
}
function stairs(b) {
  const n = 17,
    start = -2.035,
    end = 2.035,
    run = end - start,
    depth = run / n
  const zb = -3.43
  sphere(b, 1.49, 5.356, zb, 0.138, cream, 'light')
  sphere(b, -2.63, 2.672, zb, 0.117, cream, 'light')
  for (let j = 0; j < n; j++) {
    const h = (rise * (j + 1)) / n,
      x = start + depth * (j + 0.5)
    b.box(x, h / 2, zb, depth + 0.005, h, 1.945, 0xd6c4ac, 'stone')
    b.box(x, h + 0.013, zb, depth + 0.019, 0.028, 1.985, oakTint, 'pine')
    b.box(x - depth * 0.5, h + 0.024, zb, 0.025, 0.018, 1.971, 0x794626)
  }
  const p = b.point(0, 0, zb),
    a = b.a + Math.PI / 2
  floors.push({
    x: p.x,
    z: p.z,
    y: b.y + rise,
    w: 1.021,
    d: run / 2,
    slope: rise / run,
    c: Math.cos(a),
    s: Math.sin(a),
    stairs: true,
  })
  for (let s of sides) {
    const z = zb + s * 0.97
    for (let j = 0; j <= n; j++) {
      let x = start + depth * j,
        h = (rise * j) / n
      b.rod([x, h, z], [x, h + 1.013, z], 0.021, rail)
    }
    for (let h of [0.48, 1.011]) b.rod([start, h, z], [end, h + rise, z], 0.044, h === 0.48 ? rail : copper)
    b.block(0, z, run, 0.074)
  }
  b.block(0, -1.76, run, 1.383)
  b.block(0, -5.151, run, 1.438)
  b.box(0, 1.451, -1.757, run, 2.902, 1.392, plaster)
  b.box(0, 1.451, -5.12, run, 2.902, 1.445, plaster)
  // Zábradlí na horní podestě
  for (let s of sides) {
    const z = zb + s * 0.99
    b.box(0, rise + 0.512, z, 4.046, 1.025, 0.083, plaster)
    b.box(0, rise + 1.036, z, 4.092, 0.056, 0.112, wood)
  }
  solid(b, 0, -5.856, 6.6, 0.18, 0xf5dfb9, rise * 2)
}
export function boarding(house) {
  materials()
  const floorY = 0.51
  house.box(0, floorY - 1.071, 0, 31.88, 1.881, 11.98, 0xe6d6c6, 'stone')
  const base = local(house, 'B · Schodiště', 0, floorY, 0)
  stairs(base)
  base.finish()
  let count = 0
  const designs = {}
  for (let f = 0; f <= 1; f++) {
    const b = local(house, 'B · ' + (f ? 'Patro' : 'Přízemí'), 0, floorY + rise * f, 0),
      from = obstacles.length
    levelBase(b, f)
    lobby(b, f)
    if (f) b.box(0, wallH + 0.052, 0, 31.69, 0.102, 11.815, cream)
    for (let x of [-12.675, -6.425, 6.425, 12.675])
      for (let s of [-1, 1]) {
        const kind =
          f || x > 0 || (x === -6.425 && s === 1) ? 'bed' : s === 1 ? 'club' : x === -12.675 ? 'wc' : 'bath'
        const room = local(b, 'B', x, 0, s * 1.05, s > 0 ? 180 : 0)
        let label =
          kind === 'bed'
            ? 'B' + String(++count).padStart(2, '0')
            : { club: 'Klubovna', wc: 'WC', bath: 'Umývárna' }[kind]
        const key = kind === 'bed' ? kind + ((count - 1) % 3) : kind
        if (!designs[key]) {
          const template = new Build('Vybavení', 846, 1030, 0, 0),
            i = obstacles.length
          if (kind === 'bed') bedroom(template, (count - 1) % 3)
          else if (kind === 'club') lounge(template)
          else facility(template, kind === 'bath')
          designs[key] = { mesh: template.finish(new T.Group()), blocks: obstacles.splice(i) }
        }
        for (let q of designs[key].blocks) room.block(q.x, q.z, q.w * 2, q.d * 2)
        let model = designs[key].mesh.clone()
        model.name = 'Budova B · ' + label
        model.position.set(room.x, room.y, room.z)
        model.rotation.y = -room.a
        world.add(model)
        b.sign(
          label,
          x,
          2.419,
          s * 0.964,
          kind === 'bed' ? 0.52 : 1.02,
          0.224,
          s > 0 ? Math.PI : 0,
          '#214a40',
          '#fff1d8',
        )
        suites.push({ name: label, kind, level: f, x, s, group: model, base: b.y })
      }
    tag(from, f)
    const group = b.finish()
    venues.push({ group, name: b.name, level: f, base: b.y })
  }
  house.box(0, 3.151, 8.981, 2.575, 0.461, 0.062, 0x24453c)
  house.sign('B   UBYTOVNA', 0, 3.151, 9.015, 2.524, 0.424, 0, '#24453c', '#fff0cc')
}

function truss(b, x) {
  const steel = 0x5d5a50
  function beam(p, q, r = 0.023) {
    b.rod([x, ...p], [x, ...q], r, steel)
  }
  for (let s of sides) {
    let a = [0, 4.676 * s],
      c = [4.03, 4.676 * s],
      d = [6.559, 0]
    let e = [0, 4.451 * s],
      f = [3.881, 4.451 * s],
      g = [6.296, 0]
    beam(a, c, 0.033)
    beam(c, d, 0.033)
    beam(e, f, 0.032)
    beam(f, g, 0.032)
    beam(c, f)
    const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
    for (let [i, j, k, l, num] of [
      [a, c, e, f, 9],
      [c, d, f, g, 16],
    ]) {
      for (let n = 0; n < num; n++)
        beam(
          mix(n % 2 ? k : i, n % 2 ? l : j, n / num),
          mix(n % 2 ? i : k, n % 2 ? j : l, (n + 1) / num),
          0.012,
        )
    }
    b.box(x, 0.044, 4.56 * s, 0.205, 0.087, 0.313, rail)
    b.block(x, s * 4.562, 0.117, 0.301)
  }
}
export function sports(house) {
  const height = 0.485,
    b = local(house, 'Hala · tělocvična', 0, height, 0)
  house.box(0, height - 0.908, 0, 22.37, 1.66, 9.91, 0x948778, 'stone')
  b.box(0, -0.038, 0, 22.3, 0.078, 9.847, 0xffcf87, 'oakFloor')
  b.box(10.488, 0.009, 0, 1.322, 0.017, 9.51, 0xb39373, 'oakFloor')
  b.deck(0, 0, 0, 22.3, 9.85)
  const h = 4.2
  for (let s of sides) {
    solid(b, 0, 4.855 * s, 22.3, 0.132, 0xfefefa, h, 0, 'awning')
    b.box(0, 0.086, s * 4.763, 22.12, 0.166, 0.071, 0x343936)
    for (let x of [-10.54, 10.54]) b.box(x, 2.1, 4.933 * s, 1.231, 4.2, 0.061, 0x245d4b)
    b.box(0, 5.483, s * 2.444, 22.37, 0.092, 5.605, 0xfffbf0, 'awning', s * 0.49)
    for (let y of [2.068, 4.046]) b.rod([-11, y, s * 4.673], [11, y, s * 4.673], 0.032, 0x574e46)
    for (let t of [1.579, 3.126]) {
      let y = 6.539 - t * 0.54
      b.rod([-11, y, s * t], [11, y, s * t], 0.028, 0x544d42)
    }
    for (let x of [-10.855, 8.448]) {
      b.rod([x, 0.111, s * 4.597], [x + 2.406, 4.009, s * 4.597], 0.011, rail)
      b.rod([x, 4.009, s * 4.592], [x + 2.406, 0.111, s * 4.592], 0.011, rail)
    }
    b.tri([s * 11.059, 4.172, -4.88], [s * 11.059, 4.172, 4.88], [s * 11.059, 6.828, 0], cream, 'awning')
  }
  b.rod([-11, 6.53, 0], [11, 6.53, 0], 0.035, 0x554b45)
  for (let j = 0; j <= 9; j++) {
    const x = -10.89 + 2.42 * j
    truss(b, x)
    if (j % 2) {
      b.rod([x, 6.304, 0], [x, 6.077, 0], 0.011, rail)
      b.box(x, 6.033, 0, 0.259, 0.091, 0.613, rail)
      b.box(x, 5.976, 0, 0.229, 0.05, 0.569, cream, 'light')
    }
  }
  for (let s of sides) {
    let x = 11.082 * s
    // Jedno čelo má vytažená vrata. Na protější straně jsou otevřené boční dveře.
    solid(b, x, -3.527, 0.14, 2.803, cream, h, 0, 'awning')
    if (s < 0) {
      solid(b, x, 2.327, 0.14, 0.429, cream, h, 0, 'awning')
      solid(b, x, 4.352, 0.14, 1.148, cream, h, 0, 'awning')
      b.box(x, 3.233, 3.159, 0.14, 1.934, 1.239, cream, 'awning')
      for (let z of [2.543, 3.782]) b.box(x, 1.176, z, 0.221, 2.353, 0.081, rail)
      b.box(x, 2.293, 3.166, 0.212, 0.12, 1.311, rail)
      b.box(x - 0.624, 1.125, 3.748, 1.113, 2.226, 0.074, cream)
      b.block(x - 0.624, 3.748, 1.113, 0.074)
      solid(b, x, 0, 0.139, 4.261, 0x245547, h)
      for (let i = 1; i < 13; i++) b.box(x, 0.315 * i, 0, 0.167, 0.029, 4.243, 0x1d483c)
    } else {
      solid(b, x, 3.527, 0.14, 2.803, cream, h, 0, 'awning')
      b.box(x, 3.93, 0, 0.161, 0.55, 4.243, 0x285843)
      b.rod([x, 3.703, -2.131], [x, 3.703, 2.131], 0.172, 0x245547)
    }
    for (let q of sides) b.box(x, 2.08, q * 2.121, 0.24, 4.16, 0.145, 0x174735)
    b.box(x, 4.278, 0, 0.256, 0.139, 4.461, 0x1f5141)
    let z = s > 0 ? 0 : 3.162,
      w = s > 0 ? 4.22 : 1.28
    const p = b.point(11.15 * s, 0, z),
      a = b.a - (s * Math.PI) / 2
    floors.push({
      x: p.x + Math.cos(b.a) * s * 1.35,
      z: p.z + Math.sin(b.a) * s * 1.35,
      y: b.y,
      w: w / 2,
      d: 1.35,
      slope: 0.408,
      c: Math.cos(a),
      s: Math.sin(a),
    })
    for (let j = 0; j < 9; j++)
      b.box((11.3 + j * 0.3) * s, -0.619 - j * 0.123, z, 0.301, 1.214, w, 0xcabda6, 'stone')
  }
  b.sign('SPORTOVNÍ HALA', 11.19, 4.829, 0, 2.968, 0.438, Math.PI / 2, '#204b3c', '#fff0d4')
  const group = b.finish()
  venues.push({ group, name: b.name, base: b.y, hall: true })
}
