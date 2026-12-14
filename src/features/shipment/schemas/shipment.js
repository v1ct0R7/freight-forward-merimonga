import { z } from 'zod'
import { LIMITS, SERVICE_LIMITS, COUNTRIES } from './constants'
import {
  decimalString, quantityField, emailField, phoneField, optionalPhoneField, eoriField, hsField, unField,
  taxNumberValid, todayInZone, zoneForCountry, filesSchema,
} from './fields'
import { isIncotermValid } from '@/features/quote/engine/incoterms'
import { isValidPostalCode } from '@/lib/identifiers'
import { parseDecimalInput } from '@/lib/units'
import { CURRENCY_DECIMALS } from '@/features/quote/config/currencies'
import { decimalPlaces } from '@/lib/units'

const place = z
  .object({
    id: z.string().optional(),
    label: z.string({ error: 'v.place' }),
    city: z.string().optional(),
    country: z.string({ error: 'v.place' }),
    lat: z.number({ error: 'v.place' }),
    lng: z.number({ error: 'v.place' }),
  }, { error: 'v.place' })
  .nullable()
  .refine((p) => p !== null, { message: 'v.place' })

export function makeRouteSchema({ now = new Date() } = {}) {
  return z.object({
    mode: z.enum(['road', 'sea', 'air', 'recommend'], { error: 'v.mode' }),
    service: z.string().optional(),
    origin: place,
    destination: place,
    originScope: z.enum(['door', 'terminal']),
    destinationScope: z.enum(['door', 'terminal']),
    readyDate: z.string({ error: 'v.date' }).regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'v.date' }),
    incoterm: z.string({ error: 'v.incoterm' }).min(1, { message: 'v.incoterm' }),
    incotermPlace: z.string().trim().min(2, { message: 'v.incoterm_place' }),
  }).superRefine((r, ctx) => {
    if (r.mode !== 'recommend' && !r.service) ctx.addIssue({ code: 'custom', path: ['service'], message: 'v.service' })
    if (r.origin && r.destination) {
      const same = (r.origin.id && r.origin.id === r.destination.id) || (r.origin.lat === r.destination.lat && r.origin.lng === r.destination.lng)
      if (same) ctx.addIssue({ code: 'custom', path: ['destination'], message: 'v.same_place' })
    }
    if (r.readyDate && r.origin) {
      const today = todayInZone(zoneForCountry(r.origin.country), now)
      if (r.readyDate < today) ctx.addIssue({ code: 'custom', path: ['readyDate'], message: 'v.date_past' })
    }
    if (r.incoterm && r.mode !== 'recommend' && !isIncotermValid(r.incoterm, r.mode)) {
      ctx.addIssue({ code: 'custom', path: ['incoterm'], message: 'v.incoterm_mode' })
    }
  })
}

export function makePackageLineSchema({ serviceLimits = null } = {}) {
  const dim = (key) => decimalString({
    maxDecimals: LIMITS.dimension.maxDecimals,
    max: LIMITS.dimension.maxCm,
    required: `v.${key}_required`,
    positive: `v.${key}_required`,
    tooManyDecimals: 'v.dim_decimals',
    tooLarge: 'v.dim_max',
  })
  return z.object({
    packaging: z.string().min(1, { message: 'v.packaging' }),
    quantity: quantityField,
    length: dim('length'),
    width: dim('width'),
    height: dim('height'),
    weight: decimalString({ maxDecimals: LIMITS.weight.maxDecimals, required: 'v.weight_required', positive: 'v.weight_required', tooManyDecimals: 'v.weight_decimals' }),
    stackable: z.boolean(),
    thisSideUp: z.boolean(),
  }).superRefine((l, ctx) => {
    if (!serviceLimits?.maxWeightKg) return
    const w = parseDecimalInput(l.weight)
    if (w.ok && Number(w.value) > Number(serviceLimits.maxWeightKg)) {
      ctx.addIssue({ code: 'custom', path: ['weight'], message: 'v.weight_service_max' })
    }
  })
}

export function makePackagesSchema(opts = {}) {
  return z.object({
    dimUnit: z.enum(['cm', 'in']),
    weightUnit: z.enum(['kg', 'lb']),
    weightMode: z.enum(['piece', 'line']),
    lines: z.array(makePackageLineSchema(opts)).min(1, { message: 'v.lines_min' }),
  })
}

export const goodsSchema = z.object({
  description: z.string().trim().min(3, { message: 'v.description' }).max(LIMITS.text.description, { message: 'v.too_long' }),
  hsCode: hsField,
  originCountry: z.string().min(2, { message: 'v.country' }),
  value: z.string().optional(),
  currency: z.string().min(3),
  condition: z.enum(['new', 'used', 'personal']),
  dangerous: z.boolean(),
  dg: z.object({
    unNumber: z.string().optional(),
    dgClass: z.string().optional(),
    packingGroup: z.string().optional(),
    netQuantity: z.string().optional(),
  }).optional(),
  lithium: z.boolean(),
  temperatureControlled: z.boolean(),
  tempMin: z.string().optional(),
  tempMax: z.string().optional(),
  fragile: z.boolean(),
  oversized: z.boolean(),
  insurance: z.boolean(),
})

