import { useRef, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Check, Download, Pencil, Loader2, Clock, Info, CircleAlert } from 'lucide-react'
import { getQuote, acceptQuote, newIdempotencyKey } from '@/lib/api'
import { PageHeader } from '@/features/portal/PageHeader'
import { Notch } from '@/components/Notch'
import { Button } from '@/components/shadcn/button'
import { Badge } from '@/components/shadcn/badge'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/shadcn/dialog'
import { formatMoney, formatDateTime, formatRelative, formatNumber } from '@/lib/format'
import { useDraftStore } from '@/features/shipment/draftStore'
import { useSession } from '@/features/auth/session'
import { QueryState } from '@/features/portal/QueryState'

const GROUPS = [
  { id: 'freight', categories: ['freight'] },
  { id: 'surcharges', categories: ['surcharge', 'export', 'import'] },
  { id: 'optional', categories: ['pickup', 'delivery', 'insurance'] },
]

function Line({ line, currency, t }) {
  return (
    <tr className="border-b border-mist last:border-0">
      <th scope="row" className="py-2.5 pr-3 text-left font-normal">
        {t(`quote.lines.${line.labelKey ?? line.id}`)}
        {line.weightBreak && <span className="block text-[13px] text-nardo-deep">{t('quote.weightBreak', { qty: formatNumber(line.weightBreak.appliedQty), saved: formatMoney(line.weightBreak.saved, currency) })}</span>}
      </th>
      <td className="py-2.5 pr-3 text-[13px] text-nardo-deep">{line.payer ? t(`common.${line.payer}`) : '—'}</td>
      <td className="py-2.5 text-right font-mono num">{formatMoney(line.amount, currency)}</td>
    </tr>
  )
}

