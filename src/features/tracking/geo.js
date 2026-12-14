import greatCircle from '@turf/great-circle'

/** Great-circle arc between two points ([lng, lat] pairs). Orientation only, never a real route. */
export function arc(a, b, npoints = 64) {
  try {
    const f = greatCircle([a.lng, a.lat], [b.lng, b.lat], { npoints })
    if (f.geometry.type === 'MultiLineString') return f.geometry.coordinates.flat()
    return f.geometry.coordinates
  } catch {
    return [[a.lng, a.lat], [b.lng, b.lat]]
  }
}

/** Line through stops: arcs for sea and air, straight legs otherwise (real road geometry comes from Directions). */
export function lineThrough(stops, mode) {
  const pts = stops.filter(Boolean)
  if (pts.length < 2) return pts.map((p) => [p.lng, p.lat])
  if (mode === 'sea' || mode === 'air') {
    return pts.slice(1).reduce((acc, p, i) => acc.concat(arc(pts[i], p).slice(i === 0 ? 0 : 1)), [])
  }
  return pts.map((p) => [p.lng, p.lat])
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])

/**
 * Splits a line at a reported position: completed part up to the nearest vertex
 * before the position plus the position itself; remaining part from the position on.
 */
export function splitAtPosition(line, position) {
  if (!position || line.length < 2) return { done: [], rest: line }
  const p = [position.lng, position.lat]
  let best = 0
  let bestD = Infinity
  line.forEach((v, i) => {
    const d = dist(v, p)
    if (d < bestD) { bestD = d; best = i }
  })
  const progress = position.progress ?? 0
  if (progress >= 1) return { done: line, rest: [] }
  const cut = Math.max(0, best)
  return { done: [...line.slice(0, cut + 1), p], rest: [p, ...line.slice(cut + 1)] }
}

export function bounds(coords) {
  const lngs = coords.map((c) => c[0])
  const lats = coords.map((c) => c[1])
  return [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]]
}

/** Position older than two hours is flagged as stale. `now` is passed in. */
export function isStale(at, now = Date.now()) {
  return Boolean(at) && now - new Date(at).getTime() > 2 * 3600_000
}
