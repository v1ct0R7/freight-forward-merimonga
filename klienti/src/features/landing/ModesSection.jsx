import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Plane, Ship, Truck } from 'lucide-react'
import { Notch } from '@/components/Notch'
import { Button } from '@/components/shadcn/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/shadcn/tabs'
import { LANES } from '@/config/lanes'
import { useSession } from '@/features/auth/session'
import { countryName } from '@/lib/format'
import { useMotionPrefs } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { Still } from './Still'
import { wizardProps } from './links'

const SceneCanvas = lazy(() => import('./scene/SceneCanvas'))
const MODES = [{ id: 'road', icon: Truck }, { id: 'sea', icon: Ship }, { id: 'air', icon: Plane }]

/** The moving scene of the chosen mode; its picture covers the moment while the scene is built. */
function Stage({ mode }) {
  const { scene } = useMotionPrefs()
  const root = useRef(null)
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  const [shown, setShown] = useState(null)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting)
      if (e.isIntersecting) setNear(true)
    }, { rootMargin: '200px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={root} aria-hidden className="absolute inset-0">
      {scene && near && (
        <Suspense fallback={null}>
          <SceneCanvas world={mode} view={mode === 'road' ? 'road' : undefined} orbit paused={!visible} onReady={() => setShown(mode)} />
        </Suspense>
      )}
      {MODES.map(({ id }) => (
        <Still key={id} name={`card-${id}`} width={1600} height={1000} className={cn('absolute inset-0 h-full w-full transition-opacity duration-700', id === mode && shown !== mode ? 'opacity-100' : 'opacity-0')} />
      ))}
    </div>
  )
}

/** Road, sea or air: one big 3D stage, three tabs. */
export function ModesSection() {
  const { t } = useTranslation()
  const { user } = useSession()
  const [mode, setMode] = useState('road')
  return (
    <section id="menyrat" data-nav-theme="light" className="relative z-[2] bg-fog" aria-labelledby="modes-title">
      <Notch direction="up" fill="var(--color-fog)" />
      <div className="mx-auto max-w-[1560px] px-3 pt-20 pb-24 sm:px-6 lg:pt-32 lg:pb-36">
        <h2 id="modes-title" className="mx-auto max-w-[13em] text-center text-section text-balance">{t('landing.modes.title')}</h2>

        {LANES.length > 0 && (
          <div className="mx-auto mt-14 max-w-[1360px]">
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

        <Tabs value={mode} onValueChange={setMode} data-nav-theme="dark" className="relative mt-12 min-h-[680px] justify-end gap-0 overflow-hidden rounded-[20px] bg-ink text-white lg:mt-16 lg:h-[82dvh]">
          <Stage mode={mode} />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(18_20_22/0.92),rgb(18_20_22/0.62)_32%,rgb(18_20_22/0)_64%)]" />
          {MODES.map(({ id }) => (
            <TabsContent key={id} value={id} className="relative flex-none rounded-[14px] px-5 pb-6 focus-visible:ring-2 focus-visible:ring-signal sm:px-10 sm:pb-8">
              <div className="flex animate-fade-in flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="text-eyebrow text-white/90">{t(`landing.modes.cards.${id}.label`)}</p>
                  <h3 className="mt-3 text-[clamp(1.9rem,3.6vw,3.2rem)] leading-none tracking-[-0.03em]">{t(`landing.modes.cards.${id}.title`)}</h3>
                  <p className="mt-4 max-w-[34em] text-[16px] leading-relaxed text-white/90">{t(`landing.modes.cards.${id}.body`)}</p>
                </div>
                <Button asChild size="lg" className="h-13 rounded-full px-7">
                  <Link {...wizardProps(user, id)}>{t(`landing.modes.cards.${id}.cta`)}<ArrowRight aria-hidden /></Link>
                </Button>
              </div>
            </TabsContent>
          ))}
          <TabsList aria-label={t('landing.modes.pick')} className="relative m-3 grid w-auto grid-cols-3 gap-1.5 rounded-[14px] border border-white/15 bg-ink/70 p-1.5 backdrop-blur-md sm:mx-6 sm:mb-6">
            {MODES.map(({ id, icon: Icon }) => (
              <TabsTrigger key={id} value={id} className="min-h-14 gap-2.5 rounded-[10px] text-[16px] text-white hover:bg-white/10 focus-visible:ring-signal">
                <Icon aria-hidden className="size-5" />{t(`modes.${id}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
    </section>
  )
}
