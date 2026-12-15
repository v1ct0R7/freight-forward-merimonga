import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowDown } from 'lucide-react'
import { useMotionLibs, useMotionPrefs } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { Still } from './Still'
import { span } from './scene/progress'

const HeroCanvas = lazy(() => import('./scene/HeroCanvas'))

/** Scroll ranges (hero progress 0..1) where each headline types itself and fades out. */
const PHRASES = [
  { key: 'a', type: [0.12, 0.32], out: [0.4, 0.47] },
  { key: 'b', type: [0.6, 0.76], out: [0.8, 0.84] },
  { key: 'c', type: [0.84, 0.96], out: null },
]

const SIGNAL = '#FF6A2B'

export function Hero() {
  const { scene } = useMotionPrefs()
  return scene ? <PinnedHero /> : <StillHero />
}

/** Reduced motion, small screens, no WebGL: three stills with the finished headlines. */
function StillHero() {
  const { t } = useTranslation()
  const frames = [
    { still: 'hero-0', key: 'a', h: 'min-h-screen-d' },
    { still: 'hero-2', key: 'b', h: 'min-h-[80dvh]' },
    { still: 'hero-3', key: 'c', h: 'min-h-[80dvh]' },
  ]
  return (
    <section data-nav-theme="dark" className="bg-ink text-white" aria-label={t('landing.hero.a')}>
      {frames.map((f, i) => (
        <div key={f.key} className={cn('relative flex items-end overflow-hidden', f.h)}>
          <Still name={f.still} portrait priority={i === 0} className="absolute inset-0 h-full w-full" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(18_20_22/0.75),rgb(18_20_22/0)_60%)]" />
          {i === 0 ? (
            <h1 className="relative mx-auto w-full max-w-[1360px] px-5 pb-[12dvh] text-hero sm:px-10 measure-hero">{t('landing.hero.a')}</h1>
          ) : (
            <p className="relative mx-auto w-full max-w-[1360px] px-5 pb-[12dvh] text-hero sm:px-10 measure-hero">{t(`landing.hero.${f.key}`)}</p>
          )}
        </div>
      ))}
    </section>
  )
}

/** The 300vh pinned hero: poster first, then the 3D scene scrubbed by scroll. */
function PinnedHero() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const section = useRef(null)
  const phraseRefs = useRef([])
  const hint = useRef(null)
  const progress = useRef(0)
  const [mount, setMount] = useState(false)
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(true)

  // First paint shows the poster; the canvas loads when the browser is idle.
  useEffect(() => {
    const go = () => setMount(true)
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(go, { timeout: 1500 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(go, 400)
    return () => clearTimeout(id)
  }, [])

  // Pause rendering while the hero is off screen.
  useEffect(() => {
    const el = section.current
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const m = useMotionLibs()

  useEffect(() => {
    if (!m) return undefined
    const { gsap, SplitText } = m
    const ctx = gsap.context(() => {}, section)
    // Captured now: React clears refs before this effect's cleanup, and reverting the tween renders once more.
    const phrases = [...phraseRefs.current]
    const hintEl = hint.current
    const trigger = section.current
    let alive = true
    const splits = phrases.map((el) => SplitText.create(el, { type: 'words,chars', aria: 'none', wordsClass: 'inline-block whitespace-nowrap' }))
    const last = splits.map(() => -1)
    splits.forEach((s) => gsap.set(s.chars, { opacity: 0 }))

    const render = (p) => {
      if (!alive) return
      progress.current = p
      splits.forEach((s, i) => {
        const ph = PHRASES[i]
        const n = Math.round(span(p, ph.type[0], ph.type[1]) * s.chars.length)
        const typing = n > 0 && n < s.chars.length
        const key = n * 2 + (typing ? 1 : 0)
        if (key !== last[i]) {
          s.chars.forEach((c, k) => {
            c.style.opacity = k < n ? '1' : '0'
            c.style.color = typing && k === n - 1 ? SIGNAL : ''
          })
          last[i] = key
        }
        phrases[i].style.opacity = String(ph.out ? 1 - span(p, ph.out[0], ph.out[1]) : 1)
      })
      if (hintEl) hintEl.style.opacity = String(1 - span(p, 0.03, 0.1))
    }

    const proxy = { p: 0 }
    render(0)
    ctx.add(() => {
      gsap.to(proxy, {
        p: 1,
        ease: 'none',
        onUpdate: () => render(proxy.p),
        scrollTrigger: { trigger, start: 'top top', end: 'bottom bottom', scrub: 1 },
      })
    })
    return () => {
      alive = false
      ctx.revert()
      splits.forEach((s) => s.revert())
    }
  }, [m, lang])

  return (
    <section ref={section} data-nav-theme="dark" className="relative h-[300dvh] bg-ink text-white">
      <h1 className="sr-only">{`${t('landing.hero.a')} ${t('landing.hero.b')} ${t('landing.hero.c')}`}</h1>
      <div className="sticky top-0 h-screen-d overflow-hidden">
        <Still name="hero-0" priority className="absolute inset-0 h-full w-full" />
        {mount && (
          <div className={cn('absolute inset-0 transition-opacity duration-700', ready ? 'opacity-100' : 'opacity-0')}>
            <Suspense fallback={null}>
              <HeroCanvas progressRef={progress} paused={!visible} onReady={() => setReady(true)} />
            </Suspense>
          </div>
        )}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(18_20_22/0.6),rgb(18_20_22/0)_45%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[13dvh] mx-auto w-full max-w-[1360px] px-10">
          <div className="relative">
            {PHRASES.map((ph, i) => (
              <p key={`${ph.key}-${t(`landing.hero.${ph.key}`)}`} ref={(el) => { phraseRefs.current[i] = el }} className="absolute bottom-0 left-0 text-hero opacity-0 measure-hero">
                {t(`landing.hero.${ph.key}`)}
              </p>
            ))}
          </div>
        </div>
        <p ref={hint} className="absolute inset-x-0 bottom-8 flex items-center justify-center gap-2 font-mono text-[12px] tracking-[0.08em] text-white/90 uppercase">
          {t('landing.hero.scroll')}<ArrowDown aria-hidden className="size-4 animate-bounce motion-reduce:animate-none" />
        </p>
      </div>
    </section>
  )
}
