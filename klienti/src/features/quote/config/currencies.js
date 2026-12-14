/** Currency decimals used for rounding quote lines (ISO 4217 minor units). */
export const CURRENCY_DECIMALS = { EUR: 2, USD: 2, GBP: 2, CHF: 2, ALL: 2, MKD: 2, RSD: 2, TRY: 2 }
export const QUOTE_CURRENCIES = ['EUR', 'USD', 'ALL']
export function currencyDecimals(code) {
  return CURRENCY_DECIMALS[code] ?? 2
}
