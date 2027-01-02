import * as T from 'three'
import { V, canvas, texture, floorHeight } from '../src/world.js'
import { node, line, oval, bake, shade } from './zvirata.js'
const black = 0x172935,
  amber = 0xffaa15,
  white = 0xfff1cf,
  red = 0xe44126,
  turq = 0x47eacf,
  steel = 0x67848a
function box(o, x, y, z, w, h, d, c, rot = 0) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: c }))
  m.position.set(x, y, z)
  m.rotation.y = rot
  o.add(m)
  return m
}
function glow(o, x, y, z, r, c) {
  let q = new T.Mesh(new T.SphereGeometry(r, 12, 8), new T.MeshBasicMaterial({ color: c }))
  q.position.set(x, y, z)
  o.add(q)
  return q
}
export function prop(world, kind, p, turn = 0) {
  const g = node(world, p.x, p.y, p.z)
  g.rotation.y = turn
  if (kind === 'radio' || kind === 'sound') {
    box(g, 0, 0.24, 0, 0.314, 0.46, 0.172, black)
    for (let s of [-1, 1]) box(g, s * 0.154, 0.245, 0, 0.041, 0.421, 0.179, amber)
    box(g, 0, 0.334, 0.088, 0.235, 0.12, 0.02, 0x6cf8c7)
    for (let j = 0; j < 5; j++) box(g, 0, 0.06 + 0.037 * j, 0.092, 0.218, 0.019, 0.012, steel)
    line(g, [-0.09, 0.45, 0], [-0.09, 0.911, 0], 0.024, black, 0.016)
    line(g, [0.086, 0.452, 0], [0.086, 0.529, 0], 0.041, amber)
    glow(g, 0, 0.453, 0.062, 0.025, turq)
    if (kind === 'sound') {
      for (let s of [-1, 1]) {
        let x = 0.39 * s
        box(g, x, 0.24, 0, 0.37, 0.449, 0.25, 0x366273)
        for (let [r, c, z] of [
          [0.155, amber, 0.14],
          [0.136, black, 0.15],
          [0.066, steel, 0.17],
        ])
          oval(g, x, 0.24, z, r, r, 0.03, c)
      }
    }
  } else if (kind === 'fruit') {
    for (let j = 0; j < 8; j++) {
      let x = Math.sin(4 * j) * 0.239,
        z = Math.cos(4 * j) * 0.166,
        y = j === 7 ? 0.301 : 0.146
      if (j === 7) x = z = 0
      oval(g, x, y, z, 0.111, 0.123, 0.114, j % 2 ? 0xf34015 : 0xd11919)
      line(g, [x, y, z], [x + 0.033, y + 0.165, z], 0.01, 0x64370d)
      oval(g, x + 0.054, y + 0.143, z, 0.071, 0.013, 0.028, 0x669720, 0, 0, 0.51)
    }
    for (let s of [-1, 1])
      for (let j of [0.05, 0.14]) {
        box(g, 0, j, s * 0.28, 0.764, 0.074, 0.027, 0xc9792d)
        box(g, s * 0.365, j, 0, 0.027, 0.077, 0.55, 0xd38735)
      }
  } else if (kind === 'kit') {
    box(g, 0, 0.249, 0, 0.659, 0.471, 0.263, red)
    for (let s of [-1, 1]) {
      box(g, 0.141 * s, 0.516, 0, 0.032, 0.106, 0.08, black)
      box(g, 0, 0.257, s * 0.136, 0.279, 0.076, 0.012, white)
      box(g, 0, 0.257, s * 0.136, 0.076, 0.279, 0.012, white)
    }
    box(g, 0, 0.566, 0, 0.313, 0.034, 0.08, black)
  } else if (kind === 'blanket') {
    for (let j = 0; j < 2; j++) {
      let y = 0.122 + j * 0.188
      line(g, [-0.417, y, 0], [0.417, y, 0], 0.138, j ? 0xff9632 : 0xb84123)
      for (let s of [-1, 1]) line(g, [s * 0.243, y, 0], [s * 0.293, y, 0], 0.144, 0x215864)
    }
  } else if (kind === 'clue') {
    for (let j = 0; j < 5; j++) {
      const k = node(g, j % 2 ? 0.21 : -0.21, 0, j * 0.643)
      const q = k.position.clone().applyQuaternion(g.quaternion).add(p)
      k.position.y = floorHeight(q.x, q.z) - p.y + 0.048
      oval(k, 0, 0, 0, 0.191, 0.025, 0.173, 0x553415)
      for (let s of [-1, 0, 1])
        oval(k, s * 0.173, 0, 0.21 - Math.abs(s) * 0.071, 0.078, 0.026, 0.188, 0x563316, 0, s * 0.667)
    }
  } else if (kind === 'trap') {
    for (let s of [-1, 1]) {
      box(g, s * 2, 0.81, 0, 0.104, 1.82, 0.104, 0x7d4923)
      box(g, s * 2, 1.676, 0, 0.165, 0.265, 0.165, amber)
    }
    for (let j = -2; j <= 2; j += 0.25) {
      line(g, [j, 0.079, -2], [j, 0.079, 2], 0.013, white)
      line(g, [-2, 0.079, j], [2, 0.079, j], 0.013, white)
    }
    const mesh = node(g)
    for (let i = 0; i < 20; i++) {
      let x = Math.sin((i * Math.PI) / 10),
        z = Math.cos((i * Math.PI) / 10)
      line(mesh, [x * 1.78, 0, z * 1.78], [x * 1.34, 2.1, z * 1.34], 0.016, 0xe6b762)
    }
    for (let j = 0; j < 7; j++) {
      let r = 1.78 - (0.44 * j) / 6
      let ring = new T.Mesh(
        new T.TorusGeometry(r, 0.012, 4, 36),
        new T.MeshLambertMaterial({ color: 0xe6b762 }),
      )
      ring.rotation.x = Math.PI / 2
      ring.position.y = 0.35 * j
      mesh.add(ring)
    }
    mesh.visible = false
    g.net = mesh
    box(g, 0, 0.259, 0, 0.524, 0.456, 0.324, black)
    g.bulb = glow(g, 0, 0.503, 0, 0.112, amber)
  } else if (kind === 'beacon') {
    line(g, [0, -0.17, 0], [0, 1.19, 0], 0.166, 0x985e35)
    for (let y of [0.12, 0.87, 1.16]) line(g, [0, y, 0], [0, y + 0.073, 0], 0.182, amber)
    g.bulb = glow(g, 0, 1.42, 0, 0.218, amber)
  }
  if (!['trap', 'clue'].includes(kind)) shade(g, 1.29, 0.841)
  return bake(g)
}
export function sanctuary(scene, p) {
  const g = node(scene, p.x, p.y, p.z)
  g.rotation.y = -0.83
  for (let s of [-1, 1]) {
    let x = 2.86 * s
    for (let j = 0; j < 8; j++)
      box(g, x, 0.33 + j * 0.674, 0, 1.1 - j * 0.041, 0.652, 1.09, 0x635f52 + j * 0x040505, (j % 2) * 0.094)
    for (let j = 0; j < 3; j++)
      box(g, x, 1.685 + j * 0.633, 0.572, 0.35, 0.35, 0.087, 0xa5cc74).rotation.z = 0.785
    for (let j = 0; j < 25; j++)
      oval(
        g,
        x + s * (Math.random() * 1.97 + 0.54),
        Math.random() * 2,
        Math.random() * 2 - 1,
        0.88,
        0.68,
        0.85,
        j % 2 ? 0x395924 : 0x507336,
      )
  }
  box(g, 0, 5.34, 0, 7, 0.634, 1.14, 0x75796a)
  const door = node(g)
  for (let j = -6; j <= 6; j++) box(door, j * 0.379, 2.51, 0, 0.366, 5.1, 0.337, 0x66371c)
  for (let y of [0.54, 2.5, 4.44]) box(door, 0, y, 0.178, 4.953, 0.197, 0.075, black)
  const gems = []
  for (let j = -1; j <= 1; j++) {
    box(g, j * 0.935, 5.354, 0.61, 0.452, 0.45, 0.117, black).rotation.z = 0.785
    gems.push(glow(g, j * 0.935, 5.36, 0.708, 0.15, 0x666150))
  }
  let portal = new T.Mesh(
    new T.PlaneGeometry(5.25, 5.31),
    new T.MeshBasicMaterial({ color: 0xffffb3, transparent: true, opacity: 0.75, side: T.DoubleSide }),
  )
  portal.position.set(0, 2.48, -0.41)
  g.add(portal)
  return { g: bake(g), door, gems, portal }
}
export function sparks(scene) {
  let a = new Float32Array(420 * 3)
  for (let i = 0; i < a.length; i += 3) {
    a[i] = Math.random() * 68 - 34
    a[i + 1] = Math.random() * 8 - 4
    a[i + 2] = Math.random() * 68 - 34
  }
  const b = new T.BufferGeometry()
  b.setAttribute('position', new T.BufferAttribute(a, 3))
  let c = canvas(64),
    r = c.createRadialGradient(32, 32, 1, 32, 32, 32)
  r.addColorStop(0, '#ffffcd')
  r.addColorStop(0.15, '#ffec87')
  r.addColorStop(0.49, '#ffb41355')
  r.addColorStop(1, '#ff952000')
  c.fillStyle = r
  c.fillRect(0, 0, 64, 64)
  let m = new T.Points(
    b,
    new T.PointsMaterial({
      map: texture(c.canvas),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      size: 0.26,
    }),
  )
  scene.add(m)
  return m
}

export function waterToy(o) {
  const g = node(o)
  const orange = 0xf66b26,
    blue = 0x1183ac
  line(g, [0, 0, 0.083], [0, 0, -0.21], 0.046, blue)
  line(g, [0, 0, -0.185], [0, 0, -0.238], 0.056, orange)
  line(g, [0, 0, 0.077], [0, 0, 0.099], 0.052, orange)
  line(g, [0, 0, 0.04], [0, -0.168, 0.082], 0.028, orange)
  oval(g, 0, 0.048, 0.03, 0.046, 0.048, 0.112, turq)
  line(g, [0, 0.068, 0.024], [0, 0.105, 0.024], 0.021, amber)
  for (let j = 0; j < 4; j++) line(g, [0, 0, -0.101 + j * 0.021], [0, 0, -0.092 + j * 0.021], 0.048, white)
  return bake(g)
}
