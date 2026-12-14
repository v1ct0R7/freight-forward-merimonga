import { D, toD, str, EngineInputError } from './decimal.js'
import { LENGTH_FACTORS_TO_CM, WEIGHT_FACTORS_TO_KG } from '../../../lib/units.js'

const CM3_PER_M3 = new D('1000000')
const CM_PER_M = new D('100')

function factor(table, unit, field) {
  const f = table[unit ?? Object.keys(table)[0]]
  if (!f) throw new EngineInputError(`unknown unit ${unit}`, field)
  return new D(f)
}

/**
 * Converts one package line to canonical cm / kg, keeping what the user typed.
 * line: { quantity, length, width, height, dimUnit, weight, weightUnit, weightMode, stackable, thisSideUp }
 */
export function normalizeLine(line, index = 0) {
  const q = toD(line.quantity, `lines.${index}.quantity`)
  if (!q.isInteger() || q.lt(1)) throw new EngineInputError('quantity must be a whole number ≥ 1', `lines.${index}.quantity`)
  const lf = factor(LENGTH_FACTORS_TO_CM, line.dimUnit, `lines.${index}.dimUnit`)
  const wf = factor(WEIGHT_FACTORS_TO_KG, line.weightUnit, `lines.${index}.weightUnit`)
  const dims = ['length', 'width', 'height'].map((k) => {
    const v = toD(line[k], `lines.${index}.${k}`)
    if (v.lte(0)) throw new EngineInputError(`${k} must be > 0`, `lines.${index}.${k}`)
    return v.mul(lf)
  })
  const w = toD(line.weight, `lines.${index}.weight`)
  if (w.lte(0)) throw new EngineInputError('weight must be > 0', `lines.${index}.weight`)
  const wKg = w.mul(wf)
  const perLine = line.weightMode === 'line'
  return {
    index,
    quantity: q,
    lengthCm: dims[0],
    widthCm: dims[1],
    heightCm: dims[2],
    perPieceKg: perLine ? wKg.div(q) : wKg,
    lineKg: perLine ? wKg : wKg.mul(q),
    stackable: Boolean(line.stackable),
    thisSideUp: Boolean(line.thisSideUp),
    typed: { ...line },
  }
}

/**
 * volume_m3 = Σ (q × L × W × H) / 1 000 000
 * gross_kg  = Σ (q × weight_per_piece)
 * Also returns the non-stackable floor area used for loading meters.
 */
export function measureLines(lines) {
  const normalized = lines.map((l, i) => normalizeLine(l, i))
  let volumeCm3 = new D(0)
  let grossKg = new D(0)
  let pieces = new D(0)
  let floorM2 = new D(0)
  const steps = []
  const perLine = normalized.map((n) => {
    const vol = n.quantity.mul(n.lengthCm).mul(n.widthCm).mul(n.heightCm)
    volumeCm3 = volumeCm3.plus(vol)
    grossKg = grossKg.plus(n.lineKg)
    pieces = pieces.plus(n.quantity)
    const floor = n.stackable ? new D(0) : n.quantity.mul(n.lengthCm.div(CM_PER_M)).mul(n.widthCm.div(CM_PER_M))
    floorM2 = floorM2.plus(floor)
    steps.push({
      id: 'line_volume',
      values: { line: String(n.index + 1), q: str(n.quantity), l: str(n.lengthCm), w: str(n.widthCm), h: str(n.heightCm) },
      result: str(vol),
      unit: 'cm3',
    })
    steps.push({
      id: 'line_weight',
      values: { line: String(n.index + 1), q: str(n.quantity), perPiece: str(n.perPieceKg) },
      result: str(n.lineKg),
      unit: 'kg',
    })
    return { ...n, volumeCm3: vol, floorM2: floor }
  })
  const volumeM3 = volumeCm3.div(CM3_PER_M3)
  steps.push({ id: 'volume_total', values: { cm3: str(volumeCm3) }, result: str(volumeM3), unit: 'm3' })
  steps.push({ id: 'gross_total', values: {}, result: str(grossKg), unit: 'kg' })
  return { pieces, volumeCm3, volumeM3, grossKg, floorM2, lines: perLine, steps }
}
