/**
 * Chargeable-weight rules. Defaults come from the project brief (section 8.3).
 * They must be confirmed with each carrier: status "needs-confirmation".
 * Every number used by the engine lives here or comes from GET /config/modes.
 */
const META = {
  source: 'Brief section 8.3 default. To be confirmed with each carrier.',
  validFrom: '2026-01-01',
  validTo: null,
  version: '2026.1-default',
  status: 'needs-confirmation',
}

export const CHARGEABLE_RULES = [
  { id: 'air-standard', mode: 'air', service: 'standard', method: 'volumetric', divisor: '6000', roundingStepKg: '0.5', ...META },
  { id: 'air-express', mode: 'air', service: 'express', method: 'volumetric', divisor: '5000', roundingStepKg: '0.5', ...META },
  { id: 'sea-lcl', mode: 'sea', service: 'lcl', method: 'revenue_ton', kgPerTon: '1000', minimumRt: '1', ...META },
  { id: 'sea-fcl', mode: 'sea', service: 'fcl', method: 'per_unit', ...META },
  { id: 'road-ltl', mode: 'road', service: 'ltl', method: 'road', densityKgPerM3: '333', kgPerLdm: '1750', trailerWidthM: '2.4', roundingStepKg: '1', ...META },
  { id: 'road-ftl', mode: 'road', service: 'ftl', method: 'per_unit', ...META },
]

/** Share of a unit's volume we treat as usable (85 %). Configurable. */
export const USABLE_VOLUME = { ratio: '0.85', ...META }

export const SERVICES_BY_MODE = {
  road: ['ltl', 'ftl'],
  sea: ['lcl', 'fcl'],
  air: ['standard', 'express'],
}
