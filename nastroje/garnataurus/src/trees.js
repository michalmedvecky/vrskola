import * as T from 'three'
import {
  Build,
  V,
  M,
  X,
  Z,
  U,
  W,
  canvas,
  texture,
  world,
  ground,
  bank,
  width,
  R,
  obstacles,
  dist,
  clamp,
} from './world.js'
import { shade, pathAt } from './land.js'
// Drobné větévky a listy v několika vrstvách průhledných korun.
function crown(pine) {
  let c = canvas(512),
    pi = Math.PI
  c.translate(256, 502)
  c.scale(0.65, 0.86)
  c.translate(-256, -502)
  function twig(x, y, a, l, depth) {
    let u = x + Math.sin(a) * l,
      v = y - Math.cos(a) * l
    c.strokeStyle = pine ? '#524933' : '#66523b'
    c.lineWidth = 0.85 + depth * depth * 0.46
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.stroke()
    if (depth > 0) {
      for (let j of [-1, 0, 1])
        twig(u, v, a + j * R(0.31, 0.98) + R(-0.26, 0.26), l * R(0.54, 0.81), depth - 1)
      if (depth > 1) return
    }
    for (let i = 0; i < 13; i++) {
      let t = R(),
        h = x + (u - x) * t + R(-22, 22),
        k = y + (v - y) * t + R(-19, 19)
      let r = pine ? R(4, 13) : R(2.6, 7.8),
        lit = clamp(R(36, 80) - k * 0.051 + depth * 2, 15, 79)

      c.fillStyle = 'hsl(' + R(54, pine ? 94 : 83) + ' 25% ' + lit + '%)'
      c.beginPath()
      c.ellipse(h, k, r, pine ? 1.95 : r * R(0.42, 0.89), a + R(-2.34, -0.81), 0, pi * 2)
      c.fill()
    }
  }
  for (let i = -2; i <= 2; i++) twig(255, 501, i * 0.48, R(98, 135), 5)
  let map = texture(c.canvas)
  map.wrapS = map.wrapT = T.ClampToEdgeWrapping
  return map
}
function distant(pine, leaf) {
  let c = canvas(512, 768)
  c.fillStyle = '#50402b'
  c.fillRect(252, 132, 11, 636)
  for (let i = 0; i < 69; i++) {
    let t = i / 69,
      y = 626 - t * 477,
      x = (i % 2 ? 1 : -1) * R(0.18, 0.93),
      scale = pine ? (1 - t) * 0.87 + 0.19 : Math.sin(t * 3.1) * 0.52 + 0.45
    c.save()
    c.translate(256 + x * scale * 125, y)
    c.rotate(x * (pine ? 1.75 : 1.09))
    c.drawImage(leaf.image, -123 * scale, -172 * scale, 246 * scale, 177 * scale)
    c.restore()
  }
  let map = texture(c.canvas)
  map.wrapS = map.wrapT = T.ClampToEdgeWrapping
  return map
}
let canopy = []
function prototype(kind, far) {
  let pine = kind === 1,
    b = new Build('Strom', 846, 1030, 0, 0),
    pos = [],
    uv = [],
    col = [],
    nor = [],
    idx = []
  function spray(center, dir, span, w, h, light) {
    let side = span
        .clone()
        .normalize()
        .multiplyScalar(w * 0.5),
      tip = dir.clone().normalize().multiplyScalar(h),
      n = pos.length / 3
    for (let [i, j] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ]) {
      let p = center.clone().addScaledVector(side, i).addScaledVector(tip, j),
        a = light * (0.66 + 0.39 * j)
      pos.push(...p.toArray())
      uv.push((i + 1) / 2, j)
      col.push(a, a, a)
      let normal = new V(p.x, pine ? 3 : 2 + (p.y - 7) * 0.4, p.z).normalize()
      nor.push(...normal.toArray())
    }
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  if (far) {
    for (let i = 0; i < 3; i++) {
      let a = (Math.PI * i) / 3
      spray(
        new V(0, -0.55, 0),
        new V(0, 1, 0),
        new V(Math.cos(a), 0, Math.sin(a)),
        pine ? 7.4 : 10.8,
        12.3,
        1,
      )
    }
  } else {
    b.rod(
      [0, -0.6, 0],
      [0.11, 9.96, 0.14],
      pine ? 0.216 : 0.288,
      kind === 2 ? 0xf9eed5 : 0x91674a,
      'timber',
      0.18,
    )
    let count = pine ? 63 : 36
    for (let i = 0; i < count; i++) {
      let t = i / count,
        a = i * 2.39 + R(-0.29, 0.29),
        s = Math.sin(a),
        c = Math.cos(a),
        y = pine ? 1.95 + t * 8.46 : 4.15 + 6 * t
      let r = pine
        ? (0.42 + 2.52 * (1 - t)) * R(0.81, 1.08)
        : (0.92 + 2.83 * Math.sin(t * 2.96 + 0.48)) * R(0.68, 1.08)
      let core = new V(0.08, y - (pine ? 0.06 : 2.33), 0.09),
        tip = new V(s * r, y, c * r)
      if (pine ? i % 3 === 0 : i % 2 === 0)
        b.rod(
          core.toArray(),
          tip.toArray(),
          pine ? 0.054 : 0.117,
          kind === 2 ? 0xd4c4a4 : 0x54412e,
          'paint',
          0.22,
        )
      let side = new V(c, 0, -s)
      if (pine) {
        let h = r * 1.35 + 0.32
        spray(core, new V(s, R(-0.58, 0.22), c), side, h * 0.94, h, 0.52 + t * 0.42)
        spray(core, new V(s, 0.09, c), new V(c, 0.72, -s), h * 0.81, h, 0.62 + t * 0.37)
      } else {
        for (let j = 0; j < 3; j++) {
          let dir = new V(s * R(0.21, 0.85), R(0.28, 1.4), c * R(0.21, 0.85))
          spray(
            tip.clone().lerp(core, 0.37),
            dir,
            new V(Math.cos(a + j * 1.13), R(-0.67, 0.67), -Math.sin(a + j * 1.13)),
            R(3.12, 4.52),
            R(2.17, 3.83),
            0.56 + t * 0.61,
          )
        }
      }
    }
  }
  let g = new T.BufferGeometry()
  g.setIndex(idx)
  for (let [k, d, size] of [
    ['position', pos, 3],
    ['normal', nor, 3],
    ['color', col, 3],
    ['uv', uv, 2],
  ])
    g.setAttribute(k, new T.Float32BufferAttribute(d, size))
  let mat = new T.MeshLambertMaterial({
    name: 'Listoví',
    vertexColors: true,
    side: T.DoubleSide,
    map: canopy[(pine ? 1 : 0) + (far ? 2 : 0)],
    alphaTest: 0.34,
  })
  mat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal *= faceDirection;',
    )
  }
  let group = b.finish(new T.Group())
  group.add(new T.Mesh(g, mat))
  return group.children
}
function forest(u, v) {
  let left =
    u < 840 + Math.min(0, (v - 1650) * 0.32) + Math.sin(v * 0.016) * 38 &&
    v > Math.min(1030 + Math.sin(u * 0.016) * 10, 1035 + (u - 493) * 0.33)
  return (
    left ||
    u < -12 ||
    (v < 110 && u > 475) ||
    v < 42 ||
    v > 2170 ||
    (u < 273 && v < 342) ||
    (u > 462 && u < 725 && v < 364) ||
    (u > 1100 && v > 1510 + Math.sin(u * 0.005) * 140) ||
    (u > 2080 && v > 950)
  )
}
const groves = [
  [18, 706, 67],
  [120, 573, 72],
  [302, 496, 55],
  [415, 464, 67],
  [482, 532, 83],
  [471, 668, 94],
  [595, 602, 48],
  [736, 706, 44],
  [830, 753, 72],
  [717, 844, 77],
  [835, 960, 79],
  [880, 1001, 72],
  [901, 1357, 48],
  [1174, 1377, 66],
  [1093, 1501, 44],
  [1003, 1568, 44],
  [863, 395, 76],
  [946, 352, 60],
  [703, 320, 58],
  [992, 213, 50],
  [1640, 1051, 42],
  [1654, 1167, 55],
  [1844, 1103, 45],
  [1998, 1354, 68],
  [1126, 1858, 83],
  [825, 1886, 52],
  [705, 1546, 108],
  [848, 250, 59],
  [404, 326, 71],
]
export function trees() {
  canopy = [crown(false), crown(true)]
  canopy.push(distant(false, canopy[0]), distant(true, canopy[1]))
  let sets = Array.from({ length: 5 }, () => []),
    cells = new Set()
  let no = obstacles.slice(),
    dummy = new T.Object3D()
  const walls = [
    [639, 721, 43, 15.9, 5.95],
    [222, 978, 12, 11.15, 4.925],
  ].map(([u, v, a, w, d]) => ({
    x: X(u),
    z: Z(v),
    c: Math.cos((a * Math.PI) / 180),
    s: Math.sin((a * Math.PI) / 180),
    w,
    d,
  }))
  function plant(u, v, kind, height, far = false) {
    let x = X(u),
      z = Z(v),
      cell = Math.round(x / 4) + ',' + Math.round(z / 4)
    if (
      cells.has(cell) ||
      pathAt(x, z) > 13 ||
      Math.abs(bank(x, z)) < width(x, z) + 1.4 ||
      no.some((p) => dist(p, x, z) < 2.62)
    )
      return
    let y = ground(x, z)
    cells.add(cell)
    dummy.position.set(x, y - 0.05, z)
    dummy.rotation.y = R(0, 6.28)
    for (let wall of walls) height = Math.min(height, Math.max(1, dist(wall, x, z) * 1.41))
    let sz = height / 12,
      t = sz * R(0.79, 1.29)
    dummy.scale.set(t, sz, t)
    dummy.updateMatrix()
    let color = new T.Color().setHSL(
      kind === 1 ? R(0.225, 0.32) : R(0.177, 0.272),
      kind === 1 ? 0.26 : R(0.33, 0.51),
      kind === 1 ? R(0.41, 0.6) : R(0.48, 0.69),
    )
    sets[far ? 3 + (kind % 2) : kind].push([dummy.matrix.clone(), color])
    shade(x, z, height * 0.476, far ? 0.66 : 0.84)
    if (!far) {
      obstacles.push({ x, z, w: 0.235 * t, d: 0.235 * t, c: 1, s: 0, name: 'Kmen' })
    }
  }
  for (let [u, v, r] of groves) {
    plant(u, v, R() < 0.37 ? 1 : 0, R(12, 21))
    for (let i = 0; i < (r * r) / 460; i++)
      plant(
        u + R(-r * 0.69, r * 0.69),
        v + R(-r * 0.63, r * 0.63),
        R() < 0.21 ? 1 : R() < 0.7 ? 0 : 2,
        R(7, 17),
      )
  }
  for (let i = 0; i < 19500; i++) {
    let x = R(-325, 331),
      z = R(-341, 336),
      u = U(x),
      v = W(z),
      r = bank(x, z),
      d = Math.abs(r) - width(x, z)
    let shore = d < R(8, 29) && d > 1.3,
      far =
        u < -95 ||
        v < -128 ||
        u > 2140 ||
        v > 2185 ||
        r < -42 ||
        (x < -54 && z > 37) ||
        (z > 119 && Math.abs(x) > 39)
    if (!shore && !forest(u, v) && !(r < 0 && R() < 0.4)) continue
    if ((shore && u > 1196 && u < 1345 && r > 0) || (v > 80 && v < 292 && u > 264 && u < 477)) continue
    let pine = shore ? 0.055 : u < 827 && v > 1010 ? 0.83 : 0.44
    let k = R() < pine ? 1 : R() < 0.11 ? 2 : 0
    plant(u, v, k, R(9, 19) * (k === 1 ? 1.25 : 1), far)
  }
  // Hustší podrost podél vody
  for (let i = 0; i < 3700; i++) {
    let x = R(-139, 204),
      z = R(-187, 15),
      d = Math.abs(bank(x, z)) - width(x, z)
    if (d < 0.4 || d > 12 || pathAt(x, z) > 25 || (U(x) > 1195 && U(x) < 1390 && bank(x, z) > 0)) continue
    let sz = R(0.13, 0.41)
    dummy.position.set(x, ground(x, z) - sz * 3, z)
    dummy.scale.set(sz * 1.38, sz, sz * 1.38)
    dummy.rotation.y = R(0, 6.28)
    dummy.updateMatrix()
    sets[0].push([dummy.matrix.clone(), new T.Color().setHSL(R(0.18, 0.28), 0.49, R(0.39, 0.68))])
    shade(x, z, sz * 7, 0.67)
  }
  sets.forEach((list, k) => {
    for (let part of prototype(k % 3, k >= 3)) {
      let m = new T.InstancedMesh(part.geometry, part.material, list.length)
      m.name = k === 1 || k === 4 ? 'Smrky' : 'Listnáče'
      list.forEach(([matrix, col], i) => {
        m.setMatrixAt(i, matrix)
        if (part.material.alphaTest) m.setColorAt(i, col)
      })
      m.receiveShadow = true
      m.castShadow = k < 3
      world.add(m)
    }
  })
}
export function herbs() {
  let c = canvas(256)
  for (let i = 0; i < 94; i++) {
    let x = R(30, 226),
      a = x + R(-38, 38),
      y = R(35, 226)
    c.beginPath()
    c.moveTo(x, 256)
    c.quadraticCurveTo(x, y + 21, a, y)
    c.quadraticCurveTo(x + 7, y + 20, x + R(3, 8), 256)
    let g = c.createLinearGradient(0, y, 0, 256)
    g.addColorStop(0, 'hsl(' + R(52, 85) + ' 46% ' + R(44, 68) + '%)')
    g.addColorStop(0.82, '#757e32')
    g.addColorStop(1, '#69703800')
    c.fillStyle = g
    c.fill()
  }
  let t = texture(c.canvas)
  t.wrapS = t.wrapT = T.ClampToEdgeWrapping
  let m = new T.MeshLambertMaterial({ map: t, alphaTest: 0.33, side: T.DoubleSide, name: 'Tráva' })
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal *= faceDirection;',
    )
  }
  let g = new T.PlaneGeometry(1, 1)
  g.translate(0, 0.5, 0)
  for (let j = 0; j < 4; j++) g.attributes.normal.setXYZ(j, 0, 1, 0)
  let grass = new T.InstancedMesh(g, m, 310000),
    k = 0,
    o = new T.Object3D()
  let flowers = new Build('Kopretiny', 846, 1030, 0, 0)
  for (let i = 0; i < 136000; i++) {
    let x = R(-134, 187),
      z = R(-113, 161),
      d = bank(x, z) - width(x, z)
    if (d < 0.1 || pathAt(x, z) > 15) continue
    let y = ground(x, z),
      high = d < 7 || x > 110 || z > 92
    let len = R(0.113, high ? 0.42 : 0.243)
    for (let j = 0; j < 2; j++) {
      o.position.set(x, y - 0.071, z)
      o.rotation.y = R(0, 6.28)
      o.scale.set(len * R(1.38, 2.27), len, 1)
      o.updateMatrix()
      grass.setMatrixAt(k++, o.matrix)
    }
    if (R() < 0.033) {
      for (let j = 0; j < 4; j++) {
        let a = x + R(-0.27, 0.27),
          b = z + R(-0.27, 0.27),
          h = y + R(0.12, 0.28),
          r = R(0.013, 0.034)
        flowers.tri([a - 0.005, y, b], [a + 0.006, y, b], [a, h, b + 0.01], 0x769336)
        flowers.tri(
          [a - r, h, b - r],
          [a + r, h + 0.012, b - r],
          [a, h + 0.023, b + r],
          j === 0 ? 0xffbe24 : 0xfffae6,
        )
      }
    }
  }
  grass.count = k
  grass.name = 'Louka'
  grass.receiveShadow = true
  world.add(grass)
  flowers.finish()
}
