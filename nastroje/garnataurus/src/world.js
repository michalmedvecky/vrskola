import * as T from 'three'
export const world = new T.Group(),
  scene = new T.Scene(),
  obstacles = [],
  pads = [],
  floors = [],
  M = {},
  tex = {}
world.name = 'Garnataurus'
scene.add(world)
export const V = T.Vector3,
  rad = Math.PI / 180,
  clamp = T.MathUtils.clamp
let seed = 191618
export function R(a = 0, b = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return a + ((b - a) * seed) / 4294967296
}
export const X = (u) => (u - 846) * 0.16,
  Z = (v) => (v - 1030) * 0.16,
  U = (x) => x / 0.16 + 846,
  W = (z) => z / 0.16 + 1030
export function canvas(w, h = w) {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}
export function texture(img, repeat = 1) {
  let t = new T.Texture(img)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.repeat.set(repeat, repeat)
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}
export async function load() {
  await Promise.all(
    Object.keys(DATA)
      .filter((k) => k != 'relief')
      .map(async (k) => {
        let i = new Image()
        i.src = 'data:image/jpeg;base64,' + DATA[k]
        await i.decode()
        tex[k] = texture(i)
        tex[k].userData.mimeType = 'image/jpeg'
      }),
  )
  tex.day.mapping = T.EquirectangularReflectionMapping
  scene.background = tex.day
  scene.backgroundRotation.y = 1.8
  scene.backgroundIntensity = 1.38
}
const dem = new Int16Array(Uint8Array.from(atob(DATA.relief), (c) => c.charCodeAt(0)).buffer)
function raw(x, z) {
  let i = clamp(x / 1.408 + 255.5, 0, 510.99),
    j = clamp(z / 2.172 + 166.5, 0, 332.99),
    p = Math.floor(i) + Math.floor(j) * 512
  i %= 1
  j %= 1
  return (
    ((dem[p] * (1 - i) + dem[p + 1] * i) * (1 - j) + (dem[p + 512] * (1 - i) + dem[p + 513] * i) * j) * 0.01
  )
}
const river = [
  [-1900, 110],
  [-1200, 82],
  [-640, -60],
  [-220, -180],
  [225, -213],
  [612, -146],
  [852, -64],
  [1000, 7],
  [1100, 92],
  [1215, 205],
  [1390, 357],
  [1482, 433],
  [1570, 556],
  [1634, 640],
  [1775, 703],
  [1940, 746],
  [2130, 832],
  [2260, 980],
  [2320, 1240],
  [2310, 1730],
  [2230, 2050],
  [1890, 2900],
  [1500, 3600],
]
export const line = new T.CatmullRomCurve3(river.map(([u, v]) => new V(X(u), 0, Z(v)))).getSpacedPoints(235)
export const waterY = 1.32
export function bank(x, z) {
  let best = Infinity,
    idx = 0
  for (let i = 0; i < line.length; i++) {
    let p = line[i],
      d = (x - p.x) ** 2 + (z - p.z) ** 2
    if (d < best) {
      best = d
      idx = i
    }
  }
  let a = line[Math.max(0, idx - 1)],
    b = line[Math.min(idx + 1, line.length - 1)]
  let d = ((b.x - a.x) * (z - a.z) - (b.z - a.z) * (x - a.x)) / Math.hypot(b.x - a.x, b.z - a.z)
  return d
}
export function width(x, z) {
  return (
    9.5 +
    1.25 * Math.sin(x * 0.078 + z * 0.023) +
    1.2 * Math.cos(z * 0.135) +
    0.55 * Math.sin(x * 0.41 - z * 0.31) +
    0.23 * Math.cos(z * 1.6) +
    3 * clamp((x - 118) / 45, 0, 1)
  )
}
export const smooth = (t) => {
  t = clamp(t, 0, 1)
  return t * t * (3 - 2 * t)
}
export function footprint(u, v, a, w, d) {
  let x = X(u),
    z = Z(v),
    c = Math.cos(a * rad),
    s = Math.sin(a * rad),
    h = raw(x, z)
  let p = { x, z, c, s, w: w / 2, d: d / 2, h, porch: u === 639 && v === 721 }
  pads.push(p)
  return p
}
export function dist(p, x, z) {
  let dx = x - p.x,
    dz = z - p.z
  return Math.max(Math.abs(dx * p.c + dz * p.s) - p.w, Math.abs(dz * p.c - dx * p.s) - p.d)
}
export function ground(x, z) {
  let h = raw(x, z),
    d = Math.abs(bank(x, z)) - width(x, z)
  if (d < 5)
    h = T.MathUtils.lerp(waterY + clamp(0.29 * d, -1.7, 1.3), Math.max(h, waterY + 0.95), smooth((d - 1) / 4))
  else h = Math.max(waterY + 0.91, h)
  for (let p of pads) {
    if (p.porch) {
      const u = (x - p.x) * p.c + (z - p.z) * p.s,
        v = (z - p.z) * p.c - (x - p.x) * p.s
      if (v > 5.95 && v < 21 && Math.abs(u) < 8) {
        let weight = (1 - smooth((Math.abs(u) - 2.5) / 5.5)) * (1 - smooth((v - 9) / 12))
        h = T.MathUtils.lerp(h, p.h + 0.185 + Math.max(0, v - 9) * 0.103, weight)
      }
    }
    if (Math.abs(x - p.x) > p.w + p.d + 6 || Math.abs(z - p.z) > p.w + p.d + 6) continue
    let t = dist(p, x, z)
    if (t < 5) h = T.MathUtils.lerp(p.h + clamp((h - p.h) * 0.36, -0.4, 0.32), h, smooth(t / 5))
  }
  return h
}
export function floorHeight(x, z, level = 0) {
  let h = Math.max(waterY, ground(x, z))
  for (let p of floors)
    if ((p.level == null || p.level === level) && dist(p, x, z) < 0.06) {
      let depth = clamp((z - p.z) * p.c - (x - p.x) * p.s + p.d, 0, 2 * p.d)
      h = Math.max(h, p.y - depth * p.slope)
    }
  return h
}
export function materials() {
  function mat(k, map = null, opts = {}) {
    M[k] = new T.MeshLambertMaterial({ name: k, map, vertexColors: true, side: T.DoubleSide, ...opts })
  }
  mat('paint')
  mat('glass', null, { envMap: tex.day, combine: T.MixOperation, reflectivity: 0.17 })
  mat('timber', tex.rough_wood)
  mat('gravel', tex.grass_path_2)
  let c = canvas(1024)
  c.translate(0, 1024)
  c.rotate(-Math.PI / 2)
  c.drawImage(tex.rough_wood.image, 0, 0)
  c.resetTransform()
  for (let j = 0; j < 20; j++) {
    let y = j * 51.2
    c.fillStyle = 'rgba(20,9,4,' + R(0.04, 0.23) + ')'
    c.fillRect(0, y, 1024, 52)
    c.fillStyle = '#160b07aa'
    c.fillRect(0, y, 1024, 5)
    c.fillStyle = '#ffecc044'
    c.fillRect(0, y + 6, 1024, 2)
  }
  mat('boards', texture(c.canvas))
  c = canvas(1024)
  c.fillStyle = '#655f58'
  c.fillRect(0, 0, 1024, 1024)
  for (let j = 0; j < 16; j++)
    for (let i = -1; i <= 8; i++) {
      let x = i * 128 + (j % 2) * 64,
        y = j * 64
      c.fillStyle = 'hsl(' + R(24, 46) + ' 9% ' + R(47, 73) + '%)'
      c.fillRect(x + 2, y + 2, 124, 60)
      c.fillStyle = '#fff7'
      c.fillRect(x + 3, y + 3, 122, 3)
    }
  c.globalAlpha = 0.38
  c.drawImage(tex.grass_path_2.image, 0, 0)
  mat('stone', texture(c.canvas))
  c = canvas(1024)
  for (let j = 0; j < 32; j++)
    for (let i = 0; i < 32; i++) {
      let x = i * 32,
        y = j * 32,
        g = c.createLinearGradient(x, y, x + 32, y)
      let k = R(65, 84)
      ;[0.78, 0.98, 1, 0.96, 0.78, 0.62, 0.97].forEach((a, i) =>
        g.addColorStop(i / 6, 'hsl(22 11% ' + k * a + '%)'),
      )
      c.fillStyle = g
      c.fillRect(x, y, 32, 32)
      c.fillStyle = '#2a1a1b99'
      c.fillRect(x, y, 32, 3)
      c.fillStyle = '#ffecdb77'
      c.fillRect(x, y + 30, 32, 2)
    }
  c.globalAlpha = 0.14
  c.drawImage(tex.grass_path_2.image, 0, 0)
  mat('tiles', texture(c.canvas))
}
const cube = new T.BoxGeometry(),
  cyl = new T.CylinderGeometry(1, 1, 1, 8),
  ball = new T.DodecahedronGeometry(1)
