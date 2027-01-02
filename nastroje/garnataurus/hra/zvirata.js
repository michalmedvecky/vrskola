import { mascot } from './maskot.js'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { V, canvas, texture, clamp } from '../src/world.js'
const { sin, cos, PI } = Math,
  twin = [-1, 1]
const skin = new T.MeshPhongMaterial({
  vertexColors: true,
  shininess: 16,
  specular: 0x22282a,
  side: T.DoubleSide,
})
export function node(o, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  o.add(g)
  return g
}
function colorize(g, color) {
  const p = g.attributes.position,
    a = []
  for (let i = 0; i < p.count; i++) {
    const c = new T.Color(typeof color === 'function' ? color(p.getX(i), p.getY(i), p.getZ(i)) : color)
    a.push(c.r, c.g, c.b)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(a, 3))
  g.deleteAttribute('uv')
  return g
}
// Jemný reliéf šupin doplňuje zbarvení. Hladké oči i rohovina se lesknou.
const reptile = skin.clone()
reptile.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec3 localPos;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocalPos=position;')
  shader.fragmentShader =
    'varying vec3 localPos;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
 #include <color_fragment>
 vec3 uvw=localPos*132.;
 float pattern=cos(uvw.x+sin(uvw.y*.7))*cos(uvw.y+sin(uvw.z))*.5+cos(uvw.z)*.5;
 float scales=smoothstep(.45,.87,pattern);
 float mask=smoothstep(.08,.31,diffuseColor.g+diffuseColor.b)*(1.-smoothstep(.23,.74,diffuseColor.r));
 diffuseColor.rgb*=1.+mask*(.084*scales-.024*pattern-.045);
 `,
    )
}
const blob = new T.SphereGeometry(1, 24, 16),
  small = new T.SphereGeometry(1, 12, 9)
export function oval(o, x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) {
  let g = (Math.max(w, h, d) > 0.125 ? blob : small).clone().scale(w, h, d)
  g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)))
  ;(o.parts ??= []).push(colorize(g, c).translate(x, y, z))
}
export function line(o, a, b, r, c, q = r) {
  let u = new V(...a),
    v = new V(...b),
    dir = v.clone().sub(u),
    t = u.lerp(v, 0.5)
  let g = new T.CylinderGeometry(q, r, dir.length(), 12)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), dir.normalize()))
  ;(o.parts ??= []).push(colorize(g, c).translate(t.x, t.y, t.z))
}
export function bake(o) {
  if (o.parts?.length) {
    const m = new T.Mesh(mergeGeometries(o.parts), skin)
    o.add(m)
    delete o.parts
  }
  for (let q of o.children) if (q.isGroup) bake(q)
  return o
}
// Příčné řezy těla, krku a čelistí. Hřbet a břicho mají rozdílné zbarvení.
function loft(o, profile, base, belly, dorsal) {
  const g = new T.BufferGeometry(),
    p = [],
    idx = [],
    col = [],
    N = 40,
    M = (profile.length - 1) * 5
  const a = new T.CatmullRomCurve3(profile.map(([z, y, w]) => new V(z, y, w))),
    b = new T.CatmullRomCurve3(profile.map(([z, y, w, h]) => new V(z, y, h)))
  for (let i = 0; i <= M; i++) {
    let t = i / M,
      { x: z, y, z: w } = a.getPoint(t),
      h = b.getPoint(t).z
    for (let j = 0; j < N; j++) {
      let f = (2 * PI * j) / N,
        k = cos(f),
        x = w * sin(f),
        l = y + h * k
      p.push(x, l, z)
      const c = new T.Color(base).lerp(new T.Color(belly), clamp((-k - 0.16) * 2.65, 0, 1))
      let stripe = 0.71 + 0.19 * sin(z * 18 + 1.6 * k) + 0.064 * sin(z * 36 - k)
      if (dorsal) c.lerp(new T.Color(dorsal), clamp((k - stripe) * 8, 0, 1) * 0.86)
      c.multiplyScalar(0.94 + 0.05 * sin(91 * x) * sin(77 * l + z * 46))
      col.push(c.r, c.g, c.b)
      let r = i * N + j,
        s = i * N + ((j + 1) % N)
      if (i) idx.push(r - N, r, s, s, s - N, r - N)
    }
  }
  g.setIndex(idx)
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  ;(o.parts ??= []).push(g)
}
let shadow
export function shade(parent, w, d) {
  if (!shadow) {
    const c = canvas(128),
      r = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    r.addColorStop(0, '#100d0ae0')
    r.addColorStop(0.42, '#110e0c83')
    r.addColorStop(1, '#0c100400')
    c.fillStyle = r
    c.fillRect(0, 0, 128, 128)
    shadow = new T.MeshBasicMaterial({
      map: texture(c.canvas),
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  }
  let m = new T.Mesh(new T.PlaneGeometry(w, d), shadow)
  m.rotation.x = -PI / 2
  m.position.y = 0.045
  parent.add(m)
  return m
}
const ivory = 0xffedbe,
  ink = 0x142232
function face(head, blue, accent) {
  const jaw = node(head, 0, -0.116, 0.061),
    eyes = node(head)
  {
    loft(
      head,
      [
        [-0.293, 0.022, 0.01, 0.01],
        [-0.172, 0.028, 0.203, 0.21],
        [0.058, 0.017, 0.225, 0.21],
        [0.234, 0.002, 0.176, 0.136],
        [0.499, -0.015, 0.145, 0.12],
        [0.582, -0.016, 0.005, 0.006],
      ],
      blue,
      0x395769,
      0x142849,
    )
    loft(
      jaw,
      [
        [-0.181, 0.037, 0.01, 0.01],
        [0.028, -0.013, 0.177, 0.105],
        [0.32, -0.033, 0.142, 0.066],
        [0.492, -0.012, 0.013, 0.008],
      ],
      0x374b69,
      0xb7d6cf,
    )
    oval(head, 0, -0.108, 0.245, 0.164, 0.037, 0.296, 0x39162c)
    for (let s of twin) {
      oval(eyes, s * 0.202, 0.054, 0.084, 0.055, 0.079, 0.089, ink)
      oval(eyes, s * 0.228, 0.057, 0.108, 0.038, 0.057, 0.057, 0xff8a0d)
      oval(eyes, s * 0.257, 0.054, 0.117, 0.012, 0.044, 0.016, 0x230f18)
      oval(eyes, s * 0.259, 0.077, 0.131, 0.011, 0.012, 0.009, 0xffefd7)
      oval(head, s * 0.201, 0.136, 0.042, 0.076, 0.054, 0.213, 0x11345a, 0.34)
      oval(head, s * 0.195, -0.04, -0.024, 0.042, 0.039, 0.193, accent, -0.075)
      oval(head, s * 0.124, 0.01, 0.483, 0.025, 0.02, 0.055, ink, 0.19, s * -0.42)
      for (let j = 0; j < 7; j++) {
        let z = 0.144 + j * 0.054,
          x = s * (0.171 - j * 0.006)
        line(head, [x, -0.077, z], [x * 0.97, -0.163 - (j % 2) * 0.042, z - 0.011], 0.025, ivory, 0.001)
      }
      for (let j = 0; j < 4; j++)
        line(
          head,
          [s * 0.102, 0.148, -0.16 + j * 0.05],
          [s * 0.128, 0.275 + j * 0.022, -0.438 + j * 0.067],
          0.066,
          accent,
          0.002,
        )
    }
  }
  return { eyes, jaw }
}
export function dinosaur(parent, id = -1) {
  if (id === -1) return mascot(parent, shade)
  const root = node(parent),
    body = node(root),
    head = node(body, 0, 1.415, 0.95)
  const base = [0x256ed0, 0x3086be, 0x2965ae, 0x375297, 0x164aba][id],
    dark = 0x112946
  const accent = [0xffdb44, 0x49ffda, 0xff8549, 0xc293fa, 0xff5240][id],
    light = 0x90d6ea
  const { eyes, jaw } = face(head, base, accent)
  {
    loft(
      body,
      [
        [-0.772, 1.001, 0.008, 0.01],
        [-0.492, 0.978, 0.224, 0.239],
        [-0.18, 0.953, 0.327, 0.35],
        [0.27, 0.954, 0.302, 0.327],
        [0.516, 1.068, 0.208, 0.281],
        [0.709, 1.338, 0.175, 0.202],
        [0.928, 1.394, 0.138, 0.143],
      ],
      base,
      light,
      dark,
    )
    for (let s of twin) {
      oval(body, s * 0.28, 1.01, 0.039, 0.052, 0.044, 0.366, accent, -0.075)
      for (let j = 0; j < 3; j++)
        oval(body, s * 0.306, 0.978, -0.223 + j * 0.137, 0.042, 0.155, 0.037, dark, -0.34)
      let a = node(body, s * 0.234, 0.972, 0.292)
      line(a, [0, 0, 0], [0.11 * s, -0.321, -0.074], 0.097, base, 0.063)
      line(a, [0.11 * s, -0.321, -0.074], [0.084 * s, -0.218, 0.268], 0.071, base, 0.044)
      for (let j = -1; j < 2; j++)
        line(a, [s * 0.084, -0.217, 0.26], [s * 0.089 + 0.049 * j, -0.344, 0.369], 0.024, ink, 0.002)
    }
  }
  const tail = node(body, 0, 0.994, -0.53)
  loft(
    tail,
    [
      [-1.832, 0.213, 0.005, 0.008],
      [-1.42, 0.098, 0.064, 0.06],
      [-0.837, 0.052, 0.117, 0.104],
      [-0.29, 0.047, 0.201, 0.166],
      [0, 0, 0.232, 0.194],
    ],
    base,
    light,
    dark,
  )
  for (let j = 0; j < 5; j++)
    oval(tail, 0, 0.221 + j * 0.012, -0.24 - j * 0.178, 0.043, 0.086, 0.081, accent, -0.4)
  const legs = []
  for (let s of twin) {
    const hip = node(root, s * 0.265, 0.981, -0.135),
      knee = node(hip, 0, -0.436, 0.265),
      foot = node(knee, 0, -0.448, -0.265)
    oval(hip, 0, -0.088, 0.106, 0.177, 0.36, 0.196, base, -0.51)
    line(hip, [0, -0.066, 0], [0, knee.position.y, knee.position.z], 0.177, base, 0.112)
    line(knee, [0, 0, 0], [0, foot.position.y, foot.position.z], 0.12, base, 0.067)
    oval(knee, 0, 0, 0, 0.115, 0.115, 0.115, base)
    oval(foot, 0, 0.044, 0.06, 0.096, 0.101, 0.197, dark)
    for (let t = -1; t <= 1; t++) {
      {
        line(foot, [0, 0.008, 0.044], [t * 0.094, -0.033, 0.279], 0.047, base, 0.028)
        line(
          foot,
          [t * 0.094, -0.033, 0.279],
          [t * 0.112, t === -s ? 0.114 : -0.08, 0.354],
          0.039,
          ink,
          0.002,
        )
      }
    }
    legs.push({ hip, knee, foot, k: -s })
  }
  bake(root)
  root.traverse((o) => {
    if (o.isMesh) o.material = reptile
  })
  const sh = shade(root, 1.72, 3.88)
  let phase = 0,
    run = 0
  root.scale.setScalar(id === 4 ? 1.13 : 0.94)
  return {
    root,
    head,
    shadow: sh,
    update(t, dt, speed, look = 0, mood = 0) {
      run = T.MathUtils.damp(run, Math.min(1, speed * 0.46), 13, dt)
      phase += dt * (2.5 + speed * 1.89)
      let breath = sin(t * 2.69 + id)
      body.position.y = breath * 0.017 + run * Math.abs(sin(phase)) * 0.061
      body.rotation.z = 0.016 * breath + run * sin(phase) * 0.045
      head.rotation.y = clamp(look, -0.78, 0.78) + 0.068 * sin(t * 1.35)
      head.rotation.x = 0.115 + 0.047 * breath + run * 0.094 * cos(phase * 2) - mood * 0.35
      head.rotation.z = 0
      eyes.scale.y = 1 - 0.89 * Math.pow(Math.max(0, cos(t * 1.26 + id + 4)), 360)
      jaw.rotation.x = 0.208 + Math.max(0, mood) * 0.52 + 0.049 * breath
      tail.rotation.y = sin(t * 2.5 + id) * 0.165 + run * 0.245 * sin(phase)
      for (const { hip, knee, foot, k } of legs) {
        let a = k * sin(phase) * run,
          lift = Math.max(0, k * cos(phase)) * run
        hip.rotation.x = 0.64 * a - 0.21 * lift
        knee.rotation.x = lift * 0.58
        foot.rotation.x = -knee.rotation.x - hip.rotation.x
        hip.position.y = 0.981 - a * a * 0.115 + 0.094 * lift
      }
    },
  }
}
