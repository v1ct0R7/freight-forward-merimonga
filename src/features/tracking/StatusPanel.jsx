import { useTranslation } from 'react-i18next'
import { Clock, TriangleAlert } from 'lucide-react'
import { Glass } from '@/components/Glass'
import { StatusBadge } from '@/features/shipments/status'
import { formatDateTime, formatRelative, countryName } from '@/lib/format'
import { isStale } from './geo'
import { zoneForCountry } from '@/features/shipment/schemas/fields'
import { cn } from '@/lib/utils'

/** The glass panel floating over the tracking map (one of the three glass surfaces). */
export function StatusPanel({ data, className, solid = false }) {
  const { t } = useTranslation()
  const lastAt = data.position?.at ?? data.lastUpdate
  const stale = isStale(lastAt)
  const last = data.events?.at(-1)
  const Comp = solid ? 'div' : Glass
  return (
    <Comp className={cn('rounded-[10px] p-5', solid ? 'bg-graphite text-white' : '', className)}>
      <p className="font-mono text-[13px] tracking-wide">{data.number}</p>
      <div className="mt-2"><StatusBadge status={data.status} /></div>
      <dl className="mt-4 grid gap-3 text-[15px]">
        <div>
          <dt className="text-[13px] text-white/85">{t('tracking.route')}</dt>
          <dd className="m-0">{data.origin?.city} → {data.destination?.city}</dd>
        </div>
        {last?.place && (
          <div>
            <dt className="text-[13px] text-white/85">{t('tracking.location')}</dt>
            <dd className="m-0">{last.place.city}, {countryName(last.place.country)}</dd>
          </div>
        )}
        {data.eta && data.status !== 'delivered' && (
          <div>
            <dt className="text-[13px] text-white/85">{t('tracking.eta')}</dt>
            <dd className="m-0">{formatDateTime(data.eta, data.destination?.timeZone ?? zoneForCountry(data.destination?.country))}</dd>
          </div>
        )}
        <div>
          <dt className="text-[13px] text-white/85">{t('tracking.lastUpdate')}</dt>
          <dd className="m-0 flex items-center gap-1.5"><Clock aria-hidden className="size-4" /><time dateTime={lastAt}>{formatRelative(lastAt)}</time></dd>
        </div>
      </dl>
      {stale && data.status !== 'delivered' && (
        <p className="mt-4 flex gap-2 rounded-[6px] bg-ink/60 p-2.5 text-[14px]" role="note">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-signal" />
          {t('tracking.stale')}
        </p>
      )}
    </Comp>
  )
}
