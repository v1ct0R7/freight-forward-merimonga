import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import { Notch } from '@/components/Notch'
import { Button } from '@/components/shadcn/button'
import { IsoBox } from '@/features/shipment/fields/IsoBox'
import { Skeleton } from '@/components/shadcn/skeleton'
import { useSession } from '@/features/auth/session'
import { formatNumber } from '@/lib/format'
import { wizardProps } from './links'

/** The worked example of section 6.5. Every number comes from the calculation engine. */
const EXAMPLE = {
  route: { mode: 'air', service: 'standard' },
  packages: {
    dimUnit: 'cm',
    weightUnit: 'kg',
    weightMode: 'piece',
    lines: [{ quantity: '2', length: '60', width: '40', height: '40', weight: '10', stackable: true, thisSideUp: false }],
  },
}

export function CalculatorPreview() {
  const { t } = useTranslation()
  const { user } = useSession()
  const [air, setAir] = useState(null)

  // The engine (decimal.js) loads in its own chunk, after first paint.
  useEffect(() => {
    let alive = true
    import('@/features/quote/compute').then(({ estimateFor }) => {
      if (alive) setAir(estimateFor(EXAMPLE).results[0])
    })
    return () => { alive = false }
  }, [])

  const kg = (v) => formatNumber(v, { max: 2 })
  const real = air ? kg(air.totals.grossKg) : null
  const volumetric = air ? kg(air.chargeable.candidates.volumetric) : null
  const chargeable = air ? kg(air.chargeable.value) : null
  const step = air?.chargeable.steps[0].values
  const wait = <Skeleton className="inline-block h-5 w-16 bg-white/15 align-middle" />

  return (
    <section data-nav-theme="light" className="bg-fog" aria-labelledby="calc-title">
      <div className="mx-auto max-w-[1360px] px-5 pb-24 sm:px-10 lg:pb-36">
        <h2 id="calc-title" className="mx-auto max-w-[12em] text-center text-section text-balance">{t('landing.calc.title')}</h2>
        <div className="mt-14 grid items-stretch gap-6 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex flex-col rounded-[20px] border border-mist bg-white p-6 sm:p-8">
            <span className="inline-flex w-fit items-center rounded-[4px] bg-ink px-2 py-1 font-mono text-[11px] tracking-[0.06em] text-white uppercase">{t('landing.calc.example')}</span>
            <p className="mt-5 text-title">{t('landing.calc.intro')}</p>
            <p className="mt-2 font-mono text-[13px] text-nardo-deep">{t('landing.calc.boxes')}</p>
            <div className="mt-6 flex flex-1 items-center justify-center">
              <IsoBox length="60" width="40" height="40" size={240} className="w-full max-w-[380px]" />
            </div>
          </div>

          <Notch variant="panel" fill="var(--color-ink)" className="dark text-white" contentClassName="flex h-full flex-col p-6 sm:p-8">
            <dl className="grid gap-0">
              <div className="flex items-baseline justify-between gap-4 border-b border-white/15 py-3">
                <dt className="text-white/80">{t('landing.calc.real')}</dt>
                <dd className="font-mono text-lg num" data-testid="calc-real">{air ? `${real} kg` : wait}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-white/15 py-3">
                <dt className="text-white/80">{t('landing.calc.volumetric')}</dt>
                <dd className="font-mono text-lg num" data-testid="calc-volumetric">{air ? `${volumetric} kg` : wait}</dd>
              </div>
            </dl>
            <p className="mt-3 min-h-[1.2em] font-mono text-[12px] text-white/70 num">
              {air && t('landing.calc.formula', { cm3: formatNumber(step.cm3), divisor: formatNumber(step.divisor), volumetric })}
            </p>
            <p className="mt-8 text-eyebrow text-white/80">{t('landing.calc.chargeable')}</p>
            <p className="mt-2 text-[clamp(3.5rem,8vw,6rem)] leading-none tracking-[-0.04em] num" data-testid="calc-chargeable">{air ? `${chargeable} kg` : '—'}</p>
            <p className="mt-5 min-h-[3em] max-w-[36em] text-[15px] leading-relaxed text-white/90">{air && t('landing.calc.why', { chargeable, real })}</p>
            <p className="mt-2 text-[14px] text-white/70">{t('landing.calc.noPrice')}</p>
            <div className="mt-auto pt-8">
              <Button asChild size="lg" className="w-full justify-between sm:w-auto">
                <Link {...wizardProps(user, 'air')}>{user ? t('landing.calc.ctaUser') : t('landing.calc.cta')}<ArrowRight aria-hidden /></Link>
              </Button>
            </div>
          </Notch>
        </div>
      </div>
    </section>
  )
}
