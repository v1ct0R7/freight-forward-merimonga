import { lazy, Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { mapboxToken, hasWebGL } from '@/lib/mapbox'
import { lineThrough, splitAtPosition } from './geo'
import { useNearViewport } from './useNearViewport'

const MapCanvas = lazy(() => import('./MapCanvas'))

/**
 * Tracking map: completed part solid signal, remaining dashed steel, vehicle at the
 * last reported position, stops. Never animates unreported movement.
 * Children (the glass status panel) float over it. Without a map, `fallback` renders instead.
 */
export function TrackingMap({ data, children, fallback, className }) {
  const { t } = useTranslation()
  const [ref, near] = useNearViewport()
  const [failed, setFailed] = useState(false)
  const canMap = Boolean(mapboxToken()) && hasWebGL() && !failed
  const line = lineThrough(data.stops ?? [data.origin, data.destination], data.mode)
  const { done, rest } = splitAtPosition(line, data.position)
  const lines = [
    done.length > 1 && { id: 'done', coords: done, kind: 'done' },
    rest.length > 1 && { id: 'rest', coords: rest, kind: 'rest' },
  ].filter(Boolean)
  const markers = [
    ...(data.stops ?? []).filter(Boolean).map((s, i) => ({ id: `stop-${i}`, lng: s.lng, lat: s.lat, title: s.city })),
    data.position && { id: 'vehicle', kind: 'vehicle', lng: data.position.lng, lat: data.position.lat, title: t('maps.lastPosition') },
  ].filter(Boolean)

  if (!canMap) {
    return <div className={className}>{fallback}{children}</div>
  }
  return (
    <div ref={ref} className={`relative ${className ?? ''}`}>
      {near ? (
        <Suspense fallback={<div className="absolute inset-0 bg-nardo" />}>
          <MapCanvas className="absolute inset-0" lines={lines} markers={markers} onFail={() => setFailed(true)} label={t('maps.trackingMap')} />
        </Suspense>
      ) : <div className="absolute inset-0 bg-nardo" />}
      {children}
      <div className="sr-only">{fallback}</div>
    </div>
  )
}
