import fs from 'node:fs'
import * as T from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mascot } from './hra/maskot.js'

globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend()
  }
}
const scene = new T.Scene()
const { root } = mascot(scene)
const green = new T.MeshStandardMaterial({ name: 'Limetková', color: 0x96c11f, roughness: 0.48 })
const white = new T.MeshStandardMaterial({
  name: 'Bílá',
  color: 0xffffff,
  roughness: 0.51,
  emissive: 0x999999,
})
root.traverse((m) => {
  if (m.isMesh) m.material = m.material.isMeshBasicMaterial ? white : green
})
function clip(name, length, bounce, hello) {
  const tracks = []
  function track(part, kind, values) {
    const times = [],
      data = []
    const o = root.getObjectByName(part)
    for (let i = 0; i <= 60; i++) {
      const a = i / 60,
        f = a * Math.PI * 2
      times.push(a * length)
      const v = values(f, 4 * a * (1 - a))
      if (kind === 'quaternion') data.push(...new T.Quaternion().setFromEuler(new T.Euler(...v)).toArray())
      else data.push(...v)
    }
    const Key = kind === 'quaternion' ? T.QuaternionKeyframeTrack : T.VectorKeyframeTrack
    tracks.push(new Key(o.name + '.' + kind, times, data))
  }
  track('Tělo', 'position', (f, u) => [0, bounce * u * 0.198, 0])
  track('Tělo', 'scale', (f, u) => [1, 1 + 0.012 * Math.sin(f) + bounce * (u - 0.8) * 0.098, 1])
  track('Tělo', 'quaternion', (f) => [bounce * 0.085 * Math.cos(f), 0, 0])
  track('Hlava', 'quaternion', (f) => [0.048 * Math.sin(f) - hello * 0.13, 0.09 * Math.sin(f), 0])
  track('Oči', 'scale', (f) => [1, 1 - 0.93 * Math.max(0, -Math.cos(f)) ** 90, 1])
  track('Přední paže', 'quaternion', (f, u) => [
    0.06 * Math.sin(f) - bounce * 0.32 * (u - 0.4) - hello * 0.32,
    0,
    0,
  ])
  track('Zadní paže', 'quaternion', (f, u) => [
    0.098 * Math.cos(f) + bounce * 0.28 * (u - 0.4) + hello * 0.33 * Math.sin(f * 3),
    0,
    0,
  ])
  track('Ocas', 'quaternion', (f, u) => [
    0.055 * Math.sin(f) + bounce * 0.16 * (u - 0.5),
    0.18 * Math.sin(f),
    0,
  ])
  return new T.AnimationClip(name, length, tracks)
}
const animations = [clip('Odpočinek', 3, 0, 0), clip('Poskok', 0.36, 1, 0), clip('Pozdrav', 2.4, 0, 1)]
const buf = await new GLTFExporter().parseAsync(scene, { animations, binary: true })
const gltf = await new GLTFLoader().parseAsync(buf, '')
const mixer = new T.AnimationMixer(gltf.scene)
for (const clip of gltf.animations) {
  const action = mixer.clipAction(clip).play()
  for (let j = 0; j < 20; j++) {
    mixer.update(clip.duration / 20)
    gltf.scene.updateMatrixWorld()
    gltf.scene.traverse((o) => {
      if (!o.matrixWorld.elements.every(Number.isFinite)) throw Error('Chyba pohybu ' + o.name)
    })
  }
  action.stop()
  console.log(clip.name, clip.tracks.length, clip.duration)
}
fs.writeFileSync('Maskot-Garnataurus.glb', new Uint8Array(buf))
