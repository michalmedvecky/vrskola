import { V, pads, obstacles, bank, width, dist, clamp } from '../src/world.js'
export const range = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function field(beast) {
  const h = beast ? 0.65 : 0.27,
    n = Math.ceil(366 / h),
    total = n * n
  const blocked = new Uint8Array(total),
    score = new Float32Array(total),
    parent = new Int32Array(total),
    seen = new Int32Array(total)
  const xy = (i) => i * h - 167,
    point = (i) => new V(xy(i % n), 0, xy((i / n) | 0)),
    coord = (x) => clamp(Math.round((x + 167) / h), 1, n - 2),
    index = (p) => coord(p.x) + coord(p.z) * n
  let stamp = 0
  for (let x = 0; x < n; x++) {
    const u = xy(x)
    let a = -167,
      b = 0
    for (let j = 0; j < 12; j++) {
      let z = (a + b) / 2
      if (bank(u, z) < width(u, z) + 1.62) a = z
      else b = z
    }
    for (let z = 0; z < n; z++)
      if (u < -145 || u > 192 || xy(z) > 176 || xy(z) < b || xy(z) < -161) blocked[z * n + x] = 1
  }
  const list = beast
    ? [...pads.filter((p) => p.w !== 11.5 && p.w !== 3.3), ...obstacles.filter((p) => p.level == null)]
    : obstacles.filter((p) => !p.level)
  for (let p of list) {
    let r = p.w + p.d + 2,
      margin = beast ? 0.78 : 0.237
    let x0 = coord(p.x - r),
      x1 = coord(p.x + r)
    for (let j = coord(p.z - r); j <= coord(p.z + r); j++)
      for (let i = x0; i <= x1; i++) {
        if (dist(p, xy(i), xy(j)) < margin) blocked[j * n + i] = 1
      }
  }
  function open(p) {
    return !blocked[index(p)]
  }
  function nearest(p) {
    let k = index(p)
    if (!blocked[k]) return k
    for (let r = 1; r < 75; r++)
      for (let j = -r; j <= r; j++)
        for (let t of [k - r * n + j, k + r * n + j, k + j * n + r, k + j * n - r])
          if (blocked[t] === 0) return t
    return k
  }
  function straight(a, b) {
    const k = Math.ceil((range(a, b) * 2.25) / h)
    for (let i = 0; i <= k; i++)
      if (blocked[coord(a.x + ((b.x - a.x) * i) / k) + coord(a.z + ((b.z - a.z) * i) / k) * n]) return false
    return true
  }
  function route(a, b) {
    if (straight(a, b)) return [b.clone()]
    const first = nearest(a),
      last = nearest(b),
      tx = last % n,
      tz = (last / n) | 0,
      heap = [],
      cost = []
    stamp += 2
    function enter(v, g, from) {
      let i = heap.length,
        dx = Math.abs((v % n) - tx),
        dz = Math.abs(((v / n) | 0) - tz),
        s = g + 1.12 * (Math.max(dx, dz) + 0.414 * Math.min(dx, dz))
      seen[v] = stamp
      score[v] = g
      parent[v] = from
      while (i > 0) {
        let j = (i - 1) >> 1
        if (cost[j] <= s) break
        heap[i] = heap[j]
        cost[i] = cost[j]
        i = j
      }
      heap[i] = v
      cost[i] = s
    }
    enter(first, 0, -1)
    let limit = beast ? 11000 : 260000
    while (heap.length && limit--) {
      let v = heap[0],
        x = heap.pop(),
        f = cost.pop()
      if (heap.length) {
        let i = 0
        while (2 * i + 1 < heap.length) {
          let j = 2 * i + 1
          if (j + 1 < heap.length && cost[j + 1] < cost[j]) j++
          if (cost[j] >= f) break
          heap[i] = heap[j]
          cost[i] = cost[j]
          i = j
        }
        heap[i] = x
        cost[i] = f
      }
      if (v === last) {
        const chain = []
        while (v !== first) {
          chain.push(point(v))
          v = parent[v]
        }
        chain.reverse()
        if (open(b)) chain.push(b.clone())
        const out = []
        let p = point(first)
        if (!open(a)) out.push(p)
        for (let i = 0; i < chain.length; ) {
          let j = i
          while (j + 1 < chain.length && j - i < 56 && straight(p, chain[j + 1])) j++
          out.push((p = chain[j]))
          i = j + 1
        }
        return out
      }
      if (seen[v] === stamp + 1) continue
      seen[v] = stamp + 1
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          let w = v + j * n + i
          if (blocked[w] || seen[w] === stamp + 1 || (i * j && (blocked[v + i] || blocked[v + j * n])))
            continue
          let g = score[v] + (i * j ? 1.414 : 1)
          if (seen[w] !== stamp || g < score[w] - 0.001) enter(w, g, v)
        }
    }
    return []
  }
  return { open, free: (p) => (open(p) ? p.clone() : point(nearest(p))), route, straight }
}
