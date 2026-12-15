import { toD, str, roundUpTo, maxD, EngineInputError } from './decimal.js'

/**
 * Picks which quantity "won". Ties go to real weight, the easiest to explain.
 * candidates: [[basis, Decimal], ...] with gross first.
 */
function winner(candidates) {
  return candidates.reduce((best, c) => (c[1].gt(best[1]) ? c : best))[0]
}

/**
 * Chargeable quantity for one rule.
 * rule.method:
 *  - volumetric   (air, courier): max(gross, cm³ / divisor) rounded up to roundingStepKg
 *  - revenue_ton  (sea LCL):      max(m³, kg / kgPerTon), not below minimumRt
 *  - road         (road LTL):     max(gross, m³ × density, ldm × kgPerLdm) rounded up to roundingStepKg
 *  - per_unit     (FCL, FTL):     priced per unit, no chargeable weight
 */
export function chargeableWeight(totals, rule) {
  const gross = totals.grossKg
  switch (rule.method) {
    case 'volumetric': {
      const divisor = toD(rule.divisor, 'divisor')
      const volumetric = totals.volumeCm3.div(divisor)
      const raw = maxD(gross, volumetric)
      const value = roundUpTo(raw, rule.roundingStepKg)
      return {
        method: rule.method,
        unit: 'kg',
        value,
        raw,
        basis: winner([['gross', gross], ['volume', volumetric]]),
        candidates: { gross, volumetric },
        steps: [
          { id: 'volumetric_weight', values: { cm3: str(totals.volumeCm3), divisor: str(divisor) }, result: str(volumetric), unit: 'kg' },
          { id: 'max_rounded', values: { gross: str(gross), other: str(volumetric), step: str(rule.roundingStepKg) }, result: str(value), unit: 'kg' },
        ],
      }
    }
    case 'revenue_ton': {
      const tons = gross.div(toD(rule.kgPerTon, 'kgPerTon'))
      const minimum = toD(rule.minimumRt, 'minimumRt')
      const raw = maxD(totals.volumeM3, tons)
      const value = maxD(raw, minimum)
      const basis = minimum.gt(raw) ? 'minimum' : winner([['gross', tons], ['volume', totals.volumeM3]])
      return {
        method: rule.method,
        unit: 'rt',
        value,
        raw,
        basis,
        candidates: { volumeM3: totals.volumeM3, weightTons: tons, minimum },
        steps: [
          { id: 'revenue_ton', values: { m3: str(totals.volumeM3), kg: str(gross), kgPerTon: str(rule.kgPerTon), tons: str(tons) }, result: str(raw), unit: 'rt' },
          { id: 'minimum_rt', values: { raw: str(raw), minimum: str(minimum) }, result: str(value), unit: 'rt' },
        ],
      }
    }
    case 'road': {
      const density = toD(rule.densityKgPerM3, 'densityKgPerM3')
      const kgPerLdm = toD(rule.kgPerLdm, 'kgPerLdm')
      const ldm = totals.floorM2.div(toD(rule.trailerWidthM, 'trailerWidthM'))
      const volumeKg = totals.volumeM3.mul(density)
      const ldmKg = ldm.mul(kgPerLdm)
      const raw = maxD(gross, volumeKg, ldmKg)
      const value = roundUpTo(raw, rule.roundingStepKg)
      return {
        method: rule.method,
        unit: 'kg',
        value,
        raw,
        ldm,
        basis: winner([['gross', gross], ['volume', volumeKg], ['ldm', ldmKg]]),
        candidates: { gross, volumeKg, ldmKg },
        steps: [
          { id: 'road_volume', values: { m3: str(totals.volumeM3), density: str(density) }, result: str(volumeKg), unit: 'kg' },
          { id: 'ldm', values: { floor: str(totals.floorM2), width: str(rule.trailerWidthM) }, result: str(ldm), unit: 'ldm' },
          { id: 'ldm_weight', values: { ldm: str(ldm), kgPerLdm: str(kgPerLdm) }, result: str(ldmKg), unit: 'kg' },
          { id: 'max3_rounded', values: { gross: str(gross), volumeKg: str(volumeKg), ldmKg: str(ldmKg), step: str(rule.roundingStepKg) }, result: str(value), unit: 'kg' },
        ],
      }
    }
    case 'per_unit':
      return { method: rule.method, unit: 'unit', value: null, raw: null, basis: 'per_unit', candidates: {}, steps: [] }
    default:
      throw new EngineInputError(`unknown chargeable method ${rule.method}`, 'method')
  }
}

