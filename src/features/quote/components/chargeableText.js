import { formatNumber } from '@/lib/format'
import { str } from '@/features/quote/engine/decimal'

/** Large chargeable figure plus the quantity that won. */
export function chargeableText(result, t) {
  const c = result.chargeable
  if (c.method === 'per_unit') return result.fit?.suggested ? t(`units.${result.fit.suggested}`) : t('result.noUnit')
  if (c.unit === 'rt') return `${formatNumber(str(c.value), { max: 3 })} RT`
  return `${formatNumber(str(c.value), { min: c.method === 'volumetric' ? 1 : 0, max: 1 })} kg`
}
