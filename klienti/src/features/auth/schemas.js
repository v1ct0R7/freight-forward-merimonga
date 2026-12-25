import { z } from 'zod'
import { emailField, phoneField, niptField, eoriField, taxNumberValid } from '@/features/shipment/schemas/fields'
import { LIMITS } from '@/features/shipment/schemas/constants'

/**
 * Password: at least 12 characters, paste allowed, no forced symbol rules.
 * Must not contain the email's local part or the company name.
 */
export function passwordProblems(password, { email = '', company = '' } = {}) {
  const p = String(password ?? '')
  const lower = p.toLowerCase()
  if (p.length < LIMITS.password.min) return 'v.password_short'
  // counted in bytes, like bcrypt on the server (ë and ç take two)
  if (new TextEncoder().encode(p).length > LIMITS.password.max) return 'v.password_long'
  const local = String(email).split('@')[0].toLowerCase()
  if (local.length >= 3 && lower.includes(local)) return 'v.password_email'
  const co = String(company).toLowerCase().replace(/\s+/g, '')
  if (co.length >= 3 && lower.replace(/\s+/g, '').includes(co)) return 'v.password_company'
  return null
}

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, { message: 'v.password_required' }),
  remember: z.boolean(),
})

export const forgotSchema = z.object({ email: emailField })

export const registerAccountSchema = z.object({
  accountType: z.enum(['individual', 'business'], { error: 'v.account_type' }),
  name: z.string().trim().min(2, { message: 'v.name' }).max(LIMITS.text.name),
  email: emailField,
  phone: phoneField,
  password: z.string(),
  terms: z.literal(true, { error: 'v.terms' }),
  marketing: z.boolean(),
}).superRefine((v, ctx) => {
  const problem = passwordProblems(v.password, { email: v.email })
  if (problem) ctx.addIssue({ code: 'custom', path: ['password'], message: problem })
})

export const registerBusinessSchema = z.object({
  company: z.string().trim().min(2, { message: 'v.company' }),
  country: z.string().min(2, { message: 'v.country' }),
  taxNumber: z.string(),
  eori: eoriField,
}).superRefine((v, ctx) => {
  if (!taxNumberValid(v.taxNumber, v.country)) {
    ctx.addIssue({ code: 'custom', path: ['taxNumber'], message: v.country === 'AL' ? 'v.nipt' : v.country === 'XK' ? 'v.nui' : 'v.tax' })
  }
})

export const resetPasswordSchema = z.object({
  password: z.string(),
  confirm: z.string(),
}).superRefine((v, ctx) => {
  const problem = passwordProblems(v.password)
  if (problem) ctx.addIssue({ code: 'custom', path: ['password'], message: problem })
  else if (v.password !== v.confirm) ctx.addIssue({ code: 'custom', path: ['confirm'], message: 'v.password_match' })
})

export { niptField }
