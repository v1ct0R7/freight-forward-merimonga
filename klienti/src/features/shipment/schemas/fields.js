import { z } from 'zod'
import { parsePhoneNumberFromString } from 'libphonenumber-js/min'
import { parseDecimalInput, decimalPlaces } from '@/lib/units'
import { LIMITS, COUNTRY_TIME_ZONES } from './constants'
import * as ids from '@/lib/identifiers'

/** Messages are translation keys under "v.", rendered by <FieldError>. */

/**
 * A decimal typed by the user, kept as the typed string.
 * Accepts "12,5" and "12.5". Rejects ambiguous "1.234,5".
 */
export function decimalString({ maxDecimals, max, required = 'v.required', format = 'v.number', positive = 'v.positive', tooManyDecimals, tooLarge }) {
  return z.string({ error: required }).superRefine((raw, ctx) => {
    const p = parseDecimalInput(raw)
    if (!p.ok) {
      const message = p.reason === 'empty' ? required : p.reason === 'ambiguous' ? 'v.ambiguous_decimal' : format
      ctx.addIssue({ code: 'custom', message })
      return
    }
    const n = Number(p.value)
    if (!(n > 0)) ctx.addIssue({ code: 'custom', message: positive })
    else if (decimalPlaces(p.value) > maxDecimals) ctx.addIssue({ code: 'custom', message: tooManyDecimals })
    else if (max !== undefined && n > max) ctx.addIssue({ code: 'custom', message: tooLarge })
  })
}

export const quantityField = z.union([z.string(), z.number()]).superRefine((raw, ctx) => {
  const s = String(raw).trim()
  if (s === '') return ctx.addIssue({ code: 'custom', message: 'v.quantity' })
  if (!/^\d+$/.test(s)) return ctx.addIssue({ code: 'custom', message: 'v.quantity_whole' })
  const n = Number(s)
  if (n < LIMITS.quantity.min || n > LIMITS.quantity.max) ctx.addIssue({ code: 'custom', message: 'v.quantity_range' })
})

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const emailField = z
  .string({ error: 'v.email_required' })
  .trim()
  .min(1, { message: 'v.email_required' })
  .max(LIMITS.email.max, { message: 'v.email_long' })
  .refine((v) => EMAIL_RE.test(v), { message: 'v.email' })

/** Phone stored as E.164. Default country AL, works with +383 (Kosovo). */
export function toE164(raw, defaultCountry = 'AL') {
  const p = parsePhoneNumberFromString(String(raw ?? ''), defaultCountry)
  return p && p.isValid() ? p.number : null
}
export const phoneField = z
  .string({ error: 'v.phone_required' })
  .trim()
  .min(1, { message: 'v.phone_required' })
  .refine((v) => toE164(v) !== null, { message: 'v.phone' })
  .transform((v) => toE164(v))

export const optionalPhoneField = z
  .string()
  .trim()
  .optional()
  .refine((v) => !v || toE164(v) !== null, { message: 'v.phone' })
  .transform((v) => (v ? toE164(v) : ''))

export const niptField = z.string().refine(ids.isValidNipt, { message: 'v.nipt' }).transform(ids.normalizeNipt)
export const eoriField = z
  .string()
  .optional()
  .refine((v) => !v || ids.isValidEori(v), { message: 'v.eori' })
  .transform((v) => (v ? ids.normalizeEori(v) : ''))
export const hsField = z
  .string()
  .optional()
  .refine((v) => !v || ids.isValidHs(v), { message: 'v.hs' })
  .transform((v) => (v ? ids.normalizeHs(v) : ''))
export const unField = z.string().refine(ids.isValidUn, { message: 'v.un' }).transform(ids.normalizeUn)
export const containerNumberField = z.string().refine(ids.isValidContainerNumber, { message: 'v.container' })
export const awbField = z.string().refine(ids.isValidAwb, { message: 'v.awb' })

/** Business tax number: NIPT for Albania, NUI for Kosovo, free text elsewhere. */
export function taxNumberValid(value, country) {
  if (!value) return false
  if (country === 'AL') return ids.isValidNipt(value)
  if (country === 'XK') return ids.isValidNui(value)
  return String(value).trim().length >= 4
}

/** Today's date (yyyy-mm-dd) in a time zone. `now` is passed in for testing. */
export function todayInZone(timeZone, now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}
export function zoneForCountry(country) {
  return COUNTRY_TIME_ZONES[country] ?? Intl.DateTimeFormat().resolvedOptions().timeZone
}
export function isWeekend(isoDate) {
  const d = new Date(`${isoDate}T12:00:00Z`).getUTCDay()
  return d === 0 || d === 6
}

/** Files: PDF, JPG or PNG by extension and by sniffed content type, ≤ 10 MB, ≤ 10 files. */
export const fileMetaSchema = z.object({
  id: z.string().optional(), // finds the file again when the form is sent
  name: z.string(),
  size: z.number(),
  type: z.string(),
  sniffed: z.string().nullable(),
  kind: z.string(),
}).superRefine((f, ctx) => {
  const ext = f.name.split('.').pop()?.toLowerCase() ?? ''
  if (!LIMITS.files.extensions.includes(ext) || !LIMITS.files.types.includes(f.sniffed ?? '')) {
    ctx.addIssue({ code: 'custom', message: 'v.file_type' })
  } else if (f.size > LIMITS.files.maxBytes) {
    ctx.addIssue({ code: 'custom', message: 'v.file_size' })
  }
})
export const filesSchema = z.array(fileMetaSchema).max(LIMITS.files.maxCount, { message: 'v.file_count' })

/** Reads the first bytes to find the real content type. */
export async function sniffFileType(file) {
  const buf = new Uint8Array(await file.slice(0, 8).arrayBuffer())
  if (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46) return 'application/pdf'
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png'
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg'
  return null
}
