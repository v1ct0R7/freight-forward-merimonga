import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { NOTCH, edgePath, panelPath } from './notchPath'

function useSize() {
  const ref = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const update = () => setSize({ w: el.offsetWidth, h: el.offsetHeight })
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size]
}

/**
 * The signature notch.
 * - variant "edge": a strip placed on a section edge. The tab is filled with `fill`.
 *   direction "up": put it at the top of the lower section (it rises into the section above).
 *   direction "down": put it at the bottom of the upper section (it hangs into the section below).
 * - variant "panel": wraps children in a panel whose left edge carries the tab.
 */
export function Notch({ variant = 'edge', direction = 'up', fill = 'currentColor', className, children, contentClassName, ...props }) {
  const [ref, { w, h }] = useSize()

  if (variant === 'panel') {
    return (
      <div ref={ref} className={cn('relative', className)} {...props}>
        {w > 0 && (
          <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" width={w} height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
            <path d={panelPath(w, h)} fill={fill} />
          </svg>
        )}
        <div className="relative" style={{ paddingLeft: NOTCH.depth }}>
          <div className={contentClassName}>{children}</div>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-x-0 z-[1]',
        direction === 'up' ? 'top-0 -translate-y-[calc(100%-1px)]' : 'bottom-0 translate-y-[calc(100%-1px)]',
        className,
      )}
      style={{ height: NOTCH.depth }}
      {...props}
    >
      {w > 0 && (
        <svg className="block h-full w-full" width={w} height={NOTCH.depth} viewBox={`0 0 ${w} ${NOTCH.depth}`}>
          <path d={edgePath(w, { direction })} fill={fill} />
        </svg>
      )}
    </div>
  )
}
