import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { PackagePlus, ArrowRight, Clock } from 'lucide-react'
import { listShipments, listQuotes } from '@/lib/api'
import { useSession } from '@/features/auth/session'
import { PageHeader } from './PageHeader'
import { QueryState } from './QueryState'
import { Button } from '@/components/shadcn/button'
import { Progress } from '@/components/shadcn/progress'
import { Skeleton } from '@/components/shadcn/skeleton'
import { StatusBadge } from '@/features/shipments/status'
import { STATUSES } from '@/features/shipments/statuses'
import { Notch } from '@/components/Notch'
import { formatDateTime, formatRelative, formatMoney } from '@/lib/format'

const ACTIVE = ['confirmed', 'picked_up', 'in_transit', 'in_customs', 'out_for_delivery', 'delayed']

export default function OverviewPage() {
  const { t } = useTranslation()
  const { user } = useSession()
  const shipments = useQuery({ queryKey: ['shipments', 'active'], queryFn: () => listShipments({ status: ACTIVE.join(','), pageSize: 6, sort: '-createdAt' }) })
  const quotes = useQuery({ queryKey: ['quotes'], queryFn: () => listQuotes() })
  const isNew = shipments.data && shipments.data.total === 0 && quotes.data && quotes.data.items.length === 0

  return (
    <div className="px-4 pt-6 pb-16 sm:px-8">
      <PageHeader
        eyebrow={t('portal.overview.eyebrow')}
        title={t('portal.overview.hello', { name: user.name.split(' ')[0] })}
        actions={<Button asChild size="lg"><Link to="/app/dergese-e-re"><PackagePlus aria-hidden />{t('portal.newShipment')}</Link></Button>}
      />

      {isNew ? (
        <Notch variant="panel" fill="var(--color-nardo)" className="dark mt-10 max-w-3xl text-white" contentClassName="p-8">
          <h2 className="text-title">{t('portal.overview.firstTitle')}</h2>
          <p className="mt-3 measure text-white/90">{t('portal.overview.firstBody')}</p>
          <Button asChild size="lg" className="mt-6"><Link to="/app/dergese-e-re">{t('portal.newShipment')}<ArrowRight aria-hidden /></Link></Button>
        </Notch>
      ) : (
        <div className="mt-10 grid gap-10">
          <section aria-labelledby="active-title">
            <div className="flex items-end justify-between gap-3">
              <h2 id="active-title" className="text-title">{t('portal.overview.active')}</h2>
              <Link to="/app/dergesat" className="inline-flex min-h-11 items-center gap-1 text-[15px] text-signal-deep underline-offset-4 hover:underline">{t('portal.overview.allShipments')}<ArrowRight aria-hidden className="size-4" /></Link>
            </div>
            <div className="mt-4">
              <QueryState query={shipments} skeleton={<div className="grid gap-3 md:grid-cols-2"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>}>
                {(d) => d.items.length === 0 ? <p className="text-nardo-deep">{t('portal.overview.noActive')}</p> : (
                  <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
                    {d.items.map((s) => {
                      const last = s.events.at(-1)
                      return (
                        <li key={s.id}>
                          <Link to={`/app/dergesat/${s.id}`} className="grid gap-3 rounded-[10px] border border-mist bg-white p-5 outline-none transition-shadow hover:shadow-pop focus-visible:ring-2 focus-visible:ring-ring">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[13px]">{s.number}</span>
                              <StatusBadge status={s.status} />
                            </div>
                            <p className="text-lg">{s.origin.city} → {s.destination.city}</p>
                            <Progress value={STATUSES[s.status]?.progress ?? 0} aria-label={t('portal.overview.progress')} />
                            <p className="text-[14px] text-nardo-deep">
                              {t('portal.overview.lastEvent', { status: t(`status.${last.status}`), place: last.place.city, when: formatRelative(last.at) })}
                            </p>
                            {s.eta && <p className="flex items-center gap-1.5 text-[14px]"><Clock aria-hidden className="size-4" />{t('portal.overview.eta', { date: formatDateTime(s.eta, 'Europe/Tirane') })}</p>}
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </QueryState>
            </div>
          </section>

          <section aria-labelledby="quotes-title">
            <h2 id="quotes-title" className="text-title">{t('portal.overview.quotes')}</h2>
            <div className="mt-4">
              <QueryState query={quotes} skeleton={<Skeleton className="h-24" />}>
                {(d) => d.items.length === 0 ? <p className="text-nardo-deep">{t('portal.overview.noQuotes')}</p> : (
                  <ul className="grid gap-2">
                    {d.items.slice(0, 5).map((q) => (
                      <li key={q.id}>
                        <Link to={`/app/oferta/${q.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-mist bg-white px-5 py-4 outline-none hover:shadow-pop focus-visible:ring-2 focus-visible:ring-ring">
                          <span className="font-mono text-[13px]">{q.number}</span>
                          <span>{q.request?.route?.origin?.city} → {q.request?.route?.destination?.city}</span>
                          <span className="font-mono num">{q.quote?.total ? formatMoney(q.quote.total, q.quote.currency) : t('result.onRequest')}</span>
                          <span className="text-[14px] text-nardo-deep">{t('portal.overview.expires', { rel: formatRelative(q.expiresAt) })}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </QueryState>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
