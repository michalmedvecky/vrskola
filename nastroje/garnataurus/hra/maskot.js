import * as T from 'three'
const V = T.Vector3

// Souřadnice profilu jsou v pixelech předlohy 447 × 447. Těžiště leží v kulatém bříšku.
const lime = 0x96c11f
const paint = new T.MeshPhongMaterial({
  name: 'Garnataurus • limetka',
  color: lime,
  shininess: 27,
  specular: 0x343920,
  emissive: 0x557500,
  emissiveIntensity: 0.31,
})
const snow = new T.MeshBasicMaterial({ name: 'Bílá', color: 0xffffff })
const point = (x, y, w = 0) => new V(w / 100, (293 - y) / 100, (229 - x) / 100)
const profile = [
  [222, 141],
  [257, 141],
  [257, 244],
  [214, 244],
  [214, 201],
  [156, 201],
  [156, 185],
  [162, 193],
  [167, 183],
  [177, 190],
  [177, 184],
  [186, 188],
  [186, 174],
  [175, 178],
  [175, 171],
  [164, 178],
  [163, 166],
  [156, 170],
  [156, 157],
  [182, 157],
  [190, 129],
  [198, 157],
  [203, 143],
  [208, 157],
  [222, 157],
]
function group(parent, name, at) {
  let g = new T.Group()
  g.name = name
  g.position.copy(at)
  parent.add(g)
  return g
}
function mesh(o, name, shape, where = new V(), mat = paint) {
  const part = new T.Mesh(shape, mat)
  part.name = name
  part.position.copy(where)
  o.add(part)
  return part
}
function arc(o, coords, width = 0.022) {
  const path = new T.CatmullRomCurve3(coords.map((a) => point(...a).sub(o.position)))
  mesh(o, 'Paže', new T.TubeGeometry(path, 28, width, 12, false))
  mesh(o, 'Prst', new T.SphereGeometry(width, 12, 10), path.getPoint(1))
}
function plume(tail) {
  const sections = [
    [244, 268, 16],
    [262, 274, 13.3],
    [282, 281, 11.3],
    [309, 280, 10.4],
    [329, 271, 9],
    [341, 253, 7.3],
    [344, 238, 4.6],
    [344, 225, 2.1],
    [344, 222, 0.05],
  ]
  const curve = new T.CatmullRomCurve3(sections.map(([x, y, r]) => point(x, y, r)))
  let vs = [],
    idx = []
  for (let j = 0; j <= 54; j++) {
    const t = j / 54,
      v = curve.getPoint(t),
      dir = curve.getTangent(t)
    dir.x = 0
    dir.normalize()
    let r = v.x
    v.x = 0
    v.sub(tail.position)
    for (let k = 0; k < 32; k++) {
      let f = (k * Math.PI) / 16,
        u = Math.sin(f) * r,
        a = 32 * j + k,
        b = 32 * j + ((k + 1) % 32)
      vs.push(r * Math.cos(f), v.y + dir.z * u, v.z - dir.y * u)
      if (j) idx.push(a - 32, b, a, b, a - 32, b - 32)
    }
  }
  let m = new T.BufferGeometry()
  m.setAttribute('position', new T.Float32BufferAttribute(vs, 3))
  m.setIndex(idx)
  m.computeVertexNormals()
  mesh(tail, 'Zahnutá špička', m)
}
export function mascot(parent, shade) {
  const root = group(parent, 'Garnataurus', new V()),
    body = group(root, 'Tělo', new V())
  mesh(body, 'Bříško', new T.SphereGeometry(0.393, 56, 36), point(229, 254))
  const head = group(body, 'Hlava', point(232, 233))
  const path = new T.Shape(profile.map(([x, y]) => new T.Vector2((229 - x) / 100, (293 - y) / 100)))
  const block = new T.ExtrudeGeometry(path, {
    depth: 0.334,
    bevelSegments: 4,
    bevelThickness: 0.009,
    bevelSize: 0.0056,
    curveSegments: 2,
  })
  block.translate(0, 0, -0.167)
  block.rotateY(-Math.PI / 2)
  mesh(head, 'Profil podle znaku', block, head.position.clone().negate())
  // Světlé zahloubení mezi čelistmi zachovává zubatý výřez i proti tmavému lesu.
  const mouth = new T.Shape(
    profile.slice(6, 18).map(([x, y]) => new T.Vector2((229 - x) / 100, (293 - y) / 100)),
  )
  const teeth = new T.ExtrudeGeometry(mouth, { depth: 0.325, bevelEnabled: false })
  teeth.translate(0, 0, -0.1625)
  teeth.rotateY(-Math.PI / 2)
  mesh(head, 'Úsměv', teeth, head.position.clone().negate(), snow)
  const eyes = group(head, 'Oči', point(240, 160).sub(head.position))
  for (let side of [-1, 1])
    mesh(eyes, 'Oko', new T.SphereGeometry(0.056, 32, 20).scale(0.246, 1, 1), new V(side * 0.176, 0, 0), snow)
  const left = group(body, 'Přední paže', point(194, 256, -5)),
    right = group(body, 'Zadní paže', point(263, 244, 5))
  arc(left, [
    [194, 256, -5],
    [174, 255, -11],
    [154, 249, -15],
    [138, 239, -17],
    [124, 224, -19],
  ])
  arc(left, [
    [138, 239, -17],
    [142, 233, -16],
    [142, 219, -15],
  ])
  arc(left, [
    [138, 239, -17],
    [128, 244, -17],
    [117, 243, -17],
  ])
  arc(right, [
    [263, 244, 5],
    [279, 233, 10],
    [295, 216, 14],
    [307, 198, 16],
  ])
  arc(right, [
    [295, 215, 14],
    [290, 208, 15],
    [288, 198, 16],
  ])
  arc(right, [
    [295, 215, 14],
    [304, 218, 14],
    [314, 217, 14],
  ])
  const tail = group(body, 'Ocas', point(244, 268))
  plume(tail)
  const shadow = shade?.(root, 1.58, 2.17)
  let jump = 0,
    run = 0
  return {
    root,
    head,
    shadow,
    update(t, dt, speed, look = 0, mood = 0) {
      run = T.MathUtils.damp(run, Math.min(1, speed * 0.62), 12, dt)
      jump += dt * (1.71 + speed * 0.61)
      let a = jump % 1,
        u = 4 * a * (1 - a),
        breath = Math.sin(2.5 * t)
      body.position.y = run * u * 0.198
      body.scale.y = 1 + 0.009 * breath + run * (u - 0.8) * 0.098
      body.rotation.x = run * 0.085 * Math.cos(a * 6.28) + 0.014 * breath
      head.rotation.x = -mood * 0.18 + breath * 0.017
      head.rotation.y = 0.076 * Math.sin(t * 1.6) + 0.072 * Math.sin(look)
      eyes.scale.y = 1 - 0.93 * Math.max(0, Math.cos(t * 1.77 + 2)) ** 260
      left.rotation.x = 0.046 * Math.sin(t * 2.35) - run * 0.32 * (u - 0.4) - mood * 0.34
      right.rotation.x =
        0.098 * Math.cos(t * 2.51) + run * 0.28 * (u - 0.4) + Math.max(0, mood) * 0.21 * Math.sin(t * 7)
      tail.rotation.y = 0.18 * Math.sin(t * 2.05) + 0.25 * run * Math.cos(a * 6.28)
      tail.rotation.x = 0.055 * breath + run * 0.16 * (u - 0.5)
      shadow?.scale.setScalar(1 - 0.17 * run * u)
    },
  }
}

// Malý odznak používá stejnou siluetu jako prostorový model.
export function insignia() {
  return (
    '<svg viewBox="0 0 52 52" style="stroke:none"><circle cx="26" cy="26" r="25" fill="#96c11f"/><g transform="translate(-18 -14) scale(.19)" fill="white"><path d="M' +
    profile.map((p) => p.join(' ')).join('L') +
    'Z"/><circle cx="229" cy="254" r="39"/><path d="M259 257Q331 293 343 222Q365 305 244 287Z"/><path d="M193 256Q150 258 123 223M117 243Q146 251 142 219M262 244Q288 232 307 198M288 198Q288 223 314 217" fill="none" stroke="white" stroke-width="6"/><circle cx="240" cy="160" r="6" fill="#96c11f"/></g></svg>'
  )
}
