import Decimal from 'decimal.js'
import { parseDecimalInput } from '@/lib/units'
import { LENGTH_FACTORS_TO_CM, WEIGHT_FACTORS_TO_KG } from '@/lib/units'
import { LIMITS } from './constants'
import { isWeekend } from './fields'

/**
 * Non-blocking warnings for one package line. Returns translation keys.
 * - heavy piece (> 1 000 kg)
 * - unusual density (< 10 or > 8 000 kg/m³): "Kontrollo njësitë, dendësia duket e pazakontë."
 * - above the chosen service's dimension limits (when known)
 */
export function packageWarnings(line, { dimUnit = 'cm', weightUnit = 'kg', weightMode = 'piece', serviceLimits = null } = {}) {
  const out = []
  const vals = ['quantity', 'length', 'width', 'height', 'weight'].map((k) => parseDecimalInput(line?.[k]))
  if (vals.some((v) => !v.ok)) return out
  const [q, l, w, h, wt] = vals.map((v) => new Decimal(v.value))
  if (q.lte(0) || l.lte(0) || w.lte(0) || h.lte(0) || wt.lte(0)) return out
  const lf = new Decimal(LENGTH_FACTORS_TO_CM[dimUnit])
  const wf = new Decimal(WEIGHT_FACTORS_TO_KG[weightUnit])
  const perPieceKg = (weightMode === 'line' ? wt.div(q) : wt).mul(wf)
  if (perPieceKg.gt(LIMITS.weight.warnAboveKg)) out.push('w.heavy')
  const m3 = l.mul(lf).mul(w.mul(lf)).mul(h.mul(lf)).div(1e6)
  const density = perPieceKg.div(m3)
  if (density.lt(LIMITS.density.warnBelowKgM3) || density.gt(LIMITS.density.warnAboveKgM3)) out.push('w.density')
  if (serviceLimits) {
    const dims = [l, w, h].map((d) => d.mul(lf))
    if ((serviceLimits.maxLengthCm && dims[0].gt(serviceLimits.maxLengthCm)) ||
        (serviceLimits.maxWidthCm && dims[1].gt(serviceLimits.maxWidthCm)) ||
        (serviceLimits.maxHeightCm && dims[2].gt(serviceLimits.maxHeightCm))) out.push('w.service_dims')
  }
  return out
}

export function readyDateWarnings(isoDate) {
  return isoDate && /^\d{4}-\d{2}-\d{2}$/.test(isoDate) && isWeekend(isoDate) ? ['w.weekend'] : []
}
