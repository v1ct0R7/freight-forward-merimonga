import { SearchBox } from '@mapbox/search-js-react'
import { useTranslation } from 'react-i18next'
import { mapboxToken } from '@/lib/mapbox'

/** Mapbox Search Box, biased to the user's country. Results carry coordinates. */
export default function MapboxPlaceSearch({ id, value, onChange, country = 'AL' }) {
  const { t, i18n } = useTranslation()
  return (
    <div id={id}>
      <SearchBox
        accessToken={mapboxToken()}
        value={value?.label ?? ''}
        options={{ language: i18n.language === 'en' ? 'en' : 'sq', country: country === 'XK' ? 'XK' : country?.toLowerCase(), types: 'address,poi,place,postcode,locality' }}
        placeholder={t('wizard.route.searchPlaceholder')}
        onRetrieve={(res) => {
          const f = res.features?.[0]
          if (!f) return
          const [lng, lat] = f.geometry.coordinates
          const ctx = f.properties.context ?? {}
          onChange({
            id: f.properties.mapbox_id,
            label: f.properties.full_address ?? f.properties.name,
            city: ctx.place?.name,
            country: (ctx.country?.country_code ?? '').toUpperCase(),
            lat,
            lng,
          })
        }}
        theme={{ variables: { fontFamily: 'Hanken Grotesk Variable, sans-serif', borderRadius: '6px', colorPrimary: '#C2410C', unit: '15px' } }}
      />
    </div>
  )
}
