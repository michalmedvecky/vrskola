import { Build, footprint, X, Z, rad, ground, R, bank, width, line, U, W } from './world.js'
import { shade } from './land.js'
const both = [-1, 1],
  white = 0xefe9d9,
  bark = 0x9b5934,
  wire = 0x39362d
function net(b, w, y, z, h, step = 0.19) {
  for (let x = -w / 2; x <= w / 2; x += step) b.box(x, y + h / 2, z, 0.012, h, 0.012, wire)
  for (let t = 0; t < h; t += step) b.box(0, y + t, z, w, 0.012, 0.012, wire)
}
function court() {
  let pad = footprint(1183, 827, -33, 23, 12),
    b = new Build('Volejbal', 1183, 827, -33, pad.h)
  b.deck(0, 0.13, 0, 23, 12)
  b.box(0, -0.21, 0, 23, 0.68, 12, 0x939eab, 'gravel')
  for (let s of both) {
    b.box(9 * s, 0.14, 0, 0.065, 0.016, 9, white)
    b.box(0, 0.14, s * 4.5, 18, 0.016, 0.06, white)
    b.rod([0, 0.06, 5.25 * s], [0, 2.88, 5.25 * s], 0.058, white)
    b.block(0, 5.25 * s, 0.15, 0.15)
  }
  b.box(0, 2.46, 0, 0.036, 0.088, 10.5, white)
  for (let z = -5.15; z < 5.2; z += 0.12) b.box(0, 1.98, z, 0.009, 0.95, 0.009, wire)
  for (let y = 1.5; y < 2.45; y += 0.12) b.box(0, y, 0, 0.009, 0.009, 10.48, wire)
  b.finish()
  let p = footprint(1076, 752, -34, 6.6, 6.42)
  b = new Build('Stolní tenis', 1076, 752, -34, p.h)
  b.deck(0, 0.14, 0, 6.6, 6.42)
  b.box(0, -0.1, 0, 6.6, 0.48, 6.42, 0xcacccb, 'stone')
  for (let s of both) {
    b.block(1.6 * s, 0, 1.52, 2.73)
    b.box(1.6 * s, 0.9, 0, 1.52, 0.11, 2.73, 0xc5c2ad)
    b.box(1.6 * s, 1.04, 0, 1.52, 0.16, 0.03, 0x545754)
    for (let f of both) b.box(1.6 * s, 0.48, 0.92 * f, 1, 0.75, 0.22, 0x797871)
  }
  b.finish()
  for (let s of both) {
    let x = 1394 - 128 * s,
      z = 1099 - 198 * s
    b = new Build('Fotbalová branka', x, z, -33)
    for (let q of both) {
      b.rod([q * 3, -0.24, 0], [q * 3, 2.36, 0], 0.06, white)
      b.rod([q * 3, 2.36, 0], [q * 3, 0, -1.23 * s], 0.035, white)
      b.block(q * 3, 0, 0.1, 0.1)
    }
    b.rod([-3, 2.36, 0], [3, 2.36, 0], 0.065, white)
    net(b, 6, 0, -1.2 * s, 2.32)
    b.finish()
  }
}
function ropes() {
  let b = new Build('Vysoké lanové centrum', 856, 618, -34)
  for (let i = 0; i < 6; i++) {
    let a = (i * Math.PI) / 3,
      x = 5.1 * Math.cos(a),
      z = 7.1 * Math.sin(a),
      j = a + Math.PI / 3,
      u = 5.1 * Math.cos(j),
      v = 7.1 * Math.sin(j)
    b.rod([x, -0.74, z], [x, 10.1, z], 0.2, bark)
    b.block(x, z, 0.5, 0.5)
    for (let y of [4.1, 8.1]) {
      b.rod([x, y - 0.16, z], [x, y, z], 1, 0x56372a)
      b.rod([x, y + 1.81, z], [u, y + 1.81, v], 0.022, wire)
      b.rod([x, y, z], [u, y, v], 0.027, wire)
      for (let f = 0.18; f < 0.86; f += 0.105) {
        let h = x + (u - x) * f,
          k = z + (v - z) * f
        b.rod([h, y, k], [h, y + 1.81, k], 0.015, wire)
        if (i % 2) b.box(h, y, k, 0.33, 0.13, 0.86, 0xb47c48, 'paint', 0, -Math.atan2(v - z, u - x))
        else b.rod([h, y - 0.1, k], [h, y + 0.01, k], 0.235, bark)
      }
    }
  }
  b.box(0, 5, 0, 2.75, 11, 0.48, 0xb08b52)
  b.block(0, 0, 2.75, 0.48)
  for (let i = 0; i < 116; i++)
    b.rock(
      R(-1.22, 1.22),
      R(0.32, 10.3),
      0.26,
      0.105,
      0.087,
      0.09,
      [0xd66d37, 0x525458, 0x99331d, 0x797f40][i % 4],
    )
  b.finish()
  b = new Build('Altán', 845, 519)
  for (let i = 0; i < 8; i++) {
    let a = (i * Math.PI) / 4,
      x = 3.12 * Math.cos(a),
      z = 3.12 * Math.sin(a),
      j = a + Math.PI / 4,
      u = 3.12 * Math.cos(j),
      v = 3.12 * Math.sin(j)
    b.rod([x, -0.44, z], [x, 2.7, z], 0.115, bark)
    b.block(x, z, 0.24, 0.24)
    b.tri([x, 2.7, z], [0, 4.26, 0], [u, 2.7, v], 0xab6146, 'tiles')
    b.rod([x, 2.7, z], [u, 2.7, v], 0.096, bark)
    if (i !== 1 && i !== 5) b.rod([x, 0.88, z], [u, 0.88, v], 0.066, bark)
  }
  b.finish()
}
function hearth(u, v) {
  let b = new Build('Ohniště', u, v)
  for (let t = 0; t < 16; t++) {
    let a = (Math.PI * t) / 8
    b.rock(1.02 * Math.sin(a), 0.11, 1.02 * Math.cos(a), 0.25, R(0.14, 0.28), 0.24, 0x89857e)
    if (t % 3 === 0) {
      b.box(3 * Math.sin(a), 0.41, 3 * Math.cos(a), 2.18, 0.16, 0.4, 0xa5693f, 'paint', 0, a)
      for (let q of both)
        b.rod(
          [3 * Math.sin(a) + q * 0.63 * Math.cos(a), -0.2, 3 * Math.cos(a) - q * 0.63 * Math.sin(a)],
          [3 * Math.sin(a) + q * 0.63 * Math.cos(a), 0.41, 3 * Math.cos(a) - q * 0.63 * Math.sin(a)],
          0.14,
          0x684124,
        )
    }
  }
  b.rod([0, -0.12, 0], [0, 0.1, 0], 0.95, 0x3b342c)
  b.finish()
}
export function equipment() {
  court()
  ropes()
  hearth(923, 804)
  hearth(1890, 1207)
  hearth(619, 1145)
  let b = new Build('Hřiště u lesa', 370, 204, 26)
  b.box(0, -0.15, 0, 25, 0.66, 13, 0xffdb94, 'gravel')
  for (let s of both) {
    b.box(s * 12.47, 0.21, 0, 0.16, 0.25, 13, white)
    b.box(0, 0.21, s * 6.44, 25, 0.25, 0.16, white)
    for (let j = 0; j < 4; j++) b.box(0, 0.35 + j * 0.36, -9 - j * 0.86, 23, 0.29, 0.88, 0xb4b8b8)
  }
  b.finish()
  b = new Build('Rozcestník', 682, 979, -127)
  b.rod([0, -0.3, 0], [0, 3.8, 0], 0.12, 0x976842)
  for (let [i, a] of ['Sázava  →', '←  Sruby C', 'Sruby A  →', '←  Jídelna'].entries()) {
    let x = i % 2 ? -0.4 : 0.4,
      y = 3.45 - i * 0.364
    b.box(x, y, 0.147, 1.54, 0.32, 0.08, 0x684227)
    b.sign(a, x, y, 0.192, 1.48, 0.295)
    b.sign(a.replace('→', '⇦').replace('←', '→').replace('⇦', '←'), x, y, 0.102, 1.48, 0.295, Math.PI)
  }
  b.finish()
  b = new Build('Kameny a rákosí', 846, 1030, 0, 0)
  for (let i = 0; i < 1600; i++) {
    let x = R(-108, 213),
      z = R(-200, 19),
      d = bank(x, z) - width(x, z)
    if (Math.abs(d) > 2.7) continue
    let h = ground(x, z),
      r = R(0.12, 0.58)
    b.rock(x, h, z, r, r * 0.75, r * 0.77, 0x827d6a)
    for (let j = 0; j < 14; j++) {
      let u = x + R(-0.68, 0.68),
        v = z + R(-0.58, 0.58)
      b.tri(
        [u - 0.05, h - 0.13, v],
        [u + 0.05, h - 0.12, v + 0.045],
        [u + R(-0.38, 0.38), h + R(0.43, 1.54), v + 0.12],
        j % 2 ? 0x838437 : 0x9e9c47,
      )
    }
  }
  b.finish()
}
