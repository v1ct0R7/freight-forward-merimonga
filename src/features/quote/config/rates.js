/**
 * Rate tables by lane, mode and weight tier. MISSING: must be supplied by the company
 * (brief section 16.1). Real rates only ever come from POST /quotes; the frontend uses
 * whatever GET /config/modes returns for its instant estimate. While this is empty the
 * interface shows "Ofertë me kërkesë" and never a price.
 *
 * Shape of one record:
 * { id, lane: { from: 'AL', to: 'IT' }, mode, service, unit: 'kg'|'rt'|'unit', unitType?,
 *   currency: 'EUR', minimumCharge: '0.00', tiers: [{ minQty: '0', rate: '0.00' }],
 *   source, validFrom, validTo, version }
 */
export const RATE_CARDS = []
export const RATE_CARDS_STATUS = 'missing'
