import { D, toD, str, maxD, roundMoney } from './decimal.js'

/**
 * Base freight with weight breaks.
 * rateCard: { currency, minimumCharge, tiers: [{ minQty, rate }] }
 * 1. base = max(minimum_charge, rate(tier) × chargeable)
 * 2. also price at the minimum quantity of the next tier; charge the lower amount.
 */
export function priceFreight(chargeable, rateCard) {
  if (!rateCard || !Array.isArray(rateCard.tiers) || rateCard.tiers.length === 0) {
    return { missing: ['rate'] }
  }
  const q = toD(chargeable, 'chargeable')
  const minimum = toD(rateCard.minimumCharge ?? 0, 'minimumCharge')
  const tiers = [...rateCard.tiers]
    .map((t) => ({ minQty: toD(t.minQty, 'tier.minQty'), rate: toD(t.rate, 'tier.rate') }))
    .sort((a, b) => a.minQty.cmp(b.minQty))
  let idx = 0
  tiers.forEach((t, i) => { if (t.minQty.lte(q)) idx = i })
  const tier = tiers[idx]
  const atTier = maxD(minimum, tier.rate.mul(q))
  const steps = [{ id: 'freight_base', values: { rate: str(tier.rate), qty: str(q), minimum: str(minimum) }, result: str(atTier), unit: 'money' }]
  const next = tiers[idx + 1]
  if (next) {
    const atNext = maxD(minimum, next.rate.mul(next.minQty))
    if (atNext.lt(atTier)) {
      steps.push({ id: 'weight_break', values: { rate: str(next.rate), qty: str(next.minQty), instead: str(atTier) }, result: str(atNext), unit: 'money' })
      return { amount: atNext, weightBreak: { appliedQty: next.minQty, rate: next.rate, saved: atTier.minus(atNext) }, tier: next, steps }
    }
  }
  return { amount: atTier, weightBreak: null, tier, steps }
}

/**
 * One surcharge. type: fixed | per_kg | per_unit | percent_of, with optional minimum and maximum.
 * ctx: { chargeableKg, units, amounts: { freight, ... } }
 */
export function surchargeAmount(s, ctx) {
  const amount = toD(s.amount, `surcharge.${s.id}.amount`)
  let value
  switch (s.type) {
    case 'fixed':
      value = amount
      break
    case 'per_kg':
      value = amount.mul(toD(ctx.chargeableKg ?? 0))
      break
    case 'per_unit':
      value = amount.mul(toD(ctx.units ?? 0))
      break
    case 'percent_of':
      value = amount.div(100).mul(toD(ctx.amounts?.[s.of ?? 'freight'] ?? 0))
      break
    default:
      throw new Error(`unknown surcharge type ${s.type}`)
  }
  if (s.minimum !== undefined && s.minimum !== null) value = maxD(value, toD(s.minimum))
  if (s.maximum !== undefined && s.maximum !== null) value = D.min(value, toD(s.maximum))
  return value
}

/** Whether a surcharge applies to this shipment (mode filter and flag condition). */
export function surchargeApplies(s, { mode, flags = {} }) {
  if (Array.isArray(s.modes) && !s.modes.includes(mode)) return false
  if (s.when && !flags[s.when]) return false
  return true
}

/**
 * Pickup or delivery leg. config: { method: 'zone', zones } or { method: 'distance', perKm, minimum }.
 * input: { zone } or { distanceKm }.
 */
export function legAmount(config, input) {
  if (!config || !input) return null
  if (config.method === 'zone') {
    const v = config.zones?.[input.zone]
    return v === undefined ? null : toD(v)
  }
  if (config.method === 'distance' && input.distanceKm !== undefined && input.distanceKm !== null) {
    return maxD(toD(config.perKm).mul(toD(input.distanceKm)), toD(config.minimum ?? 0))
  }
  return null
}

/**
 * premium = cover × r × (C + F) / (1 − cover × r), not below the insurer's minimum.
 * cover is 1.1 for 110 % cover.
 */
export function insurancePremium({ goodsValue, freight, rate, cover, minimum }) {
  const C = toD(goodsValue, 'goodsValue')
  const F = toD(freight, 'freight')
  const r = toD(rate, 'insurance.rate')
  const k = toD(cover, 'insurance.cover')
  const premium = k.mul(r).mul(C.plus(F)).div(new D(1).minus(k.mul(r)))
  const value = maxD(premium, toD(minimum ?? 0))
  return {
    value,
    steps: [{ id: 'insurance', values: { cover: str(k), rate: str(r), c: str(C), f: str(F), minimum: str(minimum ?? 0) }, result: str(value), unit: 'money' }],
  }
}

/**
 * Duties and import VAT, an estimate shown apart from our price.
 * basis 'CIF' = C + F + insurance; 'FOB' = C. Unknown duty rate → to be confirmed, never zero.
 */
export function estimateDuties({ goodsValue, freight, insurance, dutyRate, vatRate, otherTaxable = '0', basis = 'CIF', decimals }) {
  const C = toD(goodsValue, 'goodsValue')
  const customsValue = basis === 'FOB' ? C : C.plus(toD(freight)).plus(toD(insurance ?? 0))
  const cif = roundMoney(customsValue, decimals)
  const result = { basis, customsValue: cif, duty: null, vat: null, status: 'estimate', steps: [] }
  result.steps.push({ id: 'customs_value', values: { basis, c: str(C), f: str(freight), i: str(insurance ?? 0) }, result: str(cif), unit: 'money' })
  if (dutyRate === null || dutyRate === undefined) {
    result.status = 'to_confirm'
    return result
  }
  result.duty = roundMoney(cif.mul(toD(dutyRate)), decimals)
  result.steps.push({ id: 'duty', values: { cif: str(cif), rate: str(dutyRate) }, result: str(result.duty), unit: 'money' })
  if (vatRate === null || vatRate === undefined) {
    result.status = 'to_confirm'
    return result
  }
  result.vat = roundMoney(cif.plus(result.duty).plus(toD(otherTaxable)).mul(toD(vatRate)), decimals)
  result.steps.push({ id: 'import_vat', values: { cif: str(cif), duty: str(result.duty), other: str(otherTaxable), rate: str(vatRate) }, result: str(result.vat), unit: 'money' })
  return result
}

/** Converts an amount and keeps the rate, its source and timestamp for display. */
export function convertCurrency(amount, fx, decimals) {
  return {
    amount: roundMoney(toD(amount).mul(toD(fx.rate, 'fx.rate')), decimals),
    from: fx.from,
    to: fx.to,
    rate: str(fx.rate),
    source: fx.source,
    timestamp: fx.timestamp,
  }
}

/** Sum of already rounded lines, so the printed total always adds up. */
export function sumRounded(lines) {
  return lines.reduce((acc, l) => acc.plus(l.amount), new D(0))
}