export default function QuotePage() {
  const [now] = useState(() => Date.now())
  const { id } = useParams()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { user } = useSession()
  const idem = useRef(null)
  const q = useQuery({ queryKey: ['quote', id], queryFn: () => getQuote(id) })

  const accept = useMutation({
    mutationFn: () => {
      idem.current ??= newIdempotencyKey()
      return acceptQuote(id, idem.current)
    },
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ['shipments'] })
      qc.invalidateQueries({ queryKey: ['quotes'] })
      toast.success(t('quote.accepted', { number: r.number }))
      navigate(`/app/dergesat/${r.shipmentId}`)
    },
    onError: (e) => toast.error(e.code === 'expired' ? t('quote.expiredError') : e.code === 'network' ? t('errors.network') : t('errors.server')),
  })

  const edit = () => {
    useDraftStore.getState().saveDraft(user.id, q.data.request, 0)
    navigate('/app/dergese-e-re')
  }

  return (
    <div className="px-4 pt-6 pb-16 sm:px-8 print:p-0">
      <QueryState query={q} notFound={t('quote.notFound')}>
        {(data) => {
          const quote = data.quote
          const priced = data.status === 'ready' || data.status === 'accepted'
          const expired = new Date(data.expiresAt).getTime() < now
          const currency = quote?.currency ?? 'EUR'
          return (
            <>
              <PageHeader
                eyebrow={t('quote.eyebrow', { number: data.number })}
                title={priced ? t('quote.title') : t('quote.onRequestTitle')}
                actions={
                  <>
                    <Button variant="outline" onClick={edit} className="print:hidden"><Pencil aria-hidden />{t('common.edit')}</Button>
                    <Button variant="outline" onClick={() => window.print()} className="print:hidden"><Download aria-hidden />{t('quote.pdf')}</Button>
                  </>
                }
              />
              {data.sample && <p className="mt-3 inline-flex items-center gap-2 rounded-[4px] bg-ink px-2 py-1 font-mono text-[11px] text-white uppercase"><Info aria-hidden className="size-3.5" />{t('quote.samplePrices')}</p>}

              <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_400px]">
                <div className="grid content-start gap-6">
                  {priced ? (
                    <section aria-labelledby="breakdown" className="rounded-[10px] border border-mist bg-white p-5">
                      <h2 id="breakdown" className="text-lg">{t('quote.breakdown')}</h2>
                      {GROUPS.map((g) => {
                        const lines = quote.lines.filter((l) => g.categories.includes(l.category))
                        if (lines.length === 0) return null
                        return (
                          <table key={g.id} className="mt-4 w-full text-[15px]">
                            <caption className="pb-1 text-left text-eyebrow text-nardo-deep">{t(`quote.groups.${g.id}`)}</caption>
                            <thead className="sr-only"><tr><th>{t('quote.item')}</th><th>{t('quote.payer')}</th><th>{t('quote.amount')}</th></tr></thead>
                            <tbody>{lines.map((l) => <Line key={l.id} line={l} currency={currency} t={t} />)}</tbody>
                          </table>
                        )
                      })}
                      <div className="mt-4 flex items-baseline justify-between border-t-2 border-ink pt-3">
                        <span className="font-medium">{t('quote.totalOurs')}</span>
                        <span className="font-mono text-lg num">{formatMoney(quote.total, currency)}</span>
                      </div>
                    </section>
                  ) : (
                    <section className="rounded-[10px] border border-mist bg-white p-5">
                      <h2 className="text-lg">{t('result.onRequest')}</h2>
                      <p className="mt-2 measure text-nardo-deep">{t('quote.onRequestBody')}</p>
                    </section>
                  )}

                  {priced && quote.duties && (
                    <section aria-labelledby="taxes" className="rounded-[10px] border border-dashed border-nardo p-5">
                      <h2 id="taxes" className="text-lg">{t('quote.groups.taxes')}</h2>
                      <p className="mt-1 text-[14px] text-nardo-deep">{t('quote.taxesNote')}</p>
                      <dl className="mt-3 grid gap-2 text-[15px]">
                        <div className="flex justify-between gap-3"><dt>{t('quote.customsValue', { basis: quote.duties.basis })}</dt><dd className="m-0 font-mono num">{formatMoney(quote.duties.customsValue, currency)}</dd></div>
                        <div className="flex justify-between gap-3"><dt>{t('quote.duty')}</dt><dd className="m-0 text-right">{quote.duties.duty ? <span className="font-mono num">{formatMoney(quote.duties.duty, currency)}</span> : t('quote.toConfirm')}</dd></div>
                        <div className="flex justify-between gap-3"><dt>{t('quote.importVat')}</dt><dd className="m-0 text-right">{quote.duties.vat ? <span className="font-mono num">{formatMoney(quote.duties.vat, currency)}</span> : t('quote.toConfirm')}</dd></div>
                      </dl>
                    </section>
                  )}

                  <section className="grid gap-4 rounded-[10px] border border-mist bg-white p-5 sm:grid-cols-2">
                    <div>
                      <h2 className="text-lg">{t('quote.included')}</h2>
                      <ul className="mt-2 grid gap-1.5 text-[15px]">{['freight', 'docs', 'tracking'].map((k) => <li key={k} className="flex gap-2"><Check aria-hidden className="mt-1 size-4 shrink-0" />{t(`quote.includedItems.${k}`)}</li>)}</ul>
                    </div>
                    <div>
                      <h2 className="text-lg">{t('quote.excluded')}</h2>
                      <ul className="mt-2 grid gap-1.5 text-[15px]">{['duties', 'storage', 'inspection'].map((k) => <li key={k} className="flex gap-2"><CircleAlert aria-hidden className="mt-1 size-4 shrink-0" />{t(`quote.excludedItems.${k}`)}</li>)}</ul>
                    </div>
                    <p className="text-[14px] text-nardo-deep sm:col-span-2">{t('quote.terms')}</p>
                  </section>
                </div>

                <aside>
                  <Notch variant="panel" fill="var(--color-ink)" className="dark text-white xl:sticky xl:top-6" contentClassName="p-6">
                    <p className="text-eyebrow text-white/80">{priced ? t('quote.total') : t('result.onRequest')}</p>
                    <p className="mt-2 text-[clamp(2.4rem,4vw,3.4rem)] leading-none tracking-[-0.03em] num" data-testid="quote-total">{priced ? formatMoney(quote.total, currency) : '—'}</p>
                    {quote && (
                      <p className="mt-3 text-[15px] text-white/85">
                        {quote.chargeable.unit === 'unit'
                          ? t(`units.${quote.fit?.suggested}`)
                          : t('quote.chargeableLine', { value: formatNumber(quote.chargeable.value, { max: 3 }), unit: quote.chargeable.unit === 'rt' ? 'RT' : 'kg', basis: t(`result.basis.${quote.chargeable.basis}`) })}
                      </p>
                    )}
                    <p className={`mt-4 flex items-center gap-2 text-[14px] ${expired ? 'text-danger-soft' : 'text-white/85'}`}>
                      <Clock aria-hidden className="size-4" />
                      {expired ? t('quote.expired') : t('quote.expires', { date: formatDateTime(data.expiresAt, 'Europe/Tirane'), rel: formatRelative(data.expiresAt) })}
                    </p>
                    {data.status === 'accepted' ? (
                      <Badge variant="success" className="mt-6"><Check aria-hidden />{t('quote.alreadyAccepted')}</Badge>
                    ) : priced && !expired ? (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="lg" className="mt-6 w-full print:hidden" data-testid="accept-quote"><Check aria-hidden />{t('quote.accept')}</Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>{t('quote.confirmTitle')}</DialogTitle>
                            <DialogDescription>{t('quote.confirmBody', { total: formatMoney(quote.total, currency), number: data.number })}</DialogDescription>
                          </DialogHeader>
                          <p className="font-mono text-2xl num">{formatMoney(quote.total, currency)}</p>
                          <DialogFooter>
                            <DialogClose asChild><Button variant="outline">{t('common.cancel')}</Button></DialogClose>
                            <Button onClick={() => accept.mutate()} disabled={accept.isPending} data-testid="confirm-accept">
                              {accept.isPending && <Loader2 aria-hidden className="animate-spin" />}
                              {t('quote.confirmAccept')}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    ) : null}
                    {!priced && <Button asChild variant="light" className="mt-6 w-full"><Link to="/app">{t('quote.backToOverview')}</Link></Button>}
                  </Notch>
                </aside>
              </div>
            </>
          )
        }}
      </QueryState>
    </div>
  )
}
