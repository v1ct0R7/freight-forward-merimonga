import { useTranslation } from 'react-i18next'
import { incotermPayers } from '@/features/quote/engine/incoterms'
import { INCOTERM_STAGES } from '@/features/quote/config/incoterms'
import { cn } from '@/lib/utils'

/** Who pays for each stage under the chosen Incoterm. */
export function IncotermTable({ code, className }) {
  const { t } = useTranslation()
  const payers = incotermPayers(code)
  if (!payers) return null
  return (
    <table className={cn('w-full text-[14px]', className)}>
      <caption className="sr-only">{t('wizard.route.whoPays', { code })}</caption>
      <thead>
        <tr className="border-b border-mist">
          <th scope="col" className="py-2 text-left text-eyebrow font-normal text-nardo-deep">{t('wizard.route.stage')}</th>
          <th scope="col" className="py-2 text-left text-eyebrow font-normal text-nardo-deep">{t('wizard.route.pays')}</th>
        </tr>
      </thead>
      <tbody>
        {INCOTERM_STAGES.map((s) => (
          <tr key={s} className="border-b border-mist last:border-0">
            <th scope="row" className="py-1.5 text-left font-normal">{t(`incoterms.stages.${s}`)}</th>
            <td className="py-1.5">
              <span className={cn('inline-flex items-center gap-1.5', payers[s] === 'seller' ? 'text-ink' : 'text-nardo-deep')}>
                <span aria-hidden className={cn('size-2 rounded-full', payers[s] === 'seller' ? 'bg-ink' : 'border border-nardo-deep')} />
                {t(`common.${payers[s]}`)}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
