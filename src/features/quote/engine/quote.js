import { D, toD, str, roundMoney } from './decimal.js'
import { measureLines } from './measure.js'
import { chargeableWeight } from './chargeable.js'
import { suggestUnit } from './fit.js'
import { priceFreight, surchargeApplies, surchargeAmount, legAmount, insurancePremium, estimateDuties, sumRounded } from './price.js'
import { payerForCategory } from './incoterms.js'

/** Finds the chargeable rule for mode + service. */
export function resolveRule(rules, mode, service) {
  return rules.find((r) => r.mode === mode && r.service === service) ?? null
}

/**
 * The part the result panel needs while the customer types: totals, chargeable
 * quantity and (for per-unit services) the suggested container or trailer.
 */
export function estimateShipment(lines, cfg) {
  const totals = measureLines(lines)
  const chargeable = chargeableWeight(totals, cfg.rule)
  const fit = chargeable.method === 'per_unit' ? suggestUnit(totals, cfg.units, cfg.usableRatio) : null
  return { totals, chargeable, fit }
}

/**
 * Full estimate with price lines. Never invents a price: when a required rate is
 * missing the result has status "on_request" and no amounts.
 *
 * input: { mode, service, lines, flags, goodsValue, insurance, incoterm, pickup, delivery }
 * cfg:   { rule, units, usableRatio, rateCard, surcharges, pickupRate, deliveryRate,
 *          insurance: { rate, cover, minimum }, duties: { dutyRate, vatRate, basis, otherTaxable }, decimals }
 */
export function buildQuote(input, cfg) {
  const { totals, chargeable, fit } = estimateShipment(input.lines, cfg)
  const decimals = cfg.decimals
  const perUnit = chargeable.method === 'per_unit'
  const qty = perUnit ? (fit.suggested ? new D(1) : null) : chargeable.value
  const missing = []
  const lines = []
  const push = (id, category, value, extra = {}) => {
    lines.push({ id, category, amount: roundMoney(value, decimals), payer: payerForCategory(input.incoterm, category), ...extra })
  }

  const freight = qty === null ? { missing: ['unit'] } : priceFreight(qty, cfg.rateCard)
  if (freight.missing) {
    missing.push(...freight.missing)
  } else {
    push('freight', 'freight', freight.amount, { steps: freight.steps, weightBreak: freight.weightBreak })
    const ctx = {
      chargeableKg: perUnit ? new D(0) : qty,
      units: perUnit ? qty : totals.pieces,
      amounts: { freight: lines[0].amount },
    }
    for (const s of cfg.surcharges ?? []) {
      if (surchargeApplies(s, { mode: input.mode, flags: input.flags })) {
        push(s.id, s.category ?? 'surcharge', surchargeAmount(s, ctx), { labelKey: s.labelKey })
      }
    }
  }

  for (const leg of ['pickup', 'delivery']) {
    if (!input[leg]) continue
    const amount = legAmount(leg === 'pickup' ? cfg.pickupRate : cfg.deliveryRate, input[leg])
    if (amount === null) missing.push(leg)
    else push(leg, leg, amount)
  }

  let insuranceLine = null
  if (input.insurance) {
    const ins = cfg.insurance
    if (!ins || ins.rate === null || ins.rate === undefined || input.goodsValue === undefined || input.goodsValue === null) {
      missing.push('insurance')
    } else if (missing.length === 0) {
      const premium = insurancePremium({ goodsValue: input.goodsValue, freight: sumRounded(lines), rate: ins.rate, cover: ins.cover, minimum: ins.minimum })
      push('insurance', 'insurance', premium.value, { steps: premium.steps })
      insuranceLine = lines[lines.length - 1]
    }
  }

  if (missing.length > 0) {
    return { status: 'on_request', missing, totals, chargeable, fit, lines: [], total: null, duties: null }
  }

  const total = sumRounded(lines)
  let duties = null
  if (input.goodsValue !== undefined && input.goodsValue !== null) {
    const freightOnly = insuranceLine ? total.minus(insuranceLine.amount) : total
    duties = estimateDuties({
      goodsValue: input.goodsValue,
      freight: freightOnly,
      insurance: insuranceLine ? insuranceLine.amount : '0',
      dutyRate: cfg.duties?.dutyRate ?? null,
      vatRate: cfg.duties?.vatRate ?? null,
      otherTaxable: cfg.duties?.otherTaxable,
      basis: cfg.duties?.basis,
      decimals,
    })
  }
  return { status: 'priced', missing: [], totals, chargeable, fit, lines, total, duties }
}

/** Server result is final. Returns the difference to log, or null when they agree. */
export function quoteDifference(localTotal, serverTotal) {
  if (localTotal === null || localTotal === undefined) return null
  const diff = toD(serverTotal).minus(toD(localTotal))
  return diff.isZero() ? null : { local: str(localTotal), server: str(serverTotal), diff: str(diff) }
}
