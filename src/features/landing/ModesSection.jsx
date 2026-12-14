import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import { Notch } from '@/components/Notch'
import { Button } from '@/components/shadcn/button'
import { LANES } from '@/config/lanes'
import { useSession } from '@/features/auth/session'
import { countryName } from '@/lib/format'
import { Still } from './Still'
import { wizardLink } from './links'

const MODES = ['road', 'sea', 'air']

/** Light section that slides over the hero through the notch: headline, lanes grid, three mode cards. */
export function ModesSection() {
  const { t } = useTranslation()
  const { user } = useSession()
  return (
    <section id="menyrat" data-nav-theme="light" className="relative z-[2] bg-fog" aria-labelledby="modes-title">
      <Notch direction="up" fill="var(--color-fog)" />
      <div className="mx-auto max-w-[1360px] px-5 pt-20 pb-24 sm:px-10 lg:pt-32 lg:pb-36">
        <h2 id="modes-title" className="mx-auto max-w-[13em] text-center text-section text-balance">{t('landing.modes.title')}</h2>

        {LANES.length > 0 && (
          <div className="mt-14">
            <h3 className="text-eyebrow text-center text-nardo-deep">{t('landing.modes.lanes')}</h3>
            <ul className="mt-5 grid grid-cols-2 border-t border-l border-mist sm:grid-cols-4 lg:grid-cols-6">
              {LANES.map((l, i) => (
                <li key={l.id} className="lane-cell border-r border-b border-mist p-4 font-mono text-[12px]" style={{ animationDelay: `${(i % 7) * 0.6}s` }}>
                  <span className="block">{countryName(l.from)} → {countryName(l.to)}</span>
                  <span className="mt-1 block text-nardo-deep">{l.modes.map((m) => t(`modes.${m}`)).join(' · ')}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ul className="mt-14 grid gap-5 md:grid-cols-3 lg:mt-24">
          {MODES.map((m) => (
            <li key={m}>
              <article className="group flex h-full flex-col rounded-[10px] border border-mist bg-white p-5" aria-labelledby={`mode-${m}`}>
                <p className="text-eyebrow text-nardo-deep">{t(`landing.modes.cards.${m}.label`)}</p>
                <h3 id={`mode-${m}`} className="mt-3 text-title">{t(`landing.modes.cards.${m}.title`)}</h3>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-nardo-deep">{t(`landing.modes.cards.${m}.body`)}</p>
                <div className="relative mt-6 aspect-[4/3] overflow-hidden rounded-[6px] bg-graphite">
                  <Still name={`card-${m}`} width={960} height={720} className="absolute inset-0 h-full w-full" />
                  <Still name={`card-${m}-wire`} width={960} height={720} className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none" />
                </div>
                <Button asChild variant="dark" size="lg" className="mt-5 w-full justify-between">
                  <Link to={wizardLink(user, m)}>{t(`landing.modes.cards.${m}.cta`)}<ArrowRight aria-hidden /></Link>
                </Button>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
