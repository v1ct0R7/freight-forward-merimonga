import { useTranslation } from 'react-i18next'
import { StatusBadge } from '@/features/shipments/status'
import { formatDateTime, countryName } from '@/lib/format'

/** Event timeline, newest first, with local time and time zone of each event. */
export function Timeline({ events }) {
  const { t } = useTranslation()
  const list = [...(events ?? [])].reverse()
  if (list.length === 0) return <p className="text-nardo-deep">{t('tracking.noEvents')}</p>
  return (
    <ol className="relative grid gap-5 border-l border-mist pl-5">
      {list.map((e, i) => (
        <li key={`${e.at}-${i}`} className="relative">
          <span aria-hidden className={`absolute top-1.5 -left-[26px] size-3 rounded-full border-2 ${i === 0 ? 'border-signal bg-signal' : 'border-nardo bg-white'}`} />
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={e.status} />
            {e.noteKey && <span className="text-[14px] text-nardo-deep">{t(`tracking.notes.${e.noteKey}`)}</span>}
          </div>
          <p className="mt-1 text-[15px]">{e.place?.city}, {countryName(e.place?.country)}</p>
          <p className="font-mono text-[12px] text-nardo-deep num"><time dateTime={e.at}>{formatDateTime(e.at, e.timeZone)}</time></p>
        </li>
      ))}
    </ol>
  )
}

/** The map's information as a list: always available. */
export function RouteList({ data }) {
  const { t } = useTranslation()
  const stops = (data.stops ?? [data.origin, data.destination]).filter(Boolean)
  const progress = data.position?.progress ?? 0
  return (
    <div className="grid gap-2">
      <h3 className="text-eyebrow text-nardo-deep">{t('tracking.routeList')}</h3>
      <ol className="grid gap-2">
        {stops.map((s, i) => {
          const passed = stops.length > 1 && i / (stops.length - 1) <= progress
          return (
            <li key={i} className="flex items-center gap-3">
              <span aria-hidden className={`size-3 shrink-0 rounded-full ${passed ? 'bg-signal' : 'border-2 border-steel'}`} />
              <span>{s.city}, {countryName(s.country)}</span>
              <span className="text-[13px] text-nardo-deep">{passed ? t('tracking.passed') : t('tracking.ahead')}</span>
            </li>
          )
        })}
      </ol>
      {data.position && <p className="font-mono text-[12px] text-nardo-deep">{t('tracking.lastPositionAt', { lat: data.position.lat.toFixed(2), lng: data.position.lng.toFixed(2) })}</p>}
    </div>
  )
}
