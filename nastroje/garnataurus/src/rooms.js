import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Build, world, M, canvas, texture, tex, obstacles, floors, V, rad } from './world.js'
const sides = [-1, 1],
  white = 0xfff9df,
  brass = 0xd5a052,
  oak = 0xefbc7f,
  dark = 0x5b3421,
  frame = 0x623720
let state = 476
function rand() {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0
  return state / 4294967296
}
export const rooms = []
export function roomMaterials() {
  const c = canvas(1024)
  c.fillStyle = '#ffddb0'
  c.fillRect(0, 0, 1024, 1024)
  c.save()
  c.globalAlpha = 0.52
  c.translate(0, 1024)
  c.rotate(-Math.PI / 2)
  c.drawImage(tex.rough_wood.image, 0, 0)
  c.restore()
  for (let j = 0; j < 20; j++) {
    const y = j * 51.2
    c.fillStyle = 'rgba(113,64,26,' + (0.03 + rand() * 0.16) + ')'
    c.fillRect(0, y, 1024, 52)
    c.fillStyle = '#351901b0'
    c.fillRect(0, y, 1024, 2.4)
    c.fillStyle = '#fff4c777'
    c.fillRect(0, y + 2.6, 1024, 1.8)
    for (let i = 0; i < 32; i++) {
      let x = rand() * 1024,
        t = y + rand() * 49
      c.strokeStyle = 'rgba(90,31,9,' + rand() * 0.19 + ')'
      c.lineWidth = 0.4 + rand()
      c.beginPath()
      c.moveTo(x, t)
      c.quadraticCurveTo(x + 80, t + rand() * 6, x + rand() * 320, t)
      c.stroke()
    }
    for (let i = 0; i < 3; i++) {
      let x = rand() * 1024,
        t = y + 12 + rand() * 27
      for (let q = 1; q <= 4; q++) {
        c.strokeStyle = '#50200544'
        c.beginPath()
        c.ellipse(x, t, q * q * 1.35, q * 1.64, 0.01, 0, Math.PI * 2)
        c.stroke()
      }
      c.fillStyle = '#38100477'
      c.beginPath()
      c.ellipse(x, t, rand() * 6 + 2, rand() * 2 + 1, 0, 0, Math.PI * 2)
      c.fill()
    }
  }
  const wood = texture(c.canvas)
  wood.userData.mimeType = 'image/jpeg'
  const lam = (name, opts = {}) =>
    (M[name] = new T.MeshLambertMaterial({ name, vertexColors: true, side: T.DoubleSide, ...opts }))
  lam('pine', { map: wood })
  M.parquet = new T.MeshPhongMaterial({
    name: 'Parkety',
    vertexColors: true,
    map: wood,
    shininess: 27,
    specular: 0x493729,
  })
  lam('light', { emissive: 0xffe6ae, emissiveIntensity: 1.55 })
  lam('pane', {
    transparent: true,
    opacity: 0.105,
    depthWrite: false,
    envMap: tex.day,
    reflectivity: 0.36,
    combine: T.MixOperation,
  })
  let fabric = canvas(256)
  fabric.fillStyle = '#f9f8ef'
  fabric.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 256; i += 4) {
    fabric.fillStyle = i % 32 === 0 ? '#51441d45' : '#57482012'
    fabric.fillRect(i, 0, 1.3, 256)
    fabric.fillRect(0, i, 256, 1.3)
  }
  lam('cloth', { map: texture(fabric.canvas) })
  const shadow = canvas(128),
    g = shadow.createRadialGradient(64, 64, 5, 64, 64, 64)
  g.addColorStop(0, '#1b080298')
  g.addColorStop(0.64, '#220e0366')
  g.addColorStop(1, '#29180000')
  shadow.fillStyle = g
  shadow.fillRect(0, 0, 128, 128)
  lam('shade', { transparent: true, map: texture(shadow.canvas), depthWrite: false })
}
const orb = new T.SphereGeometry(1, 10, 7),
  flat = new T.PlaneGeometry(1, 1)
