import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { FileText, Mail } from 'lucide-react'
import { getShipment } from '@/lib/api'
import { PageHeader } from '@/features/portal/PageHeader'
import { QueryState } from '@/features/portal/QueryState'
import { TrackingMap } from '@/features/tracking/TrackingMap'
import { StatusPanel } from '@/features/tracking/StatusPanel'
import { Timeline, RouteList } from '@/features/tracking/Timeline'
import { StatusBadge } from './status'
import { formatMoney, formatNumber, countryName } from '@/lib/format'
import { mapboxToken } from '@/lib/mapbox'

function Section({ title, children, id }) {
  return (
    <section aria-labelledby={id} className="rounded-[10px] border border-mist bg-white p-5">
      <h2 id={id} className="text-lg">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

export default function ShipmentDetailPage() {
  const { id } = useParams()
  const { t } = useTranslation()
  const q = useQuery({ queryKey: ['shipment', id], queryFn: () => getShipment(id) })
  return (
    <div className="px-4 pt-6 pb-16 sm:px-8">
      <QueryState query={q} notFound={t('shipments.notFound')}>
        {(s) => (
          <>
            <PageHeader eyebrow={s.number} title={`${s.origin.city} → ${s.destination.city}`} actions={<StatusBadge status={s.status} className="text-[14px]" />} />
            <div className="mt-6">
              {mapboxToken() ? (
                <TrackingMap data={s} className="h-[56dvh] min-h-[380px] overflow-hidden rounded-[10px]" fallback={<RouteList data={s} />}>
                  <StatusPanel data={s} className="absolute top-4 left-4 w-[min(340px,calc(100%-2rem))]" />
                </TrackingMap>
              ) : (
                <div className="grid gap-4 md:grid-cols-[360px_1fr]">
                  <StatusPanel data={s} solid />
                  <div className="rounded-[10px] border border-mist bg-white p-5"><RouteList data={s} /></div>
                </div>
              )}
            </div>
            <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_1fr]">
              <Section id="sd-events" title={t('tracking.events')}><Timeline events={s.events} /></Section>
              <div className="grid content-start gap-6">
                <Section id="sd-packages" title={t('shipments.packages')}>
                  <ul className="grid gap-2">
                    {s.packages.map((p, i) => (
                      <li key={i} className="font-mono text-[13px] num">
                        {p.quantity} × {t(`packaging.${p.packaging}`)} · {p.length} × {p.width} × {p.height} cm · {p.weight} kg
                        {p.stackable === false && <span className="text-nardo-deep"> · {t('wizard.review.notStackable')}</span>}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-[14px] text-nardo-deep">
                    {t('shipments.totals', { pieces: s.pieces, gross: formatNumber(s.grossKg, { max: 2 }) })}
                    {s.chargeableKg && ` · ${t('shipments.chargeableKg', { kg: formatNumber(s.chargeableKg, { max: 1 }) })}`}
                    {s.unitType && ` · ${t(`units.${s.unitType}`)}`}
                    {s.container && <> · <span className="font-mono">{s.container}</span></>}
                  </p>
                </Section>
                <Section id="sd-costs" title={t('shipments.costs')}>
                  <p className="font-mono text-2xl num">{s.total ? formatMoney(s.total, s.currency) : '—'}</p>
                  <p className="mt-1 text-[14px] text-nardo-deep">{t('shipments.costsNote')}</p>
                </Section>
                <Section id="sd-docs" title={t('shipments.documents')}>
                  {s.documents.length === 0 ? <p className="text-nardo-deep">{t('shipments.noDocuments')}</p> : (
                    <ul className="grid gap-2">{s.documents.map((d) => (
                      <li key={d.id} className="flex items-center gap-2 text-[15px]"><FileText aria-hidden className="size-4" />{d.name} <span className="text-[13px] text-nardo-deep">· {t(`docs.${d.kind}`)}</span></li>
                    ))}</ul>
                  )}
                </Section>
                <Section id="sd-parties" title={t('shipments.parties')}>
                  <dl className="grid gap-3 sm:grid-cols-2">
                    {['sender', 'receiver'].map((k) => (
                      <div key={k}>
                        <dt className="text-[13px] text-nardo-deep">{t(`wizard.parties.${k}`)}</dt>
                        <dd className="m-0">{[s.parties[k]?.company, s.parties[k]?.contact].filter(Boolean).join(', ')}<br />{s.parties[k]?.city}, {countryName(s.parties[k]?.country)}</dd>
                      </div>
                    ))}
                  </dl>
                </Section>
                {s.contact && <Section id="sd-contact" title={t('shipments.contact')}>
                  <p>{s.contact.name}</p>
                  <a className="mt-1 inline-flex min-h-11 items-center gap-2 text-signal-deep underline underline-offset-4" href={`mailto:${s.contact.email}?subject=${encodeURIComponent(s.number)}`}><Mail aria-hidden className="size-4" />{s.contact.email}</a>
                </Section>}
              </div>
            </div>
          </>
        )}
      </QueryState>
    </div>
  )
}
