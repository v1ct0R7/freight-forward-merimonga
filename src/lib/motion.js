import { useEffect, useState } from 'react'
import { hasWebGL } from './mapbox'

let libs = null
/** Loads gsap, ScrollTrigger, SplitText and Lenis once. */
export function loadMotion() {
  libs ??= import('./motion-libs')
  return libs
}

function media(query) {
  return typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query) : null
}

/** Live boolean for a media query. */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => Boolean(media(query)?.matches))
  useEffect(() => {
    const mq = media(query)
    if (!mq) return undefined
    const on = () => setMatches(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return matches
}

/**
 * What the landing may do on this device:
 * - reduced: prefers-reduced-motion. No pinning, smooth scroll, typing or 3D camera.
 * - scene: the 3D hero may run (not reduced, ≥ 768 px, WebGL, no data saver, ≥ 4 GB memory when reported).
 */
export function useMotionPrefs() {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const wide = useMediaQuery('(min-width: 768px)')
  const [capable] = useState(() => {
    if (typeof navigator === 'undefined') return false
    const saveData = navigator.connection?.saveData === true
    const lowMemory = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory < 4
    return !saveData && !lowMemory && hasWebGL()
  })
  return { reduced, wide, scene: !reduced && wide && capable }
}

/** The motion libraries once loaded (null until then, and while `enabled` is false). */
export function useMotionLibs(enabled = true) {
  const [loaded, setLoaded] = useState(null)
  useEffect(() => {
    if (!enabled) return undefined
    let alive = true
    loadMotion().then((m) => { if (alive) setLoaded(m) })
    return () => { alive = false }
  }, [enabled])
  return enabled ? loaded : null
}

/** One Lenis instance synchronised with ScrollTrigger. Used on the landing page only. */
export function useSmoothScroll(enabled) {
  const m = useMotionLibs(enabled)
  useEffect(() => {
    if (!m) return undefined
    const { gsap, ScrollTrigger, Lenis } = m
    const lenis = new Lenis({ autoRaf: false, lerp: 0.12 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.destroy()
    }
  }, [m])
}