function sphere(b, x, y, z, r, c, k = 'paint') {
  b.append(orb, x, y, z, r, r, r, c, k)
}
function soft(b, x, y, z, w, h, d, c, round = 0.05, k = 'cloth') {
  const g = new RoundedBoxGeometry(w, h, d, 2, round)
  b.append(g, x, y, z, 1, 1, 1, c, k)
}
function ao(b, x, z, w, d, y = 0.009) {
  const batch = b.batch('shade'),
    i = batch.uv.length
  b.append(
    flat,
    x,
    y,
    z,
    w,
    d,
    1,
    0xffffff,
    'shade',
    new T.Quaternion().setFromAxisAngle(new V(1, 0, 0), -Math.PI / 2),
  )
  for (let j = 0; j < 8; j++) batch.uv[i + j] = flat.attributes.uv.array[j]
}
// Vnitřní souřadnice začínají na hotové podlaze. Otvory se vynechávají ve všech vrstvách stěny.
function wall(b, axis, at, lo, hi, h, out, openings = [], tint = 0xf3b786) {
  const along = axis === 'x'
  function box(u, y, v, w, dy, d, c, m = 'paint') {
    if (along) b.box(u, y, at + out * v, w, dy, d, c, m)
    else b.box(at + out * v, y, u, d, dy, w, c, m)
  }
  function block(u, w) {
    if (along) b.block(u, at, w, 0.17)
    else b.block(at, u, 0.17, w)
  }
  function fill(a, e, base, top) {
    if (e - a < 0.001 || top - base < 0.001) return
    let u = (a + e) / 2,
      y = (base + top) / 2
    box(u, y, 0, e - a, top - base, 0.15, 0xa5837a, 'boards')
    box(u, y, -0.089, e - a, top - base, 0.035, tint, 'pine')
    if (!base) box(u, 0.062, -0.117, e - a, 0.124, 0.037, frame)
  }
  let end = lo
  for (let [center, w, bottom, top, n = 4] of openings) {
    let a = center - w / 2,
      e = center + w / 2
    fill(end, a, 0, h)
    block((end + a) / 2, a - end)
    fill(a, e, 0, bottom)
    fill(a, e, top, h)
    end = e
    const y = (bottom + top) / 2,
      dy = top - bottom
    if (bottom > 0) {
      block(center, w)
      box(center, y, 0, w, dy, 0.012, 0xc0e2e8, 'pane')
      for (let j = 0; j <= n; j++)
        box(
          a + (j * w) / n,
          y,
          0,
          j === 0 || j === n ? 0.088 : j * 2 === n ? 0.067 : 0.037,
          dy + 0.09,
          0.226,
          white,
        )
      for (let j of [-0.5, 0.04, 0.5]) box(center, y + j * dy, 0, w + 0.09, 0.06, 0.231, white)
      box(center, bottom - 0.044, -0.029, w + 0.18, 0.06, 0.36, white)
    } else {
      for (let t of [a, e]) box(t, y, 0, 0.088, dy, 0.242, white)
      box(center, top, 0, w + 0.14, 0.108, 0.242, white)
      box(center, 0.014, 0, w, 0.028, 0.23, oak, 'pine')
    }
  }
  fill(end, hi, 0, h)
  block((end + hi) / 2, hi - end)
}
function floor(b, x, z, w, d, c = 0xdf8962) {
  b.box(x, -0.97, z, w + 0.055, 1.76, d + 0.055, 0xe6d6c6, 'stone')
  b.box(x, -0.05, z, w, 0.1, d, c, 'parquet')
  b.deck(x, 0, z, w, d)
}
function leaf(b, x, z, side = 1, length = 1.04) {
  // Otevřené křídlo s nadsvětlíkem a kováním
  let mid = z + (side * length) / 2
  b.box(x, 0.65, mid, 0.062, 1.29, length, 0xf6edd8, 'pine')
  for (let j = 0; j < 5; j++) b.box(x, 0.195 + j * 0.21, mid, 0.07, 0.009, length - 0.08, 0xa1896a)
  for (let j of [-1, 1]) b.box(x, 1.72, mid + length * 0.44 * j, 0.065, 0.86, length * 0.12, white)
  for (let y of [2.05, 1.66, 1.32]) b.box(x, y, mid, 0.074, y === 1.66 ? 0.036 : 0.13, length, white)
  b.box(x, 1.66, mid, 0.069, 0.76, 0.045, white)
  b.box(x, 1.66, mid, 0.012, 0.67, length * 0.84, 0xc4dadd, 'pane')
  let tip = z + side * (length - 0.12)
  b.box(x, 1, tip, 0.084, 0.23, 0.06, 0x89653a)
  b.rod([x - 0.094, 1.04, tip], [x + 0.094, 1.04, tip], 0.019, brass)
  for (let s of sides)
    b.rod([x + s * 0.094, 1.04, tip], [x + s * 0.094, 1.04, tip - side * 0.14], 0.019, brass)
  b.block(x, mid, 0.084, length)
}
function cupboard(b, x, z, w, side, along = true) {
  function slab(a, y, v, dx, dy, dz, c, k = 'paint') {
    if (along) b.box(x + a, y, z + side * v, dx, dy, dz, c, k)
    else b.box(x + side * v, y, z + a, dz, dy, dx, c, k)
  }
  slab(0, 0.52, -0.208, w, 1.04, 0.04, 0x8c572e)
  for (let y of [0.05, 0.715, 1.07]) slab(0, y, 0, w, 0.044, 0.48, oak, 'pine')
  for (let j = 0; j <= 4; j++) slab((j / 4 - 0.5) * w, 0.55, 0, 0.035, 1.03, 0.44, oak, 'pine')
  for (let j = 0; j < 4; j++) {
    let a = (j / 4 - 0.375) * w
    slab(a, 0.38, 0.216, w / 4 - 0.014, 0.62, 0.045, 0xf8c386, 'pine')
    slab(a + (j % 2 ? -1 : 1) * w * 0.078, 0.6, 0.259, 0.041, 0.046, 0.039, 0xad703b)
  }
  b.block(x, z, along ? w : 0.48, along ? 0.48 : w)
  ao(b, x, z, along ? w * 1.26 : 1.1, along ? 1.1 : w * 1.26)
}
function bed(b, x, z, side, end) {
  const pine = 0xeee4cc
  b.block(x, z, 0.955, 2.04)
  ao(b, x, z, 1.71, 2.83)
  for (let t of sides) for (let q of sides) b.box(x + t * 0.432, 1.04, z + q * 0.96, 0.083, 2.08, 0.087, pine)
  for (let y of [0.34, 1.58]) {
    b.box(x, y, z, 0.91, 0.107, 1.99, 0xccad86)
    for (let q of sides) {
      b.box(x + 0.433 * q, y + 0.047, z, 0.064, 0.148, 1.95, pine)
      b.box(x, y + 0.048, z + q * 0.959, 0.908, 0.146, 0.069, pine)
      b.box(x, y + 0.327, z + q * 0.959, 0.816, 0.115, 0.06, pine)
    }
    soft(b, x, y + 0.122, z, 0.827, 0.14, 1.83, 0x9aca8a)
    soft(b, x, y + 0.228, z - end * 0.68, 0.678, 0.163, 0.39, 0xc1db70, 0.075)
    soft(b, x, y + 0.23, z + end * 0.235, 0.804, 0.105, 1.302, 0x91c844)
    soft(b, x, y + 0.287, z - end * 0.31, 0.81, 0.072, 0.237, 0xb7d969, 0.03)
    for (let q of sides) b.box(x, y + 0.283, z + end * (0.72 + q * 0.028), 0.754, 0.003, 0.012, 0x628f3c)
  }
  b.box(x - side * 0.438, 1.995, z + end * 0.21, 0.066, 0.136, 1.49, pine)
  b.box(x + side * 0.435, 1.995, z, 0.065, 0.136, 1.93, pine)
  for (let t of sides) b.box(x - side * 0.497, 1.032, z - end * (0.68 + t * 0.19), 0.051, 2.061, 0.049, dark)
  for (let i = 0; i < 6; i++)
    b.box(x - side * 0.497, 0.234 + i * 0.303, z - end * 0.68, 0.066, 0.043, 0.402, 0x805034)
}
function picnic(b, x, z) {
  b.block(x, z, 1.92, 1.42)
  ao(b, x, z, 2.87, 2.02)
  b.box(x, 0.763, z, 1.9, 0.072, 0.7, 0xf0c996, 'pine')
  for (let s of sides) {
    b.box(x, 0.454, z + s * 0.585, 1.89, 0.068, 0.245, 0xf4ca91, 'pine')
    for (let j of sides) b.box(x + s * 0.706, 0.369, z, 0.091, 0.96, 0.095, oak, 'paint', j * 0.76)
    b.box(x + s * 0.706, 0.366, z, 0.09, 0.087, 1.38, oak)
  }
}
function cabins(b) {
  const ceiling = 3.045
  floor(b, 0, -1.47, 6.52, 3.18, 0xcba682)
  wall(
    b,
    'x',
    0.042,
    -3.26,
    3.26,
    ceiling,
    1,
    [
      [-2.63, 0.65, 1.19, 1.89, 2],
      [-1.11, 1.24, 0, 2.16],
      [1.11, 1.24, 0, 2.16],
      [2.63, 0.65, 1.19, 1.89, 2],
    ],
    0xac7b59,
  )
  wall(
    b,
    'x',
    -2.979,
    -3.26,
    3.26,
    ceiling,
    -1,
    [-2.44, -0.8, 0.8, 2.44].map((x) => [x, 1.42, 1.16, 2.08, 3]),
    0xa67c5e,
  )
  b.box(0, 2.945, -1.47, 6.54, 0.085, 3.18, 0xab7858, 'pine')
  for (let s of sides) {
    leaf(b, s * 0.51, 0.03, -1, 1.05)
    picnic(b, s * 1.52, -2.015)
    b.box(1.48 * s, 2.82, -1.53, 0.39, 0.066, 0.39, dark)
    sphere(b, 1.48 * s, 2.791, -1.53, 0.121, white, 'light')
    const x = s * 5.744
    cupboard(b, 7.79 * s, 0, 1.48, -s, false)
    floor(b, x, 0, 4.963, 6.12)
    wall(b, 'x', 2.982, x - 2.48, x + 2.48, ceiling, 1, [[x, 2.34, 1.15, 2.49, 6]])
    wall(b, 'x', -2.982, x - 2.48, x + 2.48, ceiling, -1)
    wall(b, 'z', 8.15 * s, -2.91, 2.91, ceiling, s, [[0, 1.87, 1.15, 2.44, 6]])
    wall(b, 'z', 3.343 * s, -2.91, 2.91, ceiling, -s, [[-0.587, 1.274, 0, 2.16]])
    // Vstup do ložnice z kryté společenské části
    b.box(3.21 * s, 1.08, -1.797, 0.064, 2.14, 1.08, white, 'pine')
    b.block(3.21 * s, -1.797, 0.08, 1.08)
    b.box(3.516 * s, 2.39, 0.72, 0.24, 0.307, 1.12, 0xfffcf0)
    b.box(3.638 * s, 2.31, 0.72, 0.012, 0.048, 0.96, 0x857968)
    for (let q of sides) {
      cupboard(b, x, q * 2.636, 2.38, -q)
      for (let t of sides) bed(b, x + t * 1.702, q * 1.838, t, q)
      // Šikmý obklad pod sedlovou střechou
      b.box(x + q * 1.18, 2.966, 0, 2.68, 0.084, 5.86, 0xfed19a, 'pine', 0, 0, q * -0.389)
      b.tri(
        [x - 2.38 * q, 2.41, q * 2.89],
        [x, 3.467, q * 2.89],
        [x + 2.38 * q, 2.41, q * 2.89],
        0xe8a977,
        'pine',
      )
    }
    b.box(x, 3.363, 0, 0.15, 0.196, 5.81, 0xd18c52, 'pine')
    b.box(x, 3.223, 0, 0.12, 0.061, 1.36, white, 'light')
    b.box(x, 3.27, 0, 0.163, 0.05, 1.47, 0xe1d1b3)
    for (let j = 0; j < 8; j++) {
      const u = -1.393 - j * 0.054
      b.box(
        s * 3.496,
        1.063,
        u,
        0.057 + 0.049 * Math.cos(j * 2.7),
        2.105,
        0.056,
        j % 2 ? 0xa88865 : 0xcfa77a,
        'cloth',
      )
    }
    b.rod([s * 3.515, 2.155, -1.28], [s * 3.515, 2.155, -1.897], 0.022, brass)
  }
}

