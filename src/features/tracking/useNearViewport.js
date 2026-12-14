import { useEffect, useRef, useState } from 'react'

/** True once the element comes within `margin` of the viewport. Maps load only then. */
export function useNearViewport(margin = '300px') {
  const ref = useRef(null)
  const [near, setNear] = useState(() => !('IntersectionObserver' in window))
  useEffect(() => {
    const el = ref.current
    if (!el || near) return undefined
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) setNear(true) }, { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [margin, near])
  return [ref, near]
}
