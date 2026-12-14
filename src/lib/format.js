import i18n from 'i18next'

/** All dates, numbers and money go through Intl. Default locale sq-AL. */
export function locale() {
  return i18n.language === 'en' ? 'en-GB' : 'sq-AL'
}

export function formatNumber(value, { min = 0, max = 3, ...rest } = {}) {
  if (value === null || value === undefined || value === '') return '—'
  return new Intl.NumberFormat(locale(), { minimumFractionDigits: min, maximumFractionDigits: max, ...rest }).format(Number(value))
}

/** Money from a decimal string. Display only; arithmetic stays in decimal.js. */
export function formatMoney(value, currency, { decimals = 2 } = {}) {
  if (value === null || value === undefined) return '—'
  return new Intl.NumberFormat(locale(), { style: 'currency', currency, minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(Number(value))
}

export function formatUnit(value, unit, opts) {
  const n = formatNumber(value, opts)
  const units = { kg: 'kg', m3: 'm³', cm3: 'cm³', rt: 'RT', ldm: 'LDM', cm: 'cm', lb: 'lb', in: 'in', km: 'km' }
  return `${n} ${units[unit] ?? unit}`
}

export function formatDate(value, opts = { dateStyle: 'medium' }) {
  if (!value) return '—'
  const d = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00`) : new Date(value)
  return new Intl.DateTimeFormat(locale(), opts).format(d)
}

/** Date and time in a given zone, with the zone name shown. */
export function formatDateTime(value, timeZone) {
  if (!value) return '—'
  return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone, timeZoneName: 'short' }).format(new Date(value))
}

export function formatRelative(value, now = Date.now()) {
  const diffMin = Math.round((new Date(value).getTime() - now) / 60000)
  const rtf = new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' })
  if (Math.abs(diffMin) < 60) return rtf.format(diffMin, 'minute')
  const diffH = Math.round(diffMin / 60)
  if (Math.abs(diffH) < 48) return rtf.format(diffH, 'hour')
  return rtf.format(Math.round(diffH / 24), 'day')
}

export function countryName(code) {
  try {
    return new Intl.DisplayNames([locale()], { type: 'region' }).of(code === 'XK' ? 'XK' : code) ?? code
  } catch {
    return code
  }
}
