import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMediaQuery, useMotionLibs, useMotionPrefs } from '@/lib/motion'
import { IsoBox } from '@/features/shipment/fields/IsoBox'
import { cn } from '@/lib/utils'
import { Still } from './Still'

const STEPS = ['1', '2', '3', '4']

function PackageMedia() {
  return (
    <div className="flex h-full items-center justify-center bg-white p-8">
      <IsoBox length="120" width="80" height="100" size={320} className="w-full max-w-[460px]" />
    </div>
  )
}

/** A sketch of a quote: the real structure, no invented amounts. */
function QuoteMedia() {
  const { t } = useTranslation()
  const row = (label, w) => (
    <div className="flex items-center justify-between gap-6 border-b border-white/12 py-4">
      <span className="text-[15px] text-white/90">{label}</span>
      <span aria-hidden className="h-2.5 rounded-full bg-white/25" style={{ width: w }} />
    </div>
  )
  return (
    <div className="flex h-full items-center justify-center bg-nardo p-8">
      <div className="w-full max-w-[420px] rounded-[10px] bg-ink p-6 text-white shadow-pop">
        <p className="text-eyebrow text-white/80">{t('landing.steps.quoteCard')}</p>
        <div className="mt-4">
          {row(t('landing.steps.quoteFreight'), 88)}
          {row(t('landing.steps.quoteSurcharges'), 56)}
          {row(t('landing.steps.quoteOptional'), 64)}
          <div className="flex items-center justify-between gap-6 border-b border-dashed border-white/25 py-4">
            <span className="text-[15px] text-white/80">{t('landing.steps.quoteTaxes')}</span>
            <span aria-hidden className="h-2.5 w-12 rounded-full bg-white/15" />
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between">
          <span aria-hidden className="h-6 w-28 rounded-[4px] bg-white/30" />
          <span aria-hidden className="h-10 w-32 rounded-[6px] bg-signal" />
        </div>
      </div>
    </div>
  )
}

function DockMedia({ wireRef }) {
  return (
    <div className="relative h-full bg-graphite">
      <Still name="step-dock" width={1080} height={1350} className="absolute inset-0 h-full w-full" />
      <div ref={wireRef} className="absolute inset-0 opacity-0">
        <Still name="step-dock-wire" width={1080} height={1350} className="h-full w-full" />
      </div>
    </div>
  )
}

function RouteMedia() {
  return (
    <div className="relative h-full bg-ink">
      <Still name="step-route" width={1080} height={1350} className="absolute inset-0 h-full w-full" />
    </div>
  )
}

function Media({ id, wireRef }) {
  if (id === '1') return <PackageMedia />
  if (id === '2') return <QuoteMedia />
  if (id === '3') return <DockMedia wireRef={wireRef} />
  return <RouteMedia />
}

/** "How your shipment moves": four numbered steps, text on the left, sticky media on the right. */
export function StepsSection() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { reduced } = useMotionPrefs()
  const desktop = useMediaQuery('(min-width: 1024px)')
  const sticky = desktop && !reduced
  const root = useRef(null)
  const items = useRef([])
  const wire = useRef(null)
  const [active, setActive] = useState(0)

  const m = useMotionLibs(!reduced)

  useEffect(() => {
    if (!m) return undefined
    const { gsap, ScrollTrigger, SplitText } = m
    const splits = []
    const ctx = gsap.context(() => {}, root)
    const wireEl = wire.current
    ctx.add(() => [...items.current].forEach((li, i) => {
      const split = SplitText.create(li.querySelectorAll('[data-split]'), { type: 'words,chars', aria: 'none', wordsClass: 'inline-block whitespace-nowrap' })
      splits.push(split)
      gsap.fromTo(split.chars, { opacity: 0.15 }, {
        opacity: 1,
        ease: 'none',
        stagger: 0.02,
        scrollTrigger: { trigger: li, start: 'top 80%', end: sticky ? 'center 45%' : 'bottom 70%', scrub: true },
      })
      if (sticky) {
        ScrollTrigger.create({
          trigger: li,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => { if (self.isActive) setActive(i) },
          onUpdate: (self) => {
            if (i === 2 && wireEl) wireEl.style.opacity = String(Math.min(1, Math.max(0, (self.progress - 0.25) * 2)))
          },
        })
      }
    }))
    return () => {
      ctx.revert()
      splits.forEach((s) => s.revert())
    }
  }, [m, sticky, lang])

  return (
    <section id="si-funksionon" ref={root} data-nav-theme="light" className="scroll-mt-24 bg-fog" aria-labelledby="steps-title">
      <div className="mx-auto max-w-[1360px] px-5 pb-24 sm:px-10 lg:pb-12">
        <h2 id="steps-title" className="mx-auto max-w-[12em] text-center text-section text-balance">{t('landing.steps.title')}</h2>
        <div className={cn('mt-14 lg:mt-8', sticky && 'grid grid-cols-2 gap-16')}>
          <ol className="grid gap-16 lg:gap-0">
            {STEPS.map((id, i) => (
              <li
                key={id}
                ref={(el) => { items.current[i] = el }}
                className={cn('grid content-center gap-6', sticky && 'min-h-[85dvh]')}
              >
                <div>
                  <p className="font-mono text-[13px] text-signal-deep" aria-hidden>{`0${id}`}</p>
                  <h3 className="mt-3 text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.02] tracking-[-0.03em]">
                    <span className="sr-only">{`${id}. ${t(`landing.steps.items.${id}.title`)}`}</span>
                    <span key={lang} aria-hidden data-split>{t(`landing.steps.items.${id}.title`)}</span>
                  </h3>
                  <p className="mt-5 max-w-[30em] text-lg leading-relaxed text-nardo-deep">
                    <span className="sr-only">{t(`landing.steps.items.${id}.body`)}</span>
                    <span key={lang} aria-hidden data-split>{t(`landing.steps.items.${id}.body`)}</span>
                  </p>
                </div>
                {!sticky && (
                  <div className="aspect-[4/5] max-h-[70dvh] overflow-hidden rounded-[10px] sm:aspect-[4/3]" role="img" aria-label={t(`landing.steps.media.${id}`)}>
                    <Media id={id} wireRef={id === '3' ? wire : undefined} />
                  </div>
                )}
              </li>
            ))}
          </ol>
          {sticky && (
            <div>
              <div className="sticky top-0 flex h-screen-d items-center py-24">
                <div className="relative aspect-[4/5] max-h-full w-full overflow-hidden rounded-[10px]">
                  {STEPS.map((id, i) => (
                    <div
                      key={id}
                      role="img"
                      aria-label={t(`landing.steps.media.${id}`)}
                      aria-hidden={active !== i}
                      className={cn('absolute inset-0 transition-[opacity,transform] duration-700', active === i ? 'opacity-100' : 'scale-[1.02] opacity-0')}
                    >
                      <Media id={id} wireRef={id === '3' ? wire : undefined} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
