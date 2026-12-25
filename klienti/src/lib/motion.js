import { useEffect, useState } from 'react'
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

/** True only with a real graphics card: drawn by the processor, the 3D scenes would stutter. */
function hasFastWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    if (!gl) return false
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)
  } catch {
    return false
  }
}

/**
 * What the landing may do on this device:
 * - reduced: prefers-reduced-motion. No pinning, smooth scroll, typing or 3D camera.
 * - scene: the 3D scenes may run (not reduced, WebGL, no data saver, ≥ 4 GB memory when reported).
 */
export function useMotionPrefs() {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [capable] = useState(() => {
    if (typeof navigator === 'undefined') return false
    const saveData = navigator.connection?.saveData === true
    const lowMemory = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory < 4
    return !saveData && !lowMemory && hasFastWebGL()
  })
  return { reduced, scene: !reduced && capable }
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
