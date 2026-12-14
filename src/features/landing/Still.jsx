import { cn } from '@/lib/utils'

/**
 * A rendered still from public/stills, WebP with JPEG fallback.
 * `portrait` adds a tall version for screens under 768 px.
 */
export function Still({ name, portrait = false, alt = '', className, priority = false, width = 1920, height = 1080, ...props }) {
  return (
    <picture className="contents">
      {portrait && <source media="(max-width: 767px)" type="image/webp" srcSet={`/stills/${name}-portrait.webp`} />}
      {portrait && <source media="(max-width: 767px)" srcSet={`/stills/${name}-portrait.jpg`} />}
      <source type="image/webp" srcSet={`/stills/${name}.webp`} />
      <img
        src={`/stills/${name}.jpg`}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding={priority ? 'sync' : 'async'}
        className={cn('object-cover', className)}
        {...props}
      />
    </picture>
  )
}
