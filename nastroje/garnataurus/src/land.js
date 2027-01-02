import * as T from 'three'
import {
  V,
  X,
  Z,
  U,
  W,
  tex,
  canvas,
  texture,
  world,
  ground,
  bank,
  width,
  line,
  R,
  pads,
  waterY,
  rad,
  clamp,
} from './world.js'
import { Water } from 'three/examples/jsm/objects/Water.js'
export let terrain, water
const size = 720,
  N = 2048
let mask, shadows, roads
export function paint() {
  mask = canvas(N)
  mask.fillStyle = '#000'
  mask.fillRect(0, 0, N, N)
  mask.translate(N / 2, N / 2)
  mask.scale(N / size, N / size)
  mask.lineCap = mask.lineJoin = 'round'
  function path(w, points, alpha = 1) {
    mask.strokeStyle = 'rgba(255,0,0,' + alpha + ')'
    mask.lineWidth = w
    mask.beginPath()
    for (let [x, z] of points) mask.lineTo(X(x), Z(z))
    mask.stroke()
  }
  let road = [
    [720, 2400],
    [771, 2030],
    [809, 1812],
    [885, 1680],
    [856, 1560],
    [816, 1430],
    [745, 1263],
    [641, 1115],
    [593, 1065],
    [701, 991],
    [803, 927],
    [956, 864],
    [998, 810],
    [1050, 674],
    [1112, 562],
    [1140, 518],
  ]
  path(5, road, 0.42)
  path(2.62, road, 0.74)
  path(
    3.55,
    [
      [591, 1062],
      [527, 1002],
      [346, 971],
      [171, 930],
    ],
    0.58,
  )
  path(
    3,
    [
      [869, 1680],
      [972, 1785],
      [985, 1920],
      [834, 1970],
    ],
    0.62,
  )
  path(
    3,
    [
      [550, 1045],
      [643, 940],
      [787, 862],
      [874, 884],
      [1069, 1009],
      [1200, 1100],
    ],
    0.53,
  )
  path(
    2.92,
    [
      [870, 958],
      [795, 884],
      [709, 826],
      [530, 659],
    ],
    0.95,
  )
  path(
    2.15,
    [
      [-45, 363],
      [331, 409],
      [439, 254],
      [513, 194],
      [710, 238],
      [939, 302],
      [1135, 384],
    ],
    0.76,
  )
  path(
    2.12,
    [
      [108, 668],
      [273, 550],
      [336, 401],
    ],
    0.62,
  )
  path(
    1.35,
    [
      [110, 917],
      [159, 880],
      [142, 782],
      [258, 706],
      [391, 657],
      [545, 704],
      [687, 833],
    ],
    0.52,
  )
  path(
    1.5,
    [
      [834, 958],
      [924, 1103],
      [992, 1151],
      [1002, 1269],
      [930, 1372],
      [1032, 1424],
      [1031, 1506],
    ],
    0.63,
  )
  path(
    1.22,
    [
      [706, 818],
      [808, 673],
      [853, 558],
      [874, 484],
      [982, 378],
    ],
    0.52,
  )
  path(
    1.13,
    [
      [872, 560],
      [987, 641],
      [1068, 700],
      [1083, 747],
      [1166, 837],
      [1363, 828],
      [1605, 930],
      [1982, 1211],
    ],
    0.47,
  )
  path(
    1.28,
    [
      [1112, 562],
      [1212, 484],
      [1271, 398],
      [1303, 360],
    ],
    0.83,
  )
  for (let p of pads) {
    mask.save()
    mask.translate(p.x, p.z)
    mask.rotate(Math.atan2(p.s, p.c))
    mask.fillStyle = '#ff0000aa'
    mask.fillRect(-p.w - 0.93, -p.d - 0.93, 2 * p.w + 1.86, 2 * p.d + 1.86)
    mask.restore()
  }
  path(
    2.51,
    [
      [614, 748],
      [586, 778],
      [539, 811],
      [475, 858],
      [419, 901],
      [344, 973],
      [291, 992],
    ],
    0.81,
  )
  roads = mask.getImageData(0, 0, N, N).data
  shadows = canvas(N)
  shadows.fillStyle = 'white'
  shadows.fillRect(0, 0, N, N)
  shadows.translate(N / 2, N / 2)
  shadows.scale(N / size, N / size)
  for (let p of pads) {
    shadows.save()
    shadows.translate(p.x, p.z)
    shadows.rotate(Math.atan2(p.s, p.c))
    shadows.fillStyle = '#160b0626'
    for (let t = 0; t < 1.6; t += 0.23) shadows.fillRect(-p.w - t, -p.d - t, (p.w + t) * 2, (p.d + t) * 2)
    shadows.restore()
  }
}
export function pathAt(x, z) {
  return roads[4 * (Math.floor((x / size + 0.5) * N) + N * Math.floor((z / size + 0.5) * N))]
}
export function shade(x, z, r, dark = 0.8) {
  let g = shadows.createRadialGradient(x, z, 0, x, z, r)
  g.addColorStop(0, 'rgba(24,16,6,' + dark + ')')
  g.addColorStop(1, '#3b2b1300')
  shadows.fillStyle = g
  shadows.fillRect(x - r, z - r, r * 2, r * 2)
}
export function land() {
  let g = new T.PlaneGeometry(size, size, 464, 464)
  g.rotateX(-Math.PI / 2)
  let p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      z = p.getZ(i)
    p.setY(i, ground(x, z))
  }
  g.computeVertexNormals()
  let map = texture(mask.canvas),
    ao = texture(shadows.canvas)
  const mat = new T.MeshLambertMaterial({ map })
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      ao: { value: ao },
      lawn: { value: tex.leafy_grass },
      rough: { value: tex.brown_mud_leaves_01 },
      trail: { value: tex.grass_path_2 },
      broad: { value: tex.aerial_grass_rock },
    })
    s.vertexShader =
      'varying float high;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nhigh=position.y;')
    s.fragmentShader =
      'varying float high; uniform sampler2D ao,lawn,rough,trail,broad;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
  vec2 p=(vMapUv-.5)*720.;
  vec3 mixmap=texture2D(broad,p*.0102).rgb;
  vec3 base=texture2D(lawn,p*.288).rgb;
  vec3 grain=texture2D(lawn,p*.089).rgb;
  vec3 earth=texture2D(trail,p*.267).rgb;
  float shadow=texture2D(ao,vMapUv).g;
  float noise=clamp(.24*grain.g+.33*base.g+.17*earth.r+.26*mixmap.g,0.,.6);
  float road=texture2D(map,vMapUv+(grain.rg-.17)*.003).r;
  float shore=1.-smoothstep(1.4,2.4,high+noise*.55);
  vec3 grass=mix(vec3(.055,.155,.026),vec3(.278,.303,.066),smoothstep(.11,.33,mixmap.r*.68+grain.r*.32));
  grass*=clamp(.23+noise*1.73+base.g*2.14+grain.g*.46,.26,1.64);
  vec3 path=earth*vec3(1.47,1.36,1.19)+.05;
  vec3 finalColor=mix(grass,path,smoothstep(.03,.81,road*1.26+noise*.69-.115));
  finalColor=mix(finalColor,texture2D(rough,p*.19).rgb*vec3(.87,1.08,.67),max(shore,1.-smoothstep(.1,.43,shadow)));
  diffuseColor.rgb*=finalColor*(.36+.64*shadow);`,
      )
  }
  terrain = new T.Mesh(g, mat)
  terrain.name = 'Údolí Sázavy · ČÚZK DMR 5G'
  terrain.receiveShadow = true
  world.add(terrain)
}
export function river(sun) {
  let geom = new T.BufferGeometry(),
    pts = [],
    idx = [],
    uv = []
  for (let i = 0; i < line.length; i++) {
    let dir = line[Math.min(i + 1, line.length - 1)]
      .clone()
      .sub(line[Math.max(i - 1, 0)])
      .normalize()
    for (let s of [-1, 1]) {
      let p = line[i]
      pts.push(p.x - dir.z * 23 * s, -p.z - dir.x * 23 * s, 0)
      uv.push((s + 1) / 2, i / 5)
    }
    let j = i * 2
    if (i) idx.push(j - 2, j - 1, j, j, j - 1, j + 1)
  }
  geom.setIndex(idx)
  geom.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geom.computeVertexNormals()
  const n = 256,
    buf = new Uint8Array(n * n * 4),
    h = new Float32Array(n * n)
  for (let k = 0; k < 48; k++) {
    let a = Math.round(R(-23, 23)),
      b = Math.round(R(-44, 44)),
      q = R(0, 6)
    for (let j = 0; j < n * n; j++)
      h[j] += Math.sin(((a * (j % n) + b * Math.floor(j / n)) * 6.283185) / n + q) * 2.7
  }
  for (let j = 0; j < n * n; j++) {
    buf.set([128 + h[j] - h[(j + 1) % (n * n)], 128 + h[j] - h[(j + n) % (n * n)], 251, 255], j * 4)
  }
  let normal = new T.DataTexture(buf, n, n)
  normal.wrapS = normal.wrapT = T.RepeatWrapping
  normal.magFilter = T.LinearFilter
  normal.minFilter = T.LinearMipmapLinearFilter
  normal.generateMipmaps = true
  normal.needsUpdate = true
  water = new Water(geom, {
    textureWidth: 768,
    textureHeight: 512,
    waterNormals: normal,
    distortionScale: 2.4,
    waterColor: 0x263e2b,
    sunDirection: sun.position.clone().normalize(),
    sunColor: 0xffe6bc,
    fog: true,
  })
  water.material.uniforms.size.value = 12
  water.material.fragmentShader = water.material.fragmentShader
    .replace('vec3( 0.1 )', 'vec3( 0.006 )')
    .replace('diffuseLight * 0.3', 'diffuseLight * 0.044')
    .replace('float rf0 = 0.3', 'float rf0 = 0.39')
  water.name = 'Sázava'
  water.rotation.x = -Math.PI / 2
  water.position.y = waterY
  water.receiveShadow = true
  world.add(water)
}
