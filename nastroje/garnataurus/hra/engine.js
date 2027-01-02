import { venues, suites, rise } from '../src/venues.js'
import { rooms, roomMaterials } from '../src/rooms.js'
import * as T from 'three'
import {
  scene,
  world,
  load,
  materials,
  X,
  Z,
  U,
  W,
  V,
  clamp,
  ground,
  floorHeight,
  floors,
  bank,
  width,
  obstacles,
  dist,
  waterY,
  tex,
} from '../src/world.js'
import { buildings } from '../src/houses.js'
import { equipment } from '../src/camp.js'
import { land, river, paint, water, terrain } from '../src/land.js'
import { trees, herbs } from '../src/trees.js'

export const view = document.getElementById('view'),
  camera = new T.PerspectiveCamera(71, 1, 0.05, 1100),
  pos = camera.position
export let renderer,
  sun,
  sky,
  indoors = false,
  level = 0
export const floor = (x, z) => floorHeight(x, z, level)
const onLevel = (p) => p.level == null || p.level === level
function buildingPoint(x, z) {
  const g = venues[0].group
  return new V(x, 0, z).sub(g.position).applyAxisAngle(new V(0, 1, 0), -g.rotation.y)
}
function inside(x, z) {
  return x > X(-70) && x < X(2080) && z > Z(-70) && z < Z(2160) && bank(x, z) > width(x, z) + 0.72
}
export function clear(x, z) {
  return inside(x, z) && !obstacles.some((p) => onLevel(p) && dist(p, x, z) < 0.237)
}
// Při nárazu do natočené stěny zachováme pohyb podél ní.
export function stepOnFoot(dx, dz) {
  let x = pos.x + dx,
    z = pos.z + dz
  for (let i = 0; i < 3; i++) {
    const p = obstacles.find((q) => onLevel(q) && dist(q, x, z) < 0.237)
    if (!p) break
    const u = (x - p.x) * p.c + (z - p.z) * p.s,
      v = (z - p.z) * p.c - (x - p.x) * p.s
    const a = p.w + 0.2371 - Math.abs(u),
      b = p.d + 0.2371 - Math.abs(v)
    const du = a < b ? Math.sign(u) * a : 0,
      dv = a < b ? 0 : Math.sign(v) * b
    x += du * p.c - dv * p.s
    z += du * p.s + dv * p.c
  }
  if (clear(x, z)) {
    pos.x = x
    pos.z = z
    const p = buildingPoint(x, z)
    if (Math.abs(p.x) < 1.9 && Math.abs(p.z + 3.43) < 0.99) level = +(p.x > 0)
  }
}
function findSpot() {
  if (clear(pos.x, pos.z)) return
  for (let r = 0.65; r < 74; r += 0.62)
    for (let a = 0; a < 6.28; a += 0.61 / r) {
      let x = pos.x + Math.cos(a) * r,
        z = pos.z + Math.sin(a) * r
      if (clear(x, z)) {
        pos.x = x
        pos.z = z
        return
      }
    }
  pos.set(X(1184), 0, Z(1201))
}
const sunspots = [new T.PointLight(0xffdfae, 0, 8, 1.6), new T.PointLight(0xfff0ce, 0, 8, 1.6)]
function venueLights() {
  const axis = new V(0, 1, 0)
  for (let r of [venues[level], venues[2]]) {
    const g = r.group,
      p = pos.clone().sub(g.position).applyAxisAngle(axis, -g.rotation.y)
    if (
      r.hall
        ? Math.abs(p.x) > 11.56 || Math.abs(p.z) > 4.95 || p.y > 6.8
        : Math.abs(p.x) > 15.92 || Math.abs(p.z) > 5.92 || p.y > 3.74
    )
      continue
    let lights
    if (r.hall)
      lights = [
        [-5, 4.52, 0, 29],
        [5, 4.52, 0, 29],
      ]
    else if (Math.abs(p.x) < 3.3 || Math.abs(p.z) < 1.08) {
      lights = [
        [clamp(p.x - 2.8, -14, 12), 2.05, 0, 2.1],
        [clamp(p.x + 2.8, -12, 14), 2.05, clamp(p.z * 1.14, -3.51, 4.8), 2.3],
      ]
      if (p.z < -1.05)
        lights = [
          [1.49, 4.987 - level * rise, -3.43, 2.1],
          [-2.63, 2.23 - level * rise, -3.43, 1.29],
        ]
    } else {
      const suite = suites.find((q) => q.level === level && q.s * p.z > 0 && Math.abs(q.x - p.x) < 3.13)
      if (!suite) continue
      const { x, s } = suite
      lights = [
        [x - s * 0.42, 2.252, 3.102 * s, 3.2],
        [x + 1.93 * s, 2.24, 2.15 * s, 1.8],
      ]
    }
    lights.forEach(([x, y, z, k], i) => {
      const l = sunspots[i]
      l.position.set(x, y, z).applyQuaternion(g.quaternion).add(g.position)
      l.intensity = k
    })
    return true
  }
  return false
}
export function roomLighting() {
  if (venueLights()) return true
  let inside = false
  for (let r of rooms) {
    const delta = pos.clone().sub(r.group.position)
    let d = Math.hypot(delta.x, delta.z)
    if (d > 18 || delta.y > 7 || delta.y < 0) continue
    let p = delta.applyAxisAngle(new V(0, 1, 0), -r.group.rotation.y)
    let sx = Math.sign(p.x)
    const bedroom = Math.abs(p.x) > 3.28
    if (
      r.dining
        ? Math.abs(p.x) > 8.1 || p.z < -1.6 || p.z > 10.9
        : Math.abs(p.x) > 8.25 || Math.abs(p.z) > 3.08
    )
      continue
    const bulbs = r.dining
      ? [
          [3, 3, 3.75, 13],
          [-4.3, 3.2, 3.35, 13],
        ]
      : bedroom
        ? [
            [sx * 5.7, 2.82, -0.26, 4.5],
            [sx * 5.76, 1.97, 2.51, 2.4],
          ]
        : [
            [0, 2.57, -1.42, 3.85],
            [sx * 5.76, 2.89, 0, 5],
          ]
    bulbs.forEach(([x, y, z, k], i) => {
      let light = sunspots[i]
      light.position.set(x, y, z).applyQuaternion(r.group.quaternion).add(r.group.position)
      light.intensity = k
    })
    inside = true
    break
  }
  if (!inside) for (let l of sunspots) l.intensity = 0
  return inside
}

