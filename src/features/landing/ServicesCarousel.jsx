import { useTranslation } from 'react-i18next'
import { FileCheck2, ShieldCheck, Warehouse, TriangleAlert, Thermometer } from 'lucide-react'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, useCarousel } from '@/components/shadcn/carousel'
import { SERVICES } from '@/config/services'
import { cn } from '@/lib/utils'
import { Still } from './Still'

const ICONS = { customs: FileCheck2, insurance: ShieldCheck, warehousing: Warehouse, dangerous: TriangleAlert, temperature: Thermometer }

function Tabs({ items }) {
  const { t } = useTranslation()
  const { selected, scrollTo } = useCarousel()
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((s, i) => (
        <button
          key={s.id}
          type="button"
          aria-current={selected === i ? 'true' : undefined}
          onClick={() => scrollTo(i)}
          className={cn(
            'inline-flex min-h-11 items-center rounded-[6px] border px-4 text-[14px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
            selected === i ? 'border-ink bg-ink text-white' : 'border-mist bg-white text-ink hover:bg-mist/60',
          )}
        >
          {t(`landing.services.items.${s.id}.title`)}
        </button>
      ))}
    </div>
  )
}

/** Services carousel: tabs and arrows; only services enabled in config. */
export function ServicesCarousel() {
  const { t } = useTranslation()
  const items = SERVICES.filter((s) => s.enabled)
  if (items.length === 0) return null
  return (
    <section id="sherbimet" data-nav-theme="light" className="scroll-mt-24 bg-fog" aria-labelledby="services-title">
      <div className="mx-auto max-w-[1360px] px-5 pt-12 pb-24 sm:px-10 lg:pb-36">
        <Carousel label={t('landing.services.label')} opts={{ align: 'start' }}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="services-title" className="text-section">{t('landing.services.title')}</h2>
            <div className="flex gap-2">
              <CarouselPrevious aria-label={t('landing.services.prev')} className="size-11" />
              <CarouselNext aria-label={t('landing.services.next')} className="size-11" />
            </div>
          </div>
          <div className="mt-8"><Tabs items={items} /></div>
          <CarouselContent className="mt-8">
            {items.map((s, i) => {
              const Icon = ICONS[s.id]
              const photo = i % 2 === 0
              return (
                <CarouselItem key={s.id} aria-label={`${i + 1} / ${items.length}`} className="md:basis-[70%] lg:basis-1/2">
                  <article className={cn('relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-[10px] p-6 sm:aspect-[16/11] sm:p-8', photo ? 'bg-ink text-white' : 'bg-nardo text-white')}>
                    {photo && (
                      <>
                        <Still name="terminal" width={1920} height={1080} className="absolute inset-0 h-full w-full scale-110 blur-[10px]" />
                        <div aria-hidden className="absolute inset-0 bg-ink/55" />
                      </>
                    )}
                    <div className="relative">
                      <Icon aria-hidden className="size-8" strokeWidth={1.5} />
                      <p className="mt-8 font-mono text-[12px] text-white">{`0${i + 1} / 0${items.length}`}</p>
                      <h3 className="mt-2 text-[clamp(1.6rem,2.6vw,2.4rem)] leading-[1.05] tracking-[-0.02em]">{t(`landing.services.items.${s.id}.title`)}</h3>
                      <p className="mt-3 max-w-[32em] text-[15px] leading-relaxed text-white/90">{t(`landing.services.items.${s.id}.body`)}</p>
                    </div>
                  </article>
                </CarouselItem>
              )
            })}
          </CarouselContent>
        </Carousel>
      </div>
    </section>
  )
}
