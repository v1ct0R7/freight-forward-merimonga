import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Button } from './button'

const CarouselContext = createContext(null)

// eslint-disable-next-line react-refresh/only-export-components
export function useCarousel() {
  const ctx = useContext(CarouselContext)
  if (!ctx) throw new Error('useCarousel must be used within <Carousel>')
  return ctx
}

function Carousel({ opts, setApi, className, children, label, ...props }) {
  const [carouselRef, api] = useEmblaCarousel({ align: 'start', ...opts })
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)
  const [selected, setSelected] = useState(0)

  const onSelect = useCallback((a) => {
    if (!a) return
    setCanPrev(a.canScrollPrev())
    setCanNext(a.canScrollNext())
    setSelected(a.selectedScrollSnap())
  }, [])

  useEffect(() => {
    if (!api) return
    setApi?.(api)
    const frame = requestAnimationFrame(() => onSelect(api))
    api.on('reInit', onSelect)
    api.on('select', onSelect)
    return () => { cancelAnimationFrame(frame); api.off('select', onSelect); api.off('reInit', onSelect) }
  }, [api, onSelect, setApi])

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); api?.scrollPrev() }
    if (e.key === 'ArrowRight') { e.preventDefault(); api?.scrollNext() }
  }

  return (
    <CarouselContext.Provider value={{ carouselRef, api, scrollPrev: () => api?.scrollPrev(), scrollNext: () => api?.scrollNext(), scrollTo: (i) => api?.scrollTo(i), canPrev, canNext, selected }}>
      <div onKeyDownCapture={onKeyDown} className={cn('relative', className)} role="region" aria-roledescription="carousel" aria-label={label} {...props}>
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

function CarouselContent({ className, ...props }) {
  const { carouselRef } = useCarousel()
  return (
    <div ref={carouselRef} className="overflow-hidden">
      <div className={cn('-ml-4 flex', className)} {...props} />
    </div>
  )
}

function CarouselItem({ className, ...props }) {
  return <div role="group" aria-roledescription="slide" className={cn('min-w-0 shrink-0 grow-0 basis-full pl-4', className)} {...props} />
}

function CarouselPrevious({ className, ...props }) {
  const { scrollPrev, canPrev } = useCarousel()
  const { t } = useTranslation()
  return (
    <Button variant="outline" size="icon" className={className} disabled={!canPrev} onClick={scrollPrev} {...props}>
      <ArrowLeft aria-hidden />
      <span className="sr-only">{t('common.previous')}</span>
    </Button>
  )
}

function CarouselNext({ className, ...props }) {
  const { scrollNext, canNext } = useCarousel()
  const { t } = useTranslation()
  return (
    <Button variant="outline" size="icon" className={className} disabled={!canNext} onClick={scrollNext} {...props}>
      <ArrowRight aria-hidden />
      <span className="sr-only">{t('common.next')}</span>
    </Button>
  )
}

export { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext }
