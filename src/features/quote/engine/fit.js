import { toD, str } from './decimal.js'

/** Allowed orientations as [along length, across width, height]. "This side up" only rotates around the vertical axis. */
export function orientations(piece) {
  const { lengthCm: l, widthCm: w, heightCm: h } = piece
  if (piece.thisSideUp) return [[l, w, h], [w, l, h]]
  return [[l, w, h], [l, h, w], [w, l, h], [w, h, l], [h, l, w], [h, w, l]]
}

/** A piece passes the door (cross-section) and fits inside in at least one allowed orientation. */
export function pieceFits(piece, unit) {
  const L = toD(unit.lengthCm), W = toD(unit.widthCm), H = toD(unit.heightCm)
  const dW = toD(unit.doorWidthCm), dH = toD(unit.doorHeightCm)
  return orientations(piece).some(([a, b, c]) => b.lte(dW) && c.lte(dH) && a.lte(L) && b.lte(W) && c.lte(H))
}

/**
 * Suggests the smallest unit (by volume) where every piece passes the door and fits,
 * total weight ≤ payload and volume ≤ usable share of the unit's volume.
 * This is an estimate: a volume check does not prove that a load plan exists.
 */
export function suggestUnit(totals, units, usableRatio) {
  const ratio = toD(usableRatio, 'usableRatio')
  const sorted = [...units].sort((a, b) => toD(a.volumeM3).cmp(toD(b.volumeM3)))
  const evaluated = sorted.map((unit) => {
    const usable = toD(unit.volumeM3).mul(ratio)
    const checks = {
      door: totals.lines.every((p) => pieceFits(p, unit)),
      weight: totals.grossKg.lte(toD(unit.maxPayloadKg)),
      volume: totals.volumeM3.lte(usable),
    }
    return {
      unitId: unit.id,
      checks,
      ok: checks.door && checks.weight && checks.volume,
      usableM3: str(usable),
    }
  })
  const suggested = evaluated.find((e) => e.ok) ?? null
  return { suggested: suggested ? suggested.unitId : null, evaluated }
}
