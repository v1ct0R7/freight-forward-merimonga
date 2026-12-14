/**
 * Exact unit definitions. These are definitions (1 in = 2.54 cm exactly,
 * 1 lb = 0.45359237 kg exactly), not business values.
 */
export const LENGTH_FACTORS_TO_CM = Object.freeze({ cm: '1', in: '2.54' })
export const WEIGHT_FACTORS_TO_KG = Object.freeze({ kg: '1', lb: '0.45359237' })

export const LENGTH_UNITS = Object.keys(LENGTH_FACTORS_TO_CM)
export const WEIGHT_UNITS = Object.keys(WEIGHT_FACTORS_TO_KG)

/**
 * Parses a user-typed decimal. Accepts "12,5" and "12.5".
 * Rejects values that mix separators or contain grouping ("1.234,5", "1,234.5", "1 234").
 * Returns { ok: true, value: "12.5" } or { ok: false, reason }.
 */
export function parseDecimalInput(raw) {
  if (raw === null || raw === undefined) return { ok: false, reason: 'empty' }
  const s = String(raw).trim()
  if (s === '') return { ok: false, reason: 'empty' }
  const hasDot = s.includes('.')
  const hasComma = s.includes(',')
  if (hasDot && hasComma) return { ok: false, reason: 'ambiguous' }
  const normalized = s.replace(',', '.')
  if ((normalized.match(/\./g) || []).length > 1) return { ok: false, reason: 'ambiguous' }
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return { ok: false, reason: 'format' }
  return { ok: true, value: normalized }
}

/** Number of decimals in a normalized decimal string. */
export function decimalPlaces(normalized) {
  const i = normalized.indexOf('.')
  return i === -1 ? 0 : normalized.length - i - 1
}
