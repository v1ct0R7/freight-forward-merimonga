/** Identifier checks shared by forms and the backend. Pure functions, no dependencies. */

const strip = (s) => String(s ?? '').replace(/[\s.]/g, '')

/** NIPT (Albania): letter, 8 digits, letter, after uppercasing and removing spaces. */
export function normalizeNipt(v) {
  return String(v ?? '').toUpperCase().replace(/\s/g, '')
}
export function isValidNipt(v) {
  return /^[A-Z]\d{8}[A-Z]$/.test(normalizeNipt(v))
}

/** NUI (Kosovo business number): 9 digits. Assumption: confirm with the company. */
export function isValidNui(v) {
  return /^\d{9}$/.test(String(v ?? '').replace(/\s/g, ''))
}

/** EORI: 2-letter country code and up to 15 characters. */
export function normalizeEori(v) {
  return String(v ?? '').toUpperCase().replace(/\s/g, '')
}
export function isValidEori(v) {
  return /^[A-Z]{2}[A-Z0-9]{1,15}$/.test(normalizeEori(v))
}

/** HS code: 6, 8 or 10 digits, dots and spaces removed. */
export function normalizeHs(v) {
  return strip(v)
}
export function isValidHs(v) {
  return /^(\d{6}|\d{8}|\d{10})$/.test(normalizeHs(v))
}

/** UN number: exactly 4 digits (an optional "UN" prefix is ignored). */
export function normalizeUn(v) {
  return String(v ?? '').toUpperCase().replace(/^UN/, '').replace(/\s/g, '')
}
export function isValidUn(v) {
  return /^\d{4}$/.test(normalizeUn(v))
}

/** ISO 6346 container number with check digit. */
const ISO6346_LETTERS = (() => {
  const map = {}
  let value = 10
  for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
    if (value % 11 === 0) value += 1
    map[ch] = value
    value += 1
  }
  return map
})()

export function iso6346CheckDigit(first10) {
  let sum = 0
  for (let i = 0; i < 10; i += 1) {
    const ch = first10[i]
    const v = /\d/.test(ch) ? Number(ch) : ISO6346_LETTERS[ch]
    sum += v * 2 ** i
  }
  return (sum % 11) % 10
}

export function isValidContainerNumber(v) {
  const s = String(v ?? '').toUpperCase().replace(/[\s-]/g, '')
  if (!/^[A-Z]{3}[UJZ]\d{7}$/.test(s)) return false
  return iso6346CheckDigit(s.slice(0, 10)) === Number(s[10])
}

/** Air waybill: 11 digits; the last digit equals the 7-digit serial modulo 7. */
export function isValidAwb(v) {
  const s = String(v ?? '').replace(/[\s-]/g, '')
  if (!/^\d{11}$/.test(s)) return false
  return Number(s.slice(3, 10)) % 7 === Number(s[10])
}

/** Postal codes: AL 4 digits, XK 5 digits, generic rule elsewhere. */
export function isValidPostalCode(v, country) {
  const s = String(v ?? '').trim()
  if (country === 'AL') return /^\d{4}$/.test(s)
  if (country === 'XK') return /^\d{5}$/.test(s)
  return /^[A-Za-z0-9][A-Za-z0-9 -]{1,9}$/.test(s)
}

/** Merimonga tracking numbers are shipment ids (DRG-YYYY-NNNNNN), plus container and AWB numbers. */
export function isTrackingNumber(v) {
  const s = String(v ?? '').trim().toUpperCase()
  return /^DRG-\d{4}-\d{6}$/.test(s) || isValidContainerNumber(s) || isValidAwb(s)
}
