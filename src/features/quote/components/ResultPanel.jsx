import { useTranslation } from 'react-i18next'
import { Calculator, Info, Box } from 'lucide-react'
import { Notch } from '@/components/Notch'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/shadcn/dialog'
import { Button } from '@/components/shadcn/button'
import { Working } from './Working'
import { chargeableText } from './chargeableText'
import { formatNumber, formatMoney, formatUnit } from '@/lib/format'
import { str } from '@/features/quote/engine/decimal'
import { cn } from '@/lib/utils'

const KG = (v) => formatUnit(str(v), 'kg', { max: 2 })

function Row({ label, value, strong }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/12 py-2 last:border-0">
      <dt className="text-[14px] text-white/80">{label}</dt>
      <dd className={cn('m-0 font-mono text-[14px] num', strong && 'text-white')}>{value}</dd>
    </div>
  )
}

function Breakdown({ result, t }) {
  const { totals, chargeable } = result
  return (
    <dl className="mt-2">
      <Row label={t('result.pieces')} value={formatNumber(str(totals.pieces))} />
      <Row label={t('result.gross')} value={KG(totals.grossKg)} />
      <Row label={t('result.volume')} value={formatUnit(str(totals.volumeM3), 'm3', { max: 3 })} />
      {chargeable.method === 'road' && <Row label={t('result.ldm')} value={formatUnit(str(chargeable.ldm), 'ldm', { max: 2 })} />}
      {chargeable.method === 'volumetric' && <Row label={t('result.volumetric')} value={KG(chargeable.candidates.volumetric)} />}
      {chargeable.method === 'road' && <Row label={t('result.volumeWeight')} value={KG(chargeable.candidates.volumeKg)} />}
      {chargeable.method === 'road' && <Row label={t('result.ldmWeight')} value={KG(chargeable.candidates.ldmKg)} />}
      {chargeable.method === 'revenue_ton' && <Row label={t('result.weightTons')} value={`${formatNumber(str(chargeable.candidates.weightTons), { max: 3 })} t`} />}
    </dl>
  )
}

function FitChecks({ result, t }) {
  const fit = result.fit
  if (!fit) return null
  return (
    <div className="mt-3 grid gap-2 text-[14px]">
      <ul className="grid gap-1">
        {fit.evaluated.map((e) => (
          <li key={e.unitId} className="flex items-center justify-between gap-3">
            <span>{t(`units.${e.unitId}`)}</span>
            <span className="font-mono text-[12px]">
              {['door', 'weight', 'volume'].map((k) => `${t(`result.check.${k}`)} ${e.checks[k] ? '✓' : '✗'}`).join(' · ')}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-white/80">{t('result.fitDisclaimer')}</p>
    </div>
  )
}

/**
 * Sticky notched result panel in dark nardo. Recalculates as the user types (after the
 * debounce), and announces changes politely to screen readers.
 */
export function ResultPanel({ estimate, price, className, compact = false }) {
  const { t } = useTranslation()
  const single = estimate && !estimate.recommend ? estimate.results[0] : null
  // The live region text follows the (debounced) estimate; screen readers announce changes politely.
  const announce = single ? t('result.announce', { value: chargeableText(single, t), reason: t(`result.basis.${single.chargeable.basis}`) }) : ''

  return (
    <Notch variant="panel" fill="var(--color-nardo-deep)" className={cn('dark text-white', className)} contentClassName="p-5 sm:p-6">
      <div aria-live="polite" aria-atomic="true" className="sr-only">{announce}</div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-eyebrow text-white/80">{t('result.title')}</h2>
        <span className="text-eyebrow text-white/80">{t('result.instant')}</span>
      </div>

      {!estimate && (
        <div className="mt-6 grid gap-3">
          <Box aria-hidden className="size-8 text-white/60" />
          <p className="text-[15px] text-white/85">{t('result.empty')}</p>
        </div>
      )}

      {estimate?.recommend && (
        <div className="mt-4 grid gap-3">
          <p className="text-[15px] text-white/85">{t('result.recommendIntro')}</p>
          <ul className="grid gap-2">
            {estimate.results.map((r) => (
              <li key={r.mode} className="flex items-baseline justify-between rounded-[6px] bg-white/8 px-3 py-2">
                <span>{t(`modes.${r.mode}`)} · {t(`services.${r.service}`)}</span>
                <span className="font-mono text-[15px] num">{chargeableText(r, t)}</span>
              </li>
            ))}
          </ul>
          <p className="text-[14px] text-white/80">{t('result.recommendNote')}</p>
        </div>
      )}

      {single && (
        <>
          <div className="mt-4">
            <p className="text-[14px] text-white/80">{single.chargeable.method === 'per_unit' ? t('result.suggestedUnit') : t('result.chargeable')}</p>
            <p className="mt-1 text-[clamp(2.4rem,4vw,3.4rem)] leading-none tracking-[-0.03em] num" data-testid="chargeable">{chargeableText(single, t)}</p>
            {single.chargeable.method !== 'per_unit' && (
              <p className="mt-3 flex gap-2 text-[15px] text-white/90">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-signal" />
                <span>{t(`result.reason.${single.chargeable.method}.${single.chargeable.basis}`)}</span>
              </p>
            )}
          </div>
          {!compact && <Breakdown result={single} t={t} />}
          {!compact && <FitChecks result={single} t={t} />}
          {!compact && single.chargeable.method !== 'per_unit' && (
            <Dialog>
              <DialogTrigger asChild>
                <Button type="button" variant="light" size="sm" className="mt-4"><Calculator aria-hidden />{t('result.how')}</Button>
              </DialogTrigger>
              <DialogContent className="max-w-xl">
                <DialogHeader>
                  <DialogTitle>{t('result.how')}</DialogTitle>
                  <DialogDescription>{t('result.howIntro')}</DialogDescription>
                </DialogHeader>
                <Working steps={[...single.totals.steps, ...single.chargeable.steps]} />
              </DialogContent>
            </Dialog>
          )}
          {!compact && <PriceLines price={price} t={t} />}
        </>
      )}
    </Notch>
  )
}

function PriceLines({ price, t }) {
  if (!price) return null
  if (price.status !== 'priced') {
    return (
      <div className="mt-5 rounded-[6px] bg-white/8 p-3 text-[14px]">
        <p className="font-medium">{t('result.onRequest')}</p>
        <p className="mt-1 text-white/80">{t('result.onRequestBody')}</p>
      </div>
    )
  }
  return (
    <div className="mt-5 border-t border-white/15 pt-4">
      <h3 className="text-eyebrow text-white/80">{t('result.priceTitle')}</h3>
      <dl className="mt-2">
        {price.lines.map((l) => (
          <Row key={l.id} label={t(`quote.lines.${l.labelKey ?? l.id}`)} value={formatMoney(str(l.amount), price.currency)} />
        ))}
        <Row label={t('result.estimatedTotal')} value={formatMoney(str(price.total), price.currency)} strong />
      </dl>
      <p className="mt-2 text-[13px] text-white/80">{t('result.priceNote')}</p>
    </div>
  )
}
