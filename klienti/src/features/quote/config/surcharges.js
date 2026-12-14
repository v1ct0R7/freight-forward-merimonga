/**
 * Surcharges. MISSING: must be supplied by the company (brief section 16.3).
 * Each record: { id, labelKey, category: 'surcharge'|'export'|'import',
 *   type: 'fixed'|'per_kg'|'per_unit'|'percent_of', amount, of?: 'freight',
 *   minimum?, maximum?, modes?: ['air'], when?: 'dangerousGoods'|'oversized'|'remoteArea'|'residential'|'tailLift',
 *   source, validFrom, validTo, version }
 * Known surcharge kinds the interface can label:
 */
export const SURCHARGE_KINDS = ['fuel', 'security', 'terminal', 'documents', 'dangerousGoods', 'oversized', 'remoteArea', 'residential', 'tailLift']
export const SURCHARGES = []
export const SURCHARGES_STATUS = 'missing'

/** Pickup and delivery pricing: { method: 'zone', zones: {} } or { method: 'distance', perKm, minimum }. MISSING. */
export const PICKUP_RATE = null
export const DELIVERY_RATE = null
