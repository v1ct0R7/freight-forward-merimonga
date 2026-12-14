import { lazy, Suspense, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MapPin, ArrowRight } from 'lucide-react'
import { mapboxToken, hasWebGL } from '@/lib/mapbox'
import { arc } from './geo'
import { useNearViewport } from './useNearViewport'
import { formatNumber } from '@/lib/format'

const MapCanvas = lazy(() => import('./MapCanvas'))

/** Road: Directions API (driving) with truck limits when known. Never used for sea/air distance or price. */
async function fetchRoad(origin, destination, limits = {}) {
  const coords = `${origin.lng},${origin.lat};${destination.lng},${destination.lat}`
  const params = new URLSearchParams({ geometries: 'geojson', overview: 'full', access_token: mapboxToken() })
  if (limits.maxHeightM) params.set('max_height', limits.maxHeightM)
  if (limits.maxWidthM) params.set('max_width', limits.maxWidthM)
  if (limits.maxWeightT) params.set('max_weight', limits.maxWeightT)
  const r = await fetch(`https://api.mapbox.com/directions/v5/mapbox/driving/${coords}?${params}`)
  if (!r.ok) throw new Error('directions')
  const j = await r.json()
  const route = j.routes?.[0]
  if (!route) throw new Error('no route')
  return { coords: route.geometry.coordinates, distanceKm: route.distance / 1000, durationH: route.duration / 3600 }
}

/** Route preview in the wizard. The same information is always available as a list. */
export default function RouteMap({ origin, destination, mode, limits }) {
  const { t } = useTranslation()
  const [ref, near] = useNearViewport()
  const [road, setRoad] = useState(null)
  const [failed, setFailed] = useState(false)
  const canMap = Boolean(mapboxToken()) && hasWebGL() && !failed

  useEffect(() => {
    if (!canMap || !near || mode !== 'road') return undefined
    let cancelled = false
    fetchRoad(origin, destination, limits).then((r) => { if (!cancelled) setRoad(r) }).catch(() => { if (!cancelled) setRoad(null) })
    return () => { cancelled = true }
  }, [canMap, near, mode, origin, destination, limits])

  const lines = mode === 'road'
    ? road ? [{ id: 'route', coords: road.coords, kind: 'route' }] : []
    : [{ id: 'arc', coords: arc(origin, destination), kind: 'arc' }]

  return (
    <div ref={ref} className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2 rounded-[6px] bg-white px-3 py-2 text-[14px]" role="group" aria-label={t('maps.routeSummary')}>
        <MapPin aria-hidden className="size-4" />
        <span>{origin.label}</span>
        <ArrowRight aria-hidden className="size-4" />
        <span>{destination.label}</span>
        {road && (
          <span className="ml-auto font-mono text-[13px] num">
            {formatNumber(road.distanceKm, { max: 0 })} km · {t('maps.hours', { h: formatNumber(road.durationH, { max: 1 }) })} <span className="text-nardo-deep">({t('maps.estimate')})</span>
          </span>
        )}
      </div>
      {mode !== 'road' && <p className="text-[13px] text-nardo-deep">{t('maps.orientationOnly')}</p>}
      {mode === 'road' && road && <p className="text-[13px] text-nardo-deep">{t('maps.roadEstimateNote')}</p>}
      {canMap && near && (
        <Suspense fallback={<div className="h-64 rounded-[10px] bg-mist" />}>
          <MapCanvas className="h-64 overflow-hidden rounded-[10px]" lines={lines} markers={[{ id: 'o', ...origin, title: origin.label }, { id: 'd', ...destination, title: destination.label }]} onFail={() => setFailed(true)} label={t('maps.routeMap')} />
        </Suspense>
      )}
    </div>
  )
}
