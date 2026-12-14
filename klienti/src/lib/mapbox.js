/** Mapbox configuration. Only a public pk.* token is ever accepted in the browser. */
export function mapboxToken() {
  const t = import.meta.env.VITE_MAPBOX_TOKEN
  if (!t || !t.startsWith('pk.')) return null
  return t
}

export function mapboxStyle() {
  return import.meta.env.VITE_MAPBOX_STYLE || 'mapbox://styles/mapbox/light-v11'
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Turns the base light style into the monochrome nardo style: few labels,
 * roads lighter than land. Used when no custom Studio style is configured.
 */
export function applyNardoStyle(map) {
  const style = map.getStyle()
  if (!style?.layers) return
  for (const layer of style.layers) {
    const id = layer.id
    try {
      if (layer.type === 'background') map.setPaintProperty(id, 'background-color', '#8a8c8e')
      else if (layer.type === 'fill' && /land|landuse|park|national/.test(id)) map.setPaintProperty(id, 'fill-color', '#8a8c8e')
      else if (layer.type === 'fill' && /water/.test(id)) map.setPaintProperty(id, 'fill-color', '#4d5053')
      else if (layer.type === 'line' && /road|bridge|tunnel/.test(id)) map.setPaintProperty(id, 'line-color', '#b9bbbd')
      else if (layer.type === 'line' && /admin|boundary/.test(id)) map.setPaintProperty(id, 'line-color', '#5c5e60')
      else if (layer.type === 'fill' && /building/.test(id)) map.setPaintProperty(id, 'fill-color', '#7d7f81')
      if (layer.type === 'symbol' && !/country-label|settlement-major-label|settlement-label|state-label/.test(id)) {
        map.setLayoutProperty(id, 'visibility', 'none')
      } else if (layer.type === 'symbol') {
        map.setPaintProperty(id, 'text-color', '#121416')
        map.setPaintProperty(id, 'text-halo-color', '#dddfe0')
      }
    } catch {
      /* layer may not support the property */
    }
  }
}
