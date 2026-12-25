import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowDown, ArrowRight, Radar } from 'lucide-react'
import { Button } from '@/components/shadcn/button'
import { useSession } from '@/features/auth/session'
import { useMotionPrefs } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { Still } from './Still'
import { wizardProps } from './links'
import { smooth, span } from './scene/progress'

const SceneCanvas = lazy(() => import('./scene/SceneCanvas'))

/** Scroll ranges (hero progress 0..1) where each text block comes in and goes out. */
const BLOCKS = [
  { in: null, out: [0.08, 0.18] },
  { in: [0.24, 0.33], out: [0.52, 0.6] },
  { in: [0.76, 0.86], out: null },
]

const FACTS = ['length', 'pallets', 'load']

export function Hero({ authOpen }) {
  const { scene } = useMotionPrefs()
  return scene ? <DrivingHero authOpen={authOpen} /> : <StillHero authOpen={authOpen} />
}

function Actions() {
  const { t } = useTranslation()
  const { user } = useSession()
  return (
    <div className="mt-7 flex flex-wrap gap-3">
      <Button asChild size="lg" className="h-13 rounded-full px-7">
        <Link {...wizardProps(user)}>{t('landing.hero.ship')}<ArrowRight aria-hidden /></Link>
      </Button>
      <Button asChild size="lg" variant="outline" className="h-13 rounded-full border-white/50 bg-ink/50 px-7 text-white backdrop-blur-md hover:bg-ink/75">
        <Link to="/gjurmo"><Radar aria-hidden />{t('landing.hero.track')}</Link>
      </Button>
    </div>
  )
}

function Facts() {
  const { t } = useTranslation()
  return (
    <div className="mt-7">
      <p className="text-eyebrow text-white/85">{t('landing.hero.facts.title')}</p>
      <dl className="mt-3 flex flex-wrap gap-x-9 gap-y-3">
        {FACTS.map((id) => (
          <div key={id} className="flex flex-col-reverse">
            <dt className="text-[14px] text-white/85">{t(`landing.hero.facts.items.${id}.label`)}</dt>
            <dd className="m-0 text-[clamp(1.7rem,2.6vw,2.4rem)] leading-none tracking-[-0.03em] num">{t(`landing.hero.facts.items.${id}.value`)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

const Shade = () => <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(18_20_22/0.88),rgb(18_20_22/0.5)_28%,rgb(18_20_22/0)_58%)]" />
const wrap = 'relative mx-auto w-full max-w-[1360px] px-5 sm:px-10'

/** Reduced motion, no WebGL: three finished pictures with the same words. */
function StillHero({ authOpen }) {
  const { t } = useTranslation()
  return (
    <section data-nav-theme="dark" className="bg-ink text-white" aria-label={t('landing.hero.a')}>
      {['a', 'b', 'c'].map((key, i) => (
        <div key={key} className={cn('relative flex items-end overflow-hidden', i ? 'min-h-[80dvh]' : 'min-h-screen-d')}>
          <Still name={`hero-${i}`} portrait priority={i === 0} className="absolute inset-0 h-full w-full" />
          <Shade />
          <div className={cn(wrap, 'pb-[9dvh] transition-opacity duration-500', authOpen && 'opacity-0')}>
            {i === 0 ? <h1 className="text-hero measure-hero">{t('landing.hero.a')}</h1> : <p className="text-hero text-balance measure-hero">{t(`landing.hero.${key}`)}</p>}
            {i === 0 && <p className="mt-5 max-w-[30em] text-lg text-white/90">{t('landing.hero.sub')}</p>}
            {i === 1 && <Facts />}
            {i !== 1 && <Actions />}
          </div>
        </div>
      ))}
    </section>
  )
}

/** The truck drives all the time; scrolling walks the camera around it, from dusk into the night. */
function DrivingHero({ authOpen }) {
  const { t } = useTranslation()
  const section = useRef(null)
  const blocks = useRef([])
  const hint = useRef(null)
  const progress = useRef(0)
  const [mount, setMount] = useState(false)
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(true)

  // First paint shows a picture; the 3D scene loads when the browser is idle.
  useEffect(() => {
    const go = () => setMount(true)
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(go, { timeout: 1200 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(go, 300)
    return () => clearTimeout(id)
  }, [])

  // Nothing is drawn while the hero is off screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' })
    io.observe(section.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return undefined
    let raf = 0
    let last = -1
    let first = true
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const box = section.current.getBoundingClientRect()
      const goal = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - window.innerHeight)))
      progress.current = first ? goal : progress.current + (goal - progress.current) * 0.12
      first = false
      const p = progress.current
      if (Math.abs(p - last) < 0.0002) return
      last = p
      BLOCKS.forEach((b, i) => {
        const el = blocks.current[i]
        const come = b.in ? smooth(span(p, ...b.in)) : 1
        const go = b.out ? smooth(span(p, ...b.out)) : 0
        const o = come * (1 - go)
        el.style.opacity = String(o)
        el.style.transform = `translateY(${(1 - come) * 48 - go * 48}px)`
        el.style.visibility = o < 0.02 ? 'hidden' : 'visible'
      })
      hint.current.style.opacity = String(1 - span(p, 0.02, 0.08))
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [visible])

  const block = 'absolute inset-x-0 bottom-0'
  return (
    <section ref={section} data-nav-theme="dark" data-testid="hero-3d" className="relative h-[380dvh] bg-ink text-white">
      <div className="sticky top-0 h-screen-d overflow-hidden">
        <Still name="hero-0" portrait priority className="absolute inset-0 h-full w-full" />
        {mount && (
          <div className={cn('absolute inset-0 transition-opacity duration-500', ready ? 'opacity-100' : 'opacity-0')}>
            <Suspense fallback={null}>
              <SceneCanvas progressRef={progress} paused={!visible} onReady={() => setReady(true)} />
            </Suspense>
          </div>
        )}
        <div className={cn('absolute inset-0 transition-opacity duration-500', authOpen && 'opacity-0')}>
          <Shade />
          <div className={cn(wrap, 'absolute inset-x-0 bottom-[9dvh]')}>
            <div className="relative">
              <div ref={(el) => { blocks.current[0] = el }} className={block}>
                <h1 className="text-hero measure-hero">{t('landing.hero.a')}</h1>
                <p className="mt-5 max-w-[30em] text-lg text-white/90">{t('landing.hero.sub')}</p>
                <Actions />
              </div>
              <div ref={(el) => { blocks.current[1] = el }} className={block} style={{ visibility: 'hidden' }}>
                <p className="text-hero text-balance measure-hero">{t('landing.hero.b')}</p>
                <Facts />
              </div>
              <div ref={(el) => { blocks.current[2] = el }} className={block} style={{ visibility: 'hidden' }}>
                <p className="text-hero text-balance measure-hero">{t('landing.hero.c')}</p>
                <Actions />
              </div>
            </div>
          </div>
          <p ref={hint} aria-hidden className="absolute right-10 bottom-[9dvh] hidden items-center gap-2 font-mono text-[12px] tracking-[0.08em] text-white/90 uppercase md:flex">
            {t('landing.hero.scroll')}<ArrowDown className="size-4 animate-bounce" />
          </p>
        </div>
      </div>
    </section>
  )
}
