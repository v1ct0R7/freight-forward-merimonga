/**
 * Duty and import VAT sources per destination country. MISSING (brief section 16.4).
 * Never show zero when a rate is unknown: the interface says
 * "Do të konfirmohet nga agjenti doganor".
 * Shape: { country: 'AL', vatRate: '0.20', valuationBasis: 'CIF'|'FOB',
 *          dutyRates: { [hsPrefix]: { [origin|'*']: '0.10' } }, source, validFrom, validTo, version }
 */
export const DUTY_TABLES = []
export const DUTY_TABLES_STATUS = 'missing'

/** Looks up a duty rate by HS code (longest prefix wins) and origin. */
export function lookupDutyRate(table, hsCode, origin) {
  if (!table || !hsCode) return null
  const prefixes = Object.keys(table.dutyRates ?? {})
    .filter((p) => hsCode.startsWith(p))
    .sort((a, b) => b.length - a.length)
  for (const p of prefixes) {
    const byOrigin = table.dutyRates[p]
    const rate = byOrigin[origin] ?? byOrigin['*']
    if (rate !== undefined) return rate
  }
  return null
}