/** Rules that need the route (international) or several fields at once. */
export function refineGoods(g, ctx, { international }) {
  if (g.dangerous) {
    const un = unField.safeParse(g.dg?.unNumber ?? '')
    if (!un.success) ctx.addIssue({ code: 'custom', path: ['dg', 'unNumber'], message: 'v.un' })
    if (!g.dg?.dgClass) ctx.addIssue({ code: 'custom', path: ['dg', 'dgClass'], message: 'v.dg_class' })
    if (!g.dg?.netQuantity) ctx.addIssue({ code: 'custom', path: ['dg', 'netQuantity'], message: 'v.dg_net' })
  }
  if (g.temperatureControlled) {
    const min = Number(String(g.tempMin ?? '').replace(',', '.'))
    const max = Number(String(g.tempMax ?? '').replace(',', '.'))
    const lo = LIMITS.temperature.min
    const hi = LIMITS.temperature.max
    if (g.tempMin === '' || g.tempMin === undefined || Number.isNaN(min) || min < lo || min > hi) ctx.addIssue({ code: 'custom', path: ['tempMin'], message: 'v.temp_range' })
    else if (g.tempMax === '' || g.tempMax === undefined || Number.isNaN(max) || max < lo || max > hi) ctx.addIssue({ code: 'custom', path: ['tempMax'], message: 'v.temp_range' })
    else if (!(min < max)) ctx.addIssue({ code: 'custom', path: ['tempMax'], message: 'v.temp_order' })
  }
  const valueRequired = g.insurance || international
  if (g.value || valueRequired) {
    const p = parseDecimalInput(g.value ?? '')
    const decimals = CURRENCY_DECIMALS[g.currency] ?? 2
    if (!p.ok) ctx.addIssue({ code: 'custom', path: ['value'], message: p.reason === 'ambiguous' ? 'v.ambiguous_decimal' : 'v.value_required' })
    else if (!(Number(p.value) > 0)) ctx.addIssue({ code: 'custom', path: ['value'], message: 'v.value_required' })
    else if (decimalPlaces(p.value) > decimals) ctx.addIssue({ code: 'custom', path: ['value'], message: 'v.value_decimals' })
  }
}

export function makeGoodsSchema({ international = true } = {}) {
  return goodsSchema.superRefine((g, ctx) => refineGoods(g, ctx, { international }))
}

export const partySchema = z.object({
  kind: z.enum(['business', 'individual']),
  company: z.string().optional(),
  contact: z.string().trim().min(2, { message: 'v.name' }).max(LIMITS.text.name),
  phone: phoneField,
  email: emailField,
  street: z.string().trim().min(3, { message: 'v.street' }).max(LIMITS.text.address),
  city: z.string().trim().min(2, { message: 'v.city' }),
  postalCode: z.string().trim(),
  country: z.string().refine((c) => COUNTRIES.includes(c), { message: 'v.country' }),
  taxNumber: z.string().optional(),
  eori: eoriField,
}).superRefine((p, ctx) => {
  if (!isValidPostalCode(p.postalCode, p.country)) {
    ctx.addIssue({ code: 'custom', path: ['postalCode'], message: p.country === 'AL' ? 'v.postal_al' : p.country === 'XK' ? 'v.postal_xk' : 'v.postal' })
  }
  if (p.kind === 'business') {
    if (!p.company || p.company.trim().length < 2) ctx.addIssue({ code: 'custom', path: ['company'], message: 'v.company' })
    if (!taxNumberValid(p.taxNumber, p.country)) ctx.addIssue({ code: 'custom', path: ['taxNumber'], message: p.country === 'AL' ? 'v.nipt' : p.country === 'XK' ? 'v.nui' : 'v.tax' })
  }
})

export const notifySchema = z.object({
  contact: z.string().trim().min(2, { message: 'v.name' }),
  phone: optionalPhoneField,
  email: emailField,
})

export const partiesSchema = z.object({
  sender: partySchema,
  receiver: partySchema,
  notifyEnabled: z.boolean(),
  notify: z.any().optional(),
  documents: filesSchema,
}).superRefine((p, ctx) => {
  if (p.notifyEnabled) {
    const r = notifySchema.safeParse(p.notify ?? {})
    if (!r.success) for (const issue of r.error.issues) ctx.addIssue({ ...issue, code: 'custom', path: ['notify', ...issue.path] })
  }
})

export const reviewSchema = z.object({
  confirmCorrect: z.literal(true, { error: 'v.confirm_correct' }),
  confirmNoProhibited: z.literal(true, { error: 'v.confirm_prohibited' }),
})

export const STEPS = ['route', 'packages', 'goods', 'parties', 'review']

/** One schema per step, plus the full schema on submit. */
export function makeStepSchemas(values = {}, opts = {}) {
  const r = values.route ?? {}
  const international = Boolean(r.origin && r.destination && r.origin.country !== r.destination.country)
  const limitsKey = r.mode && r.service ? `${r.mode}-${r.service}` : null
  const serviceLimits = limitsKey ? SERVICE_LIMITS[limitsKey] : null
  return {
    route: z.object({ route: makeRouteSchema(opts) }),
    packages: z.object({ packages: makePackagesSchema({ serviceLimits }) }),
    goods: z.object({ goods: makeGoodsSchema({ international }) }),
    parties: z.object({ parties: partiesSchema }),
    review: z.object({ review: reviewSchema }),
  }
}

export function makeFullSchema(values, opts) {
  const s = makeStepSchemas(values, opts)
  return s.route.merge(s.packages).merge(s.goods).merge(s.parties).merge(s.review)
}
