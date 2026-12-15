import { useTranslation } from 'react-i18next'
import { formatNumber } from '@/lib/format'

const UNIT = { kg: 'kg', m3: 'm³', cm3: 'cm³', rt: 'RT', ldm: 'LDM', money: '' }

/** Renders engine steps as formulas filled with the customer's own numbers. */
export function Working({ steps }) {
  const { t } = useTranslation()
  const f = (v) => (/^-?\d+(\.\d+)?$/.test(String(v)) ? formatNumber(v, { max: 6 }) : v)
  return (
    <ol className="grid gap-3">
      {steps.map((s, i) => {
        const values = Object.fromEntries(Object.entries(s.values).map(([k, v]) => [k, f(v)]))
        return (
          <li key={i} className="grid gap-1 rounded-[6px] bg-fog p-3">
            <span className="text-[14px] text-nardo-deep">{t(`working.${s.id}.label`, values)}</span>
            <span className="font-mono text-[13px] break-words text-ink num">
              {t(`working.${s.id}.formula`, values)} = <strong className="font-semibold">{f(s.result)} {UNIT[s.unit] ?? ''}</strong>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
