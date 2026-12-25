/**
 * Geometry for the Merimonga notch: a wide central tab (62 % of the edge),
 * 28 px deep, with 44 px angled shoulders and softened corners. Shoulder size
 * and depth stay constant in pixels at any width: the path is rebuilt from the
 * measured size, never stretched.
 */
export const NOTCH = Object.freeze({ ratio: 0.62, depth: 28, shoulder: 44, soft: 5, panelRadius: 10 })

/** Polygon → path with each corner softened by a quadratic curve of radius r (clamped to half the edges). */
export function roundedPolygon(points, radii) {
  const n = points.length
  let d = ''
  for (let i = 0; i < n; i += 1) {
    const p = points[i]
    const prev = points[(i - 1 + n) % n]
    const next = points[(i + 1) % n]
    const r = Array.isArray(radii) ? radii[i] : radii
    const lenIn = Math.hypot(p[0] - prev[0], p[1] - prev[1]) || 1
    const lenOut = Math.hypot(next[0] - p[0], next[1] - p[1]) || 1
    const rr = Math.min(r, lenIn / 2, lenOut / 2)
    const a = [p[0] + ((prev[0] - p[0]) / lenIn) * rr, p[1] + ((prev[1] - p[1]) / lenIn) * rr]
    const b = [p[0] + ((next[0] - p[0]) / lenOut) * rr, p[1] + ((next[1] - p[1]) / lenOut) * rr]
    d += `${i === 0 ? 'M' : 'L'}${a[0].toFixed(2)},${a[1].toFixed(2)} Q${p[0].toFixed(2)},${p[1].toFixed(2)} ${b[0].toFixed(2)},${b[1].toFixed(2)} `
  }
  return `${d}Z`
}

/** Tab rising from the bottom of a strip `depth` tall (direction "up") or hanging from its top ("down"). */
export function edgePath(width, { ratio = NOTCH.ratio, depth = NOTCH.depth, shoulder = NOTCH.shoulder, soft = NOTCH.soft, direction = 'up' } = {}) {
  const tab = width * ratio
  const x1 = (width - tab) / 2
  const x2 = x1 + tab
  const s = Math.min(shoulder, tab / 4)
  const base = direction === 'up' ? depth : 0
  const top = direction === 'up' ? 0 : depth
  const pts = [[x1, base], [x1 + s, top], [x2 - s, top], [x2, base]]
  const body = roundedPolygon(pts, soft).replace(/Z$/, '')
  // close along the base line so the strip merges into the section
  return `M0,${base} L${body.slice(1)} L${width},${base} L${width},${base} Z`
}

/** Full panel outline with the tab protruding from its left edge. */
export function panelPath(width, height, { ratio = NOTCH.ratio, depth = NOTCH.depth, shoulder = NOTCH.shoulder, soft = NOTCH.soft, radius = NOTCH.panelRadius } = {}) {
  const tab = height * ratio
  const y1 = (height - tab) / 2
  const y2 = y1 + tab
  const s = Math.min(shoulder, tab / 4)
  const D = depth
  const pts = [[D, 0], [width, 0], [width, height], [D, height], [D, y2], [0, y2 - s], [0, y1 + s], [D, y1]]
  const radii = [radius, radius, radius, radius, soft, soft, soft, soft]
  return roundedPolygon(pts, radii)
}