const scales = {
  ceramic: 1.55,
  oakFloor: 3.26,
  awning: 3.5,
  pine: 3,
  parquet: 2.6,
  cloth: 0.5,
  tiles: 6,
  boards: 3.3,
  stone: 3.4,
  timber: 2,
  gravel: 3,
}
export class Build {
  constructor(name, u, v, a = 0, y = ground(X(u), Z(v))) {
    this.name = name
    this.x = X(u)
    this.z = Z(v)
    this.y = y
    this.a = a * rad
    this.batches = {}
  }
  point(x, y, z) {
    return new V(x, y, z).applyAxisAngle(new V(0, 1, 0), -this.a).add(new V(this.x, this.y, this.z))
  }
  deck(x, y, z, w, d, slope = 0) {
    let p = this.point(x, y, z)
    floors.push({
      x: p.x,
      y: p.y,
      z: p.z,
      w: w / 2,
      d: d / 2,
      slope,
      c: Math.cos(this.a),
      s: Math.sin(this.a),
    })
  }
  sign(text, x, y, z, w, h, angle = 0, base = '#604328', ink = '#fff3d2') {
    let c = canvas(256, Math.round((256 * h) / w))
    c.fillStyle = base
    c.fillRect(0, 0, 256, c.canvas.height)
    c.font = 'bold ' + Math.floor(c.canvas.height * 0.72) + 'px sans-serif'
    c.fillStyle = ink
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, 128, c.canvas.height * 0.51, 234)
    let k = 'Štítek ' + text
    M[k] ??= new T.MeshLambertMaterial({ name: k, map: texture(c.canvas) })
    let g = new T.PlaneGeometry(w, h),
      b = this.batch(k),
      n = b.position.length / 3
    this.append(g, x, y, z, 1, 1, 1, 0xffffff, k, new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), angle))
    for (let i = 0; i < 4; i++) {
      b.uv[2 * (n + i)] = g.attributes.uv.getX(i)
      b.uv[2 * (n + i) + 1] = g.attributes.uv.getY(i)
    }
  }
  block(x, z, w, d, a = 0) {
    let p = this.point(x, 0, z),
      r = this.a + a * rad
    obstacles.push({ x: p.x, z: p.z, c: Math.cos(r), s: Math.sin(r), w: w / 2, d: d / 2, name: this.name })
  }
  batch(k) {
    return (this.batches[k] ??= { position: [], normal: [], uv: [], color: [], index: [] })
  }
  append(g, x, y, z, w, h, d, color, k = 'paint', rot = new T.Quaternion()) {
    let b = this.batch(k),
      n = b.position.length / 3,
      vec = new V(),
      col = new T.Color(color),
      at = g.attributes
    for (let i = 0; i < at.position.count; i++) {
      vec.fromBufferAttribute(at.position, i)
      vec.set(vec.x * w, vec.y * h, vec.z * d).applyQuaternion(rot)
      b.position.push(x + vec.x, y + vec.y, z + vec.z)
      vec.fromBufferAttribute(at.normal, i)
      let sx = Math.abs(vec.x) > 0.6 ? d : w,
        sy = Math.abs(vec.y) > 0.6 ? d : h
      vec.applyQuaternion(rot)
      b.normal.push(vec.x, vec.y, vec.z)
      let r = scales[k] || 1
      b.uv.push((at.uv.getX(i) * sx) / r, (at.uv.getY(i) * sy) / r)
      b.color.push(col.r, col.g, col.b)
    }
    if (g.index) for (let i of g.index.array) b.index.push(i + n)
    else for (let i = 0; i < at.position.count; i++) b.index.push(n + i)
  }
  box(x, y, z, w, h, d, color, k, rx = 0, ry = 0, rz = 0) {
    this.append(
      cube,
      x,
      y,
      z,
      w,
      h,
      d,
      color,
      k,
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')),
    )
  }
  rock(x, y, z, w, h, d, col) {
    this.append(
      ball,
      x,
      y,
      z,
      w,
      h,
      d,
      col,
      'paint',
      new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), R(0, 6)),
    )
  }
  rod(a, b, r, color, k = 'paint', end = 1) {
    let p = new V(...a),
      q = new V(...b),
      dir = q.clone().sub(p),
      v = p.lerp(q, 0.5)
    this.append(
      end === 1 ? cyl : new T.CylinderGeometry(end, 1, 1, 7),
      v.x,
      v.y,
      v.z,
      r,
      dir.length(),
      r,
      color,
      k,
      new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), dir.normalize()),
    )
  }
  tri(a, b, c, col, k = 'paint') {
    let o = this.batch(k),
      i = o.position.length / 3,
      n = new T.Triangle(new V(...a), new V(...b), new V(...c)).getNormal(new V()),
      t = new T.Color(col)
    for (let v of [a, b, c]) {
      o.position.push(...v)
      o.normal.push(...n)
      o.color.push(t.r, t.g, t.b)
      o.uv.push((v[0] + v[2]) / 3.3, v[1] / 3.3)
    }
    o.index.push(i, i + 1, i + 2)
  }
  finish(parent = world) {
    let obj = new T.Group()
    obj.name = this.name
    obj.position.set(this.x, this.y, this.z)
    obj.rotation.y = -this.a
    for (let [k, b] of Object.entries(this.batches)) {
      let g = new T.BufferGeometry()
      g.setIndex(b.index)
      for (let a of ['position', 'normal', 'uv', 'color'])
        g.setAttribute(a, new T.Float32BufferAttribute(b[a], a === 'uv' ? 2 : 3))
      let mesh = new T.Mesh(g, M[k])
      mesh.castShadow = !['pane', 'shade', 'light', 'voile'].includes(k)
      mesh.receiveShadow = true
      mesh.name = k
      obj.add(mesh)
    }
    parent.add(obj)
    return obj
  }
}
