import { boarding, sports } from './venues.js'
import { addRoom } from './rooms.js'
import { Build, footprint, R, ground, rad } from './world.js'
const cream = 0xfff8df,
  green = 0x456145,
  brown = 0x553329,
  wall = 0xa5837a,
  stone = 0xe6d6c6,
  tile = 0x915851,
  iron = 0x424744
const both = [-1, 1]
function house(name, u, v, a, w, d) {
  let p = footprint(u, v, a, w, d)
  return new Build(name, u, v, a, p.h)
}
function windowFrame(b, x, y, z, w = 2, h = 1.28, turn = 0, cols = 4) {
  let c = Math.cos(turn * rad),
    s = Math.sin(turn * rad)
  function slab(u, v, r, dx, dy, dz, col, mat) {
    b.box(x + c * u + s * r, y + v, z - s * u + c * r, dx, dy, dz, col, mat, 0, turn * rad)
  }
  slab(0, 0, 0.03, w + 0.21, h + 0.22, 0.09, 0x362b26)
  slab(0, 0, 0.084, w, h, 0.036, R() < 0.5 ? 0x30403c : 0x1a2323, 'glass')
  for (let i = 0; i <= cols; i++)
    slab(
      w * (i / cols - 0.5),
      0,
      0.123,
      i === 0 || i === cols ? 0.095 : i * 2 === cols ? 0.075 : 0.042,
      h + 0.12,
      0.085,
      cream,
    )
  for (let i of both) slab(0, (h * i) / 2, 0.12, w + 0.1, 0.085, 0.085, cream)
  slab(0, h * 0.07, 0.122, w, 0.045, 0.066, cream)
  slab(0, -h / 2 - 0.078, 0.15, w + 0.24, 0.055, 0.25, 0xcac7b4)
}
function door(b, x, y, z) {
  b.box(x, y + 1, z, 0.99, 2.1, 0.12, green)
  b.box(x, y + 1, z + 0.07, 0.82, 1.98, 0.08, 0x8c5141, 'boards')
  windowFrame(b, x, y + 1.49, z + 0.08, 0.56, 0.63, 0, 2)
  b.box(x + 0.32, y + 0.94, z + 0.17, 0.18, 0.04, 0.08, cream)
}
function base(b, x, z, w, d, y, h, color = wall, mat = 'boards') {
  b.box(x, y - 0.88, z, w + 0.08, 1.76, d + 0.08, stone, 'stone')
  b.box(x, y + 0.01, z, w + 0.16, 0.12, d + 0.16, 0x695346)
  b.box(x, y + h / 2, z, w, h, d, color, mat)
  b.block(x, z, w, d)
}
// Sedlová střecha s hřebenem podél osy Z nebo X.
function roof(b, x, z, w, d, y, r, col = tile, across = false, gable = wall, mat = 'boards', over = 0.41) {
  let l = Math.hypot(w / 2, r),
    ang = Math.atan2(r, w / 2)
  function local(a, c) {
    return across ? [x + c, z - a] : [x + a, z + c]
  }
  for (let s of both) {
    let [u, v] = local((s * w) / 4, 0)
    const offset = b.batch('tiles').position.length
    b.box(
      u,
      y + r / 2,
      v,
      l + over * 1.11,
      0.14,
      d + over * 2,
      col,
      'tiles',
      0,
      across ? Math.PI / 2 : 0,
      -s * ang,
    )
    if (d === 11.35) {
      // Úžlabí mezi střechou verandy a střechami ložnic
      const p = b.batch('tiles').position
      for (let j = offset; j < p.length; j += 3)
        p[j] = Math.sign(p[j]) * (3.46 + Math.max(0, p[j + 1] - y) * 1.51)
    }
    let [j, k] = local(s * (w / 2 + over * 0.56), 0)
    b.box(
      j,
      y - over * 0.63 * Math.sin(ang) - 0.03,
      k,
      0.13,
      0.18,
      d === 11.35 ? 6.55 : d + over * 2,
      iron,
      'paint',
      0,
      across ? Math.PI / 2 : 0,
    )
    let vec = (a, t) => {
      let [j, k] = local(s * a, d * 0.5 * s)
      return [j, t, k]
    }
    if (d === 11.35) continue
    if (d !== 16.1) b.tri(vec(-w / 2, y - 0.02), vec(w / 2, y - 0.02), vec(0, y + r), gable, mat)
    for (let f of both) {
      let [j, k] = local(w * 0.25 * s, f * (d * 0.5 + over))
      b.box(
        j,
        y + r / 2 - 0.027,
        k,
        l + over * 1.11,
        0.2,
        0.11,
        0x785947,
        'paint',
        0,
        across ? Math.PI / 2 : 0,
        -s * ang,
      )
    }
  }
  b.box(
    x,
    y + r + 0.072,
    z,
    0.22,
    0.16,
    d === 11.35 ? 10.94 : d + over * 2 + 0.1,
    col,
    'paint',
    0,
    across ? Math.PI / 2 : 0,
  )
}
function steps(b, x, z, w, y, n) {
  for (let i = 0; i < n; i++) b.box(x, y - 0.57 - i * 0.157, z + 0.16 + i * 0.3, w, 1.1, 0.32, stone, 'stone')
}
function cabin(u, v, a, i) {
  let b = house((i < 47 ? 'A' : 'C') + ' · Sruby ' + i + '–' + (i + 1), u, v, a, 16.3, 6.1),
    f = 0.69,
    e = f + 3.1,
    r = i % 4 === 1 ? 0x88564c : 0x794b44
  addRoom(b, f + 0.055)
  roof(b, 0, -0.06, 5.69, 11.35, e, 1.32, r, true)
  b.box(0, f - 0.76, 1.61, 6.8, 1.49, 3.05, stone, 'stone')
  b.box(0, f, 1.65, 6.95, 0.11, 3.04, 0xb88561, 'timber')
  for (let s of both) {
    let x = 5.75 * s
    roof(b, x, 0, 4.95, 6.12, e, 1.6, r)
    windowFrame(b, x, f + 3.55, -3.065, 1.13, 0.58, 180, 3)
    b.box(3.43 * s, f + 1.32, -3.17, 0.085, 3.56, 0.095, 0x96948a)
    b.box(3.06 * s, 0.43, -3.33, 0.75, 0.6, 0.48, 0xb7b8ab)
    b.box(3.06 * s, 0.43, -3.59, 0.48, 0.42, 0.04, 0x696964)

    for (let q of [0.36, 1.82, 3.14]) b.box(q * s, f + 1.49, 2.94, 0.118, 3.1, 0.118, green)
    for (let [q, w] of [
      [0.18, 0.36],
      [2.52, 1.48],
    ]) {
      b.box(q * s, f + 0.51, 2.94, w, 1, 0.1, 0x9f6452, 'boards')
      b.box(q * s, f + 1.01, 2.94, w + 0.08, 0.11, 0.17, green)
      for (let j = 0; j < w; j += 0.145)
        b.box((q - w / 2 + j) * s, f + 0.51, 3.015, 0.018, 0.98, 0.038, 0x613f34)
    }
    b.sign(String(s > 0 ? i + 1 : i), s * 3.77, 2.78, 3.086, 0.41, 0.178, 0, '#efc159', '#382512')
    b.rod([s * 8.14, -0.27, 3.17], [s * 8.14, e - 0.18, 3.17], 0.067, green)
    b.rod([s * 8.14, e - 0.18, 3.17], [s * 8.45, e - 0.12, 3.17], 0.07, green)
    b.block(0.18 * s, 2.94, 0.37, 0.15)
    b.block(2.51 * s, 2.94, 1.46, 0.17)
    steps(b, s * 1.08, 3.12, 1.26, f, 8)
    b.deck(s * 1.08, f + 0.047, 4.32, 1.37, 2.4, 0.51)
    b.box(s * 3.25, f + 1.56, 3.09, 0.09, 3.18, 0.085, green)
  }
  b.deck(0, f + 0.055, 1.65, 6.6, 3.04)
  b.box(0, e - 0.22, 2.98, 6.64, 0.22, 0.19, green)
  b.finish()
}
function canteen() {
  let b = house('Jídelna a kuchyně', 718, 1064, -123, 16.1, 18.3),
    f = 0.64,
    e = 4.37
  addRoom(b, f + 0.06, true)
  roof(b, 0, 3.54, 10.28, 16.1, e, 2.94, 0x6a4846, true)
  base(b, 0, -5.38, 15.95, 7.53, f, 3.31, 0xffedcf, 'paint')
  roof(b, 0, -5.38, 7.53, 15.95, f + 3.31, 2, 0x75524b, true, 0x855840)
  for (let s of both) {
    windowFrame(b, s * 8.02, f + 1.55, -5.32, 1.48, 1.13, 90 * s)

    let x = 3.72 * s
    roof(b, x, 7.115, 2.55, 0.87, e + 1.165, 0.87, 0x704744, false, 0x7d5847)
    b.box(x, e + 0.919, 7.56, 2.47, 0.517, 0.08, 0x57352b)
    for (let f of both) b.rod([x + 1.12 * f, e + 1.16, 7.61], [x, e + 1.88, 7.61], 0.055, green)
    b.box(x, e + 1.48, 7.61, 0.09, 0.81, 0.11, green)
    b.box(s * 8.06, f + 1.72, 8.7, 0.14, 3.56, 0.14, green)
    b.box(s * 4.85, 2.09, 11.63, 0.65, 3.64, 0.67, stone, 'stone')
    steps(b, s * 5.87, 9.93, 1.45, f + 0.06, 10)
    b.deck(s * 5.87, f + 0.06, 11.43, 1.45, 3, 0.51)
    b.deck(s * 5.62, f + 0.06, 9.323, 1.73, 1.247)
    b.box(s * 5.62, f - 0.172, 9.323, 1.73, 0.45, 1.247, stone, 'stone')
  }
  b.box(1, 6.07, -5.5, 0.78, 3.45, 0.82, 0xd4c4a4, 'stone')
  b.box(1, 7.86, -5.5, 1.03, 0.22, 1.05, iron)
  for (let x = -6; x <= 6; x += 3) windowFrame(b, x, 2.15, -9.16, 1.65, 1.08, 180)
  steps(b, 0, 11.93, 2.3, f + 0.06, 18)
  b.deck(0, f + 0.06, 14.63, 2.3, 5.4, 0.51)
  b.box(0, f - 0.73, 10.25, 10, 1.43, 3.26, stone, 'stone')
  b.box(0, f, 10.25, 10.3, 0.12, 3.48, 0xc18a60, 'timber')
  b.box(0, 4.03, 10.2, 10.66, 0.15, 4.25, 0x734741, 'tiles', 0.244)
  for (let x = -4; x <= 4; x += 2) if (x) b.box(x, 2.15, 11.72, 0.14, 3.03, 0.14, green)
  b.box(0, 3.57, 11.71, 9.94, 0.13, 0.17, brown)
  for (let s of both) {
    for (let y of [1.01, 1.37, 1.72]) b.box(s * 3.04, y, 11.71, 3.89, 0.13, 0.17, brown)
    b.block(3.04 * s, 11.71, 3.89, 0.21)
    b.block(s * 3, 10.28, 2.2, 1.65)
    table(b, s * 3, 10.28, f + 0.08)
  }
  b.deck(0, f + 0.06, 10.25, 10.3, 3.46)

  b.sign('JÍDELNA', 0, 3.52, 11.86, 2.04, 0.42)

  // Velký bílý přístřešek za jídelnou
  for (let x = -20; x <= -8; x += 3)
    for (let s of both) b.box(x, 1.58, 4.1 + s * 4.28, 0.11, 4.1, 0.11, cream)
  roof(b, -14.21, 4.1, 8.55, 11.86, 3.3, 1.38, 0xffffff, true, cream, 'paint', 0.19)
  for (let x = -19; x <= -9; x += 3.8)
    for (let z of [1.9, 6.1]) {
      table(b, x, z, 0.64)
      b.block(x, z, 2, 1.7)
    }
  b.box(-14, -0.27, 4.1, 12, 1.78, 8.5, 0xc9bbab, 'stone')
  b.deck(-14, 0.62, 4.1, 12, 8.5)
  steps(b, -13.7, 8.36, 5, 0.62, 8)
  b.deck(-13.7, 0.62, 9.56, 5, 2.4, 0.51)
  b.finish()
}
export function table(b, x, z, y = 0) {
  b.box(x, y + 0.79, z, 2.21, 0.09, 0.78, 0xc49259)
  for (let s of both) {
    b.box(x, y + 0.45, z + s * 0.74, 2.18, 0.088, 0.32, 0xc18b52)
    b.box(x + 0.74 * s, y + 0.37, z, 0.11, 0.13, 1.78, brown)
    for (let t of both)
      b.box(x + 0.74 * s, y + 0.39, z + t * 0.42, 0.09, 0.88, 0.13, brown, 'paint', t * 0.49)
  }
}
function lodge() {
  let b = house('B · Ubytovna', 639, 721, 43, 31.8, 11.9)
  boarding(b)
  roof(b, 0, 0, 11.9, 31.8, 6.15, 2.33, 0xb76248, true, 0xf2dcb2, 'paint')
  for (let s of both) {
    b.box(s * 2.52, 1.56, 8.36, 0.21, 3.53, 0.21, cream)
    b.block(s * 2.52, 8.36, 0.21, 0.21)
    b.box(s * 7, 8.24, -0.75, 0.8, 2, 0.75, 0xc19880, 'stone')
    b.box(s * 15.81, 3, 6.1, 0.12, 6, 0.12, iron)
  }
  b.box(0, 3.374, 7.31, 6, 0.2, 3.31, 0xb96343, 'tiles', 0.089)
  b.box(0, -0.07, 6.721, 5.46, 1.16, 1.61, 0xd3cabc, 'stone')
  b.deck(0, 0.51, 6.721, 5.46, 1.61)
  steps(b, 0, 7.52, 5.45, 0.51, 9)
  b.deck(0, 0.51, 8.87, 5.45, 2.7, 0.51)
  b.finish()
}
function hall() {
  let b = house('Sportovní hala', 222, 978, 12, 22.3, 9.85)
  sports(b)
  b.finish()
}
export function buildings() {
  ;[
    [113, 887, -72, 39],
    [90, 747, -53, 41],
    [228, 680, -61, 43],
    [356, 627, -62, 45],
    [857, 1350, -106, 47],
    [985, 1466, -105, 49],
    [1096, 1302, -103, 51],
    [1034, 1122, -119, 53],
    [955, 1229, -108, 55],
  ].forEach((p) => cabin(...p))
  canteen()
  lodge()
  hall()
  for (let [u, v, a, w, d, c] of [
    [391, 1018, 12, 12, 5.4, 0x804d40],
    [9, 901, -68, 9, 5],
    [842, 1578, 82, 12, 9],
    [998, 1636, -15, 9, 7],
    [1041, 1757, -15, 9, 7],
    [931, 1855, -24, 8, 7],
    [962, 1952, -20, 8, 7, 0xa03e2a],
    [1029, 2056, -18, 11, 13, 0x727274],
    [65, 498, 9, 13, 7],
    [210, 522, 14, 8, 6, 0xbd5032],
  ]) {
    let b = house(u === 391 ? 'Kancelář' : 'Vedlejší objekt', u, v, a, w, d)
    base(b, 0, 0, w, d, 0.38, 2.63)
    roof(b, 0, 0, d, w, 3.01, d * 0.28, c, true)
    door(b, 0, 0.41, d / 2)
    for (let s of both) windowFrame(b, w * 0.31 * s, 1.91, d / 2, 1.48, 1.13)
    b.finish()
  }
}
