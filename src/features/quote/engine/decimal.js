import Decimal from 'decimal.js'

/** Isolated Decimal constructor so global settings never leak. */
export const D = Decimal.clone({
  precision: 60,
  rounding: Decimal.ROUND_HALF_UP,
  toExpNeg: -30,
  toExpPos: 40,
})

export class EngineInputError extends Error {
  constructor(message, field) {
    super(message)
    this.name = 'EngineInputError'
    this.field = field
  }
}

/** Converts a string, integer or Decimal into D. Never accepts NaN, Infinity or empty input. */
export function toD(value, field = 'value') {
  if (value instanceof D) return value
  if (typeof value === 'number' && !Number.isFinite(value)) throw new EngineInputError(`${field} is not finite`, field)
  if (value === null || value === undefined || value === '') throw new EngineInputError(`${field} is missing`, field)
  try {
    return new D(value)
  } catch {
    throw new EngineInputError(`${field} is not a number`, field)
  }
}

/** Rounds up to the next multiple of `step` (e.g. 0.5 kg). */
export function roundUpTo(value, step) {
  const s = toD(step, 'step')
  return toD(value).div(s).ceil().mul(s)
}

/** Rounds a money amount half-up to the currency's decimals. */
export function roundMoney(value, decimals) {
  return toD(value).toDecimalPlaces(decimals, D.ROUND_HALF_UP)
}

/** Largest of several decimals. */
export function maxD(...values) {
  return D.max(...values)
}

/** Canonical string for transport and display (no exponent, trailing zeros trimmed). */
export function str(value) {
  return toD(value).toFixed()
}

/** Fixed decimals string for money. */
export function money(value, decimals) {
  return roundMoney(value, decimals).toFixed(decimals)
}
