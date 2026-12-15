/**
 * SAMPLE RATES FOR DEVELOPMENT ONLY. Not real prices. Lives in mocks/ and is never
 * part of a production build. The interface shows "Të dhëna shembull" while mocks run.
 */
const META = { source: 'SAMPLE: not real prices', validFrom: '2026-01-01', validTo: null, version: 'sample-1', status: 'sample' }

export const SAMPLE_RATE_CARDS = [
  { id: 'road-ltl', mode: 'road', service: 'ltl', unit: 'kg', currency: 'EUR', minimumCharge: '40.00', tiers: [{ minQty: '0', rate: '0.30' }, { minQty: '500', rate: '0.22' }, { minQty: '1000', rate: '0.18' }], ...META },
  { id: 'road-ftl', mode: 'road', service: 'ftl', unit: 'unit', unitType: 'TRAILER136', currency: 'EUR', minimumCharge: '0', tiers: [{ minQty: '1', rate: '1200.00' }], ...META },
  { id: 'sea-lcl', mode: 'sea', service: 'lcl', unit: 'rt', currency: 'EUR', minimumCharge: '60.00', tiers: [{ minQty: '0', rate: '60.00' }], ...META },
  { id: 'sea-fcl-20DV', mode: 'sea', service: 'fcl', unit: 'unit', unitType: '20DV', currency: 'EUR', minimumCharge: '0', tiers: [{ minQty: '1', rate: '1400.00' }], ...META },
  { id: 'sea-fcl-40DV', mode: 'sea', service: 'fcl', unit: 'unit', unitType: '40DV', currency: 'EUR', minimumCharge: '0', tiers: [{ minQty: '1', rate: '2300.00' }], ...META },
  { id: 'sea-fcl-40HC', mode: 'sea', service: 'fcl', unit: 'unit', unitType: '40HC', currency: 'EUR', minimumCharge: '0', tiers: [{ minQty: '1', rate: '2450.00' }], ...META },
  { id: 'air-standard', mode: 'air', service: 'standard', unit: 'kg', currency: 'EUR', minimumCharge: '60.00', tiers: [{ minQty: '0', rate: '4.00' }, { minQty: '45', rate: '3.20' }, { minQty: '100', rate: '2.40' }], ...META },
  { id: 'air-express', mode: 'air', service: 'express', unit: 'kg', currency: 'EUR', minimumCharge: '35.00', tiers: [{ minQty: '0', rate: '6.50' }, { minQty: '20', rate: '5.10' }], ...META },
]

export const SAMPLE_SURCHARGES = [
  { id: 'fuel', labelKey: 'fuel', category: 'surcharge', type: 'percent_of', of: 'freight', amount: '12', ...META },
  { id: 'security', labelKey: 'security', category: 'surcharge', type: 'per_kg', amount: '0.15', minimum: '10.00', modes: ['air'], ...META },
  { id: 'documents', labelKey: 'documents', category: 'export', type: 'fixed', amount: '25.00', ...META },
  { id: 'dangerousGoods', labelKey: 'dangerousGoods', category: 'surcharge', type: 'fixed', amount: '85.00', when: 'dangerousGoods', ...META },
  { id: 'oversized', labelKey: 'oversized', category: 'surcharge', type: 'fixed', amount: '60.00', when: 'oversized', ...META },
]

export const SAMPLE_PICKUP = { method: 'zone', zones: { AL: '35.00', XK: '45.00', MK: '55.00' }, ...META }
export const SAMPLE_DELIVERY = { method: 'zone', zones: { AL: '35.00', XK: '45.00', MK: '55.00', IT: '70.00', DE: '90.00', GR: '60.00' }, ...META }
export const SAMPLE_INSURANCE = { cover: '1.1', rate: '0.003', minimum: '15.00', ...META }

export function rateCardFor(mode, service, unitType) {
  return SAMPLE_RATE_CARDS.find((c) => c.mode === mode && c.service === service && (!c.unitType || !unitType || c.unitType === unitType)) ?? null
}
