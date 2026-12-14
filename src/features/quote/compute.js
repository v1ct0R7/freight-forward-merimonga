import { resolveRule, estimateShipment, buildQuote, str, money, EngineInputError } from './engine'
import { CHARGEABLE_RULES, USABLE_VOLUME } from './config/chargeable.js'
import { UNIT_TYPES as UNITS } from './config/units.js'
import { currencyDecimals } from './config/currencies.js'
import { parseDecimalInput } from '@/lib/units'

/** Default config while GET /config/modes has not answered: local rules, no rates. */
export const LOCAL_CONFIG = {
  rules: CHARGEABLE_RULES,
  units: UNITS,
  usableRatio: USABLE_VOLUME.ratio,
  rateCards: [],
  surcharges: [],
  pickupRate: null,
  deliveryRate: null,
  insurance: null,
  currency: 'EUR',
}

/** Form package lines → engine lines (decimal strings normalised, units attached). */
export function engineLines(packages) {
  return (packages?.lines ?? []).map((l) => {
    const n = (v) => {
      const p = parseDecimalInput(v)
      return p.ok ? p.value : null
    }
    return {
      quantity: String(l.quantity ?? '').trim(),
      length: n(l.length),
      width: n(l.width),
      height: n(l.height),
      weight: n(l.weight),
      dimUnit: packages.dimUnit,
      weightUnit: packages.weightUnit,
      weightMode: packages.weightMode,
      stackable: Boolean(l.stackable),
      thisSideUp: Boolean(l.thisSideUp),
    }
  })
}

/** Only lines the engine can read (complete and positive). Incomplete lines are ignored while typing. */
export function completeLines(lines) {
  return lines.filter((l) => /^\d+$/.test(l.quantity) && Number(l.quantity) >= 1 && ['length', 'width', 'height', 'weight'].every((k) => l[k] !== null && Number(l[k]) > 0))
}

function unitsFor(cfg, mode) {
  return cfg.units.filter((u) => u.mode === mode || (mode === 'road' && u.id === 'TRAILER136'))
}

/** Chargeable estimate for the result panel. Returns null when nothing can be computed yet. */
export function estimateFor(values, cfg = LOCAL_CONFIG) {
  const lines = completeLines(engineLines(values.packages))
  if (lines.length === 0) return null
  const mode = values.route?.mode
  const services = mode === 'recommend' || !mode
    ? [['road', 'ltl'], ['sea', 'lcl'], ['air', 'standard']]
    : [[mode, values.route?.service || defaultService(mode)]]
  try {
    const results = services.map(([m, s]) => {
      const rule = resolveRule(cfg.rules, m, s)
      const est = estimateShipment(lines, { rule, units: unitsFor(cfg, m), usableRatio: cfg.usableRatio })
      return { mode: m, service: s, rule, ...est }
    })
    return { lines, results, recommend: services.length > 1 }
  } catch (e) {
    if (e instanceof EngineInputError) return null
    throw e
  }
}

export function defaultService(mode) {
  return { road: 'ltl', sea: 'lcl', air: 'standard' }[mode]
}

/** Engine input from the form. Pickup/delivery zones are the country (zone pricing). */
export function quoteInput(values) {
  const r = values.route ?? {}
  const g = values.goods ?? {}
  const value = parseDecimalInput(g.value ?? '')
  return {
    mode: r.mode,
    service: r.service,
    lines: completeLines(engineLines(values.packages)),
    flags: {
      dangerousGoods: Boolean(g.dangerous),
      oversized: Boolean(g.oversized),
      lithium: Boolean(g.lithium),
      temperature: Boolean(g.temperatureControlled),
      fragile: Boolean(g.fragile),
    },
    goodsValue: value.ok ? value.value : null,
    insurance: Boolean(g.insurance),
    incoterm: r.incoterm,
    pickup: r.originScope === 'door' && r.origin ? { zone: r.origin.country } : null,
    delivery: r.destinationScope === 'door' && r.destination ? { zone: r.destination.country } : null,
  }
}

/**
 * Full price estimate with the given config (rates from the API).
 * Same engine the server uses; the server's answer is final.
 */
export function priceFor(values, cfg = LOCAL_CONFIG) {
  const input = quoteInput(values)
  if (!input.mode || input.mode === 'recommend' || input.lines.length === 0) return null
  const rule = resolveRule(cfg.rules, input.mode, input.service)
  if (!rule) return null
  const units = unitsFor(cfg, input.mode)
  const pre = estimateShipment(input.lines, { rule, units, usableRatio: cfg.usableRatio })
  const unitType = pre.fit?.suggested ?? undefined
  const rateCard = cfg.rateCards.find((c) => c.mode === input.mode && c.service === input.service && (!c.unitType || c.unitType === unitType)) ?? null
  const currency = rateCard?.currency ?? cfg.currency ?? 'EUR'
  const result = buildQuote(input, {
    rule,
    units,
    usableRatio: cfg.usableRatio,
    rateCard,
    surcharges: cfg.surcharges,
    pickupRate: cfg.pickupRate,
    deliveryRate: cfg.deliveryRate,
    insurance: cfg.insurance ? { rate: cfg.insurance.rate, cover: cfg.insurance.cover, minimum: cfg.insurance.minimum } : null,
    duties: cfg.duties ?? null,
    decimals: currencyDecimals(currency),
  })
  return { ...result, currency }
}

/** Serialises an engine result for the API / UI (decimals as strings). */
export function serializeQuote(q) {
  if (!q) return null
  const d = (x) => (x === null || x === undefined ? null : str(x))
  const dec = q.currency ? currencyDecimals(q.currency) : 2
  return {
    status: q.status,
    missing: q.missing,
    currency: q.currency,
    chargeable: { value: d(q.chargeable.value), unit: q.chargeable.unit, basis: q.chargeable.basis, method: q.chargeable.method, ldm: d(q.chargeable.ldm) },
    totals: { pieces: d(q.totals.pieces), volumeM3: d(q.totals.volumeM3), grossKg: d(q.totals.grossKg) },
    fit: q.fit ? { suggested: q.fit.suggested } : null,
    lines: q.lines.map((l) => ({ id: l.id, category: l.category, labelKey: l.labelKey ?? l.id, amount: money(l.amount, dec), payer: l.payer, weightBreak: l.weightBreak ? { appliedQty: d(l.weightBreak.appliedQty), saved: money(l.weightBreak.saved, dec) } : null })),
    total: q.total === null ? null : money(q.total, dec),
    duties: q.duties
      ? { status: q.duties.status, basis: q.duties.basis, customsValue: money(q.duties.customsValue, dec), duty: q.duties.duty ? money(q.duties.duty, dec) : null, vat: q.duties.vat ? money(q.duties.vat, dec) : null }
      : null,
  }
}