function chair(b, x, z, s) {
  const c = 0xd6985a
  b.box(x, 0.444, z, 0.414, 0.048, 0.383, c, 'pine')
  for (let j of sides) b.box(x + j * 0.154, 0.19, z, 0.023, 0.024, 0.337, c)
  b.box(x, 0.226, z, 0.324, 0.028, 0.028, c)
  ao(b, x, z, 0.727, 0.666, 0.012)
  for (let j of sides)
    for (let t of sides) {
      b.box(x + t * 0.158, 0.226, z + j * 0.144, 0.038, 0.475, 0.041, c, 'paint', -j * 0.156, 0, t * 0.178)
    }
  for (let i = -3; i <= 3; i++)
    b.box(x + i * 0.057, 0.671, z + s * 0.19, 0.021, 0.43, 0.024, c, 'paint', s * 0.14)
  b.box(x, 0.878, z + s * 0.218, 0.422, 0.074, 0.042, c)
}
function diningRow(b, z) {
  const count = z > 7 ? 3 : 5
  for (let j = 0; j < count; j++) {
    const x = -5.31 + 1.828 * j
    b.box(x, 0.765, z, 1.816, 0.052, 0.77, 0xfbf9ed)
    b.box(x, 0.701, z, 1.71, 0.077, 0.69, oak)
    for (let s of sides) {
      for (let q of sides) b.box(x + q * 0.79, 0.369, z + 0.29 * s, 0.064, 0.735, 0.064, 0xc3894c)
      for (let i = -1; i <= 1; i++) chair(b, x + i * 0.59, z + s * 0.45, s)
    }
    ao(b, x, z, 3.55, 2.4)
  }
  b.block(-6.224 + count * 0.914, z, 1.828 * count, 1.36)
}
function hearth(b) {
  const x = 0.305
  b.block(x, -0.998, 1.98, 1.17)
  ao(b, x, -0.695, 3.4, 1.97)
  b.box(x, 0.81, -1, 1.89, 1.62, 1.033, 0x92745c)
  for (let row = 0; row < 14; row++) {
    for (let j = -3; j <= 3; j++) {
      let l = Math.max(-0.95, (j + (row % 2) * 0.5) * 0.331 - 0.163),
        r = Math.min(0.95, (j + (row % 2) * 0.5) * 0.331 + 0.154)
      if (l < r)
        b.box(
          x + (l + r) / 2,
          0.06 + row * 0.117,
          -0.47,
          r - l,
          0.107,
          0.081,
          rand() < 0.48 ? 0xc1946e : 0xe9c69d,
          'stone',
        )
    }
  }
  b.box(x, 0.962, -0.397, 1.41, 0.907, 0.113, 0x2d1f1b)
  b.box(x, 0.969, -0.335, 1.29, 0.806, 0.026, 0x110e0c)
  b.box(x, 0.46, -0.38, 1.62, 0.092, 0.25, 0x50443e)
  for (let j = 0; j < 5; j++)
    b.rod([x - 0.53, 0.58 + j * 0.05, -0.271], [x + 0.48, 0.695 - j * 0.03, -0.264], 0.044, 0x5c3320)
  for (let j = -6; j <= 6; j++) b.box(x + 0.103 * j, 0.962, -0.217, 0.018, 0.838, 0.021, 0x211c1a)
  b.box(x, 1.665, -0.97, 2.057, 0.128, 1.34, dark)
  let hood = new T.CylinderGeometry(0.445, 1.41, 1.54, 4, 1, false, Math.PI / 4)
  b.append(hood, x, 2.48, -0.965, 1, 1, 0.62, 0xf1dfc3)
  for (let i = 0; i < 9; i++) {
    const u = rand() * 1.14
    b.rock(x + (rand() - 0.5) * (1.56 - 0.7 * u), 1.838 + u, -0.384 - u * 0.276, 0.08, 0.063, 0.057, 0x684636)
  }
  b.box(x, 3.613, -1, 0.667, 0.96, 0.695, 0xd3987d, 'stone')
}
function service(b) {
  b.block(4.99, -0.421, 3.85, 0.64)
  b.box(4.99, 0.53, -0.42, 3.82, 1.06, 0.596, 0xad6a42, 'pine')
  for (let j = 0; j < 24; j++) b.box(3.164 + j * 0.159, 0.53, -0.11, 0.037, 1.06, 0.04, 0xf2bc74)
  b.box(4.99, 1.099, -0.422, 3.94, 0.09, 0.714, 0x854826, 'pine')
  b.sign('VÝDEJ', 4.98, 0.59, -0.068, 1.19, 0.385, 0, '#67381e', '#ffe1a3')
  for (let y of [1.32, 1.972, 2.61]) {
    b.box(5.3, y, -1.23, 3.69, 0.062, 0.36, oak, 'pine')
    for (let j = 0; j < 8; j++) {
      let u = 4.05 + j * 0.36
      b.rod([u, y + 0.04, -1.235], [u, y + 0.233, -1.235], 0.067, [0xe0e0cb, 0x577979, 0xa54a29][j % 3])
      b.rod([u, y + 0.23, -1.235], [u, y + 0.31, -1.235], 0.036, 0xe5d992)
    }
  }
  for (let q of [3.6, 6.45])
    for (let i = 0; i < 6; i++)
      b.rod([q, 1.14 + i * 0.021, -0.45], [q, 1.16 + i * 0.021, -0.45], 0.134, 0xfffcf5)
  b.box(-3.59, 0.897, -1.042, 3.7, 0.12, 0.805, 0x9d6943)
  b.block(-3.59, -1.042, 3.74, 0.81)
  for (let s of sides) b.box(-3.59 + s * 1.72, 0.43, -1.042, 0.115, 0.86, 0.682, frame)
  b.box(-3.59, 2.23, -1.37, 3.78, 1.98, 0.061, 0xf0ebdc, 'cloth')
  for (let j = 0; j < 3; j++) {
    let u = -4.5 + j * 0.87
    b.rod([u, 0.96, -1], [u, 1.391, -1], 0.186, 0xa4a8a4)
    b.rod([u, 1.391, -1], [u, 1.432, -1], 0.203, 0x565654)
    sphere(b, u, 1.447, -1, 0.048, 0x363434)
    b.box(u, 1.039, -0.782, 0.045, 0.059, 0.131, 0x464449)
  }
}
function canteen(b) {
  let h = 3.67
  floor(b, 0, 3.54, 16.1, 10.28, 0xca8966)
  wall(b, 'x', -1.511, -8.05, 8.05, h, -1, [], 0x9f5837)
  wall(
    b,
    'x',
    8.597,
    -8.05,
    8.05,
    h,
    1,
    [
      [-6.19, 2.18, 0.846, 2.195],
      [-3.1, 2.18, 0.846, 2.195],
      [0, 2.23, 0, 2.3],
      [3.1, 2.18, 0.846, 2.195],
      [6.19, 2.18, 0.846, 2.195],
    ],
    0xb66b46,
  )
  for (let s of sides) {
    wall(
      b,
      'z',
      s * 7.972,
      -1.44,
      8.54,
      h,
      s,
      [0.48, 3.55, 6.62].map((z) => [z, 2.34, 0.83, 2.2]),
      0xb8653f,
    )
    leaf(b, s * 1.057, 8.64, 1, 1.03)
    b.box(s * 1.058, 2.174, 9.155, 0.08, 0.157, 1.027, white)
    for (let j = 0; j < 3; j++) b.box(7.857 * s, 2.87, 0.48 + j * 3.07, 0.121, 0.124, 3.06, frame)
    // Otevřený štít a horní řada oken
    for (let j of sides) {
      let u = 3.54 + 3.16 * j
      b.tri(
        [7.98 * s, h, u - 1.98 * j],
        [7.98 * s, h + 2.274, u - 1.98 * j],
        [7.98 * s, h, u + 1.98 * j],
        0x8c4f37,
        'pine',
      )
    }
    b.box(7.981 * s, 3.764, 3.54, 0.133, 0.188, 2.38, 0x995733, 'pine')
    b.box(7.981 * s, 5.484, 3.54, 0.133, 0.874, 2.38, 0x995733, 'pine')
    b.tri([7.98 * s, 5.9, 2.36], [7.98 * s, 6.63, 3.54], [7.98 * s, 5.9, 4.72], 0x8c4f37, 'pine')
    b.box(s * 7.979, 4.449, 3.54, 0.022, 1.21, 2.331, 0xc4e4f6, 'pane')
    for (let j = -2; j <= 2; j++) b.box(7.978 * s, 4.449, 3.54 + j * 0.59, 0.15, 1.27, 0.065, white)
    for (let j of [-0.61, 0, 0.61]) b.box(7.978 * s, 4.449 + j, 3.54, 0.157, 0.066, 2.4, white)
  }
  b.box(0, 5.663, 3.54, 15.92, 0.133, 2.41, 0xb8764e, 'pine')
  for (let s of sides) {
    b.box(0, 4.539, 3.54 + s * 3.117, 15.93, 0.115, 4.57, 0xbe734e, 'pine', s * 0.523)
    b.box(0, 3.41, 3.54 + s * 2.83, 15.77, 0.165, 0.185, 0x693719)
    for (let j = -3; j <= 3; j++) {
      const x = j * 2.39
      b.box(x, 4.463, 3.54 + s * 3.111, 0.182, 0.284, 4.58, 0x67391f, 'paint', s * 0.523)
      if (s < 0 || j !== 0) b.box(x, 1.718, 3.54 + s * 4.862, 0.188, 3.436, 0.153, 0x744024)
      if (s === 1) for (let q of sides) b.box(x, 3.983, 3.54 + q * 2.83, 0.061, 1.07, 0.061, 0x734227)
      b.box(x, 5.55, 3.54, 0.185, 0.16, 2.41, 0x75422a)
      b.box(x, 3.31, 3.54 + s * 2.83, 1.21, 0.075, 0.153, 0xd9cdb6)
      b.box(x, 3.261, 3.54 + s * 2.83, 1.13, 0.052, 0.107, white, 'light')
      if (j % 2) {
        b.rod([x, 3.43, 3.54 + s * 2.31], [x, 2.97, 3.54 + s * 2.31], 0.011, dark)
        sphere(b, x, 2.904, 3.54 + s * 2.31, 0.119, white, 'light')
      }
    }
  }
  for (let j = -3; j <= 3; j++) {
    let last
    for (let i = 0; i <= 24; i++) {
      let z = -1.24 + i * 0.399,
        x = j * 2.37 + 0.166 * Math.sin(i * 0.27),
        y = 3.19 - 0.53 * Math.sin((i * Math.PI) / 24) ** 2 + 0.31 * (j % 2 === 0 ? 1 : 0)
      if (last) b.rod(last, [x, y, z], 0.007, 0x392217)
      if (i % 2) sphere(b, x, y - 0.038, z, 0.033, 0xffdfa1, 'light')
      last = [x, y, z]
    }
  }
  for (let j = 0; j < 4; j++) diningRow(b, 1.184 + 2.05 * j)
  hearth(b)
  service(b)
}
const cache = {}
export function addRoom(b, base, dining = false) {
  const key = dining ? 'Jídelní sál' : 'Společná veranda a ložnice'
  if (!cache[key]) {
    let o = obstacles.length,
      f = floors.length,
      local = new Build(key, 846, 1030, 0, 0)
    ;(dining ? canteen : cabins)(local)
    cache[key] = { obj: local.finish(new T.Group()), blocks: obstacles.splice(o), decks: floors.splice(f) }
  }
  const { obj, blocks, decks } = cache[key]
  for (let p of blocks) b.block(p.x, p.z, 2 * p.w, 2 * p.d)
  for (let p of decks) b.deck(p.x, p.y + base, p.z, 2 * p.w, 2 * p.d)
  const group = obj.clone()
  group.position.set(b.x, b.y + base, b.z)
  group.rotation.y = -b.a
  group.name = key + ' ' + rooms.length
  world.add(group)
  rooms.push({ group, dining, base: b.y + base, name: b.name })
}

export { soft, ao, sphere }