export function teleport(p, l = 0) {
  level = l
  pos.copy(p)
  findSpot()
  pos.y = floor(pos.x, pos.z) + 1.62
}
export function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(1.6, devicePixelRatio, Math.sqrt(1760000 / (innerWidth * innerHeight))))
  renderer.setSize(innerWidth, innerHeight)
}
export async function setup() {
  renderer = new T.WebGLRenderer({
    canvas: view,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  resize()
  await load()
  materials()
  roomMaterials()
  scene.add(...sunspots)
  scene.fog = new T.FogExp2(0xc3d7df, 0.00284)
  sun = new T.DirectionalLight(0xfff0d7, 2.86)
  sun.position.set(103, 173, 167)
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  Object.assign(sun.shadow.camera, { left: -196, right: 196, bottom: -199, top: 199, near: 1, far: 545 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.048
  sun.shadow.bias = -0.000077
  scene.add(sun, (sky = new T.HemisphereLight(0xd3e4ff, 0xdac6ae, 1.45)))
  buildings()
  equipment()
  paint()
  trees()
  land()
  herbs()
  river(sun)
  // Okolní zalesněné svahy, které uzavírají výhled mimo vlastní model.
  let ext = new T.PlaneGeometry(2900, 2900, 290, 290)
  ext.rotateX(-Math.PI / 2)
  let at = ext.attributes.position
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i),
      z = at.getZ(i),
      r = Math.max(Math.abs(x), Math.abs(z)),
      a = Math.min(1, 357 / Math.max(1, r))
    let t = clamp((r - 358) / 207, 0, 1)
    at.setY(
      i,
      r < 348
        ? -30
        : (1 - t) * (ground(x * a, z * a) - 3) +
            t *
              (95 +
                31 * Math.cos(0.008 * x - 0.013 * z) +
                17 * Math.sin(z * 0.023 + x * 0.02) +
                6 * Math.cos(x * 0.113 - z * 0.137)),
    )
  }
  ext.computeVertexNormals()
  let map = tex.brown_mud_leaves_01.clone()
  map.repeat.set(28, 28)
  let backdrop = new T.Mesh(ext, new T.MeshLambertMaterial({ map, color: 0x729373 }))
  scene.add(backdrop)

  scene.fog.density = 0.0043
  onresize = resize
  batchTrees()
}
// Rozdělení instancí do sektorů umožní kameře vyřadit vegetaci mimo záběr.
function batchTrees() {
  let matrix = new T.Matrix4(),
    col = new T.Color()
  for (let m of [...world.children]) {
    if (!m.isInstancedMesh || (m.count > 4800 && m.name !== 'Louka')) continue
    let cells = new Map(),
      size = m.name === 'Louka' ? 34 : 72
    for (let i = 0; i < m.count; i++) {
      m.getMatrixAt(i, matrix)
      let k = Math.floor(matrix.elements[12] / size) * 100 + Math.floor(matrix.elements[14] / size)
      if (!cells.has(k)) cells.set(k, [])
      cells.get(k).push(i)
    }
    for (let indexes of cells.values()) {
      let part = new T.InstancedMesh(m.geometry, m.material, indexes.length)
      part.name = m.name
      part.castShadow = m.castShadow
      part.receiveShadow = m.receiveShadow
      indexes.forEach((v, j) => {
        m.getMatrixAt(v, matrix)
        part.setMatrixAt(j, matrix)
        if (m.instanceColor) {
          m.getColorAt(v, col)
          part.setColorAt(j, col)
        }
      })
      part.computeBoundingSphere()
      world.add(part)
    }
    world.remove(m)
  }
}
export function render(t, night, flash, overview = false) {
  indoors = roomLighting()
  sky.intensity = 1.6 - 0.81 * night
  sky.color.set(0xd3e4ff).lerp(new T.Color(0x7799ff), night)
  sun.intensity = 2.86 - 2.44 * night
  sun.color
    .set(0xffefd7)
    .lerp(new T.Color(0xffad6c), Math.sin(night * 3))
    .lerp(new T.Color(0xadd7ff), night ** 3)
  scene.backgroundIntensity = 1.33 - 1.25 * night
  scene.fog.color.set(0xe4f0e2).lerp(new T.Color(0x172b52), night)
  scene.fog.density = 0.0038 + night * 0.004
  water.material.uniforms.time.value = t
  water.visible = bank(pos.x, pos.z) < 115 || overview
  for (let o of world.children)
    if (o.name === 'Louka') o.visible = o.boundingSphere.center.distanceToSquared(pos) < 4700
  renderer.render(scene, camera)
}
