import { useEffect, useMemo, useRef, useState } from 'react'
import Map, { Source, Layer, Marker, NavigationControl } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import { mapboxToken, mapboxStyle, applyNardoStyle } from '@/lib/mapbox'
import { bounds } from './geo'

/**
 * Mapbox map with the nardo monochrome look. Lines: { id, coords, kind: 'done'|'rest'|'arc'|'route' }.
 * Calls onFail when WebGL or the style fails, so the caller can show the list instead.
 */
export default function MapCanvas({ lines = [], markers = [], className, onFail, label }) {
  const mapRef = useRef(null)
  const [ready, setReady] = useState(false)
  const all = useMemo(() => lines.flatMap((l) => l.coords).concat(markers.map((m) => [m.lng, m.lat])), [lines, markers])

  useEffect(() => {
    if (!ready || all.length < 2 || !mapRef.current) return
    mapRef.current.fitBounds(bounds(all), { padding: 60, duration: 0, maxZoom: 9 })
  }, [ready, all])

  return (
    <div className={className} role="region" aria-label={label} data-lenis-prevent>
      <Map
        ref={mapRef}
        mapboxAccessToken={mapboxToken()}
        mapStyle={mapboxStyle()}
        initialViewState={{ longitude: 19.8, latitude: 41.3, zoom: 5 }}
        style={{ width: '100%', height: '100%' }}
        cooperativeGestures
        attributionControl
        onLoad={(e) => { if (!import.meta.env.VITE_MAPBOX_STYLE) applyNardoStyle(e.target); setReady(true) }}
        onError={(e) => { if (/webgl|style/i.test(String(e?.error?.message))) onFail?.() }}
      >
        <NavigationControl position="top-right" showCompass={false} />
        {lines.map((l) => (
          <Source key={l.id} id={l.id} type="geojson" data={{ type: 'Feature', geometry: { type: 'LineString', coordinates: l.coords }, properties: {} }}>
            <Layer
              id={`${l.id}-line`}
              type="line"
              layout={{ 'line-cap': 'round', 'line-join': 'round' }}
              paint={
                l.kind === 'rest' || l.kind === 'arc'
                  ? { 'line-color': l.kind === 'arc' ? '#FF6A2B' : '#A9ACAF', 'line-width': 3, 'line-dasharray': [1.5, 1.5] }
                  : { 'line-color': '#FF6A2B', 'line-width': 4 }
              }
            />
          </Source>
        ))}
        {markers.map((m) => (
          <Marker key={m.id} longitude={m.lng} latitude={m.lat} anchor="center">
            {m.kind === 'vehicle' ? (
              <span className="block size-5 rounded-full border-[3px] border-white bg-signal shadow-pop" title={m.title} />
            ) : (
              <span className="block size-3 rounded-full border-2 border-ink bg-white" title={m.title} />
            )}
          </Marker>
        ))}
      </Map>
    </div>
  )
}
