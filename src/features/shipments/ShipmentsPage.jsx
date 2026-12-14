import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Search, ArrowUpDown, ChevronLeft, ChevronRight, PackagePlus } from 'lucide-react'
import { listShipments } from '@/lib/api'
import { PageHeader } from '@/features/portal/PageHeader'
import { QueryState } from '@/features/portal/QueryState'
import { Input } from '@/components/shadcn/input'
import { Button } from '@/components/shadcn/button'
import { Label } from '@/components/shadcn/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/shadcn/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shadcn/table'
import { Skeleton } from '@/components/shadcn/skeleton'
import { StatusBadge } from './status'
import { STATUS_KEYS } from './statuses'
import { formatDate, formatMoney } from '@/lib/format'

const ALL = 'te-gjitha'
const PAGE_SIZE = 10

/** Filters, sorting and page live in the URL; pagination is server-side. */
export default function ShipmentsPage() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const filters = {
    q: params.get('q') ?? '',
    status: params.get('statusi') ?? '',
    mode: params.get('menyra') ?? '',
    from: params.get('nga') ?? '',
    to: params.get('deri') ?? '',
    sort: params.get('rendit') ?? '-createdAt',
    page: Number(params.get('faqja') ?? 1),
  }
  const set = (patch) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) { if (v === '' || v === null || v === ALL) next.delete(k); else next.set(k, v) }
    if (!('faqja' in patch)) next.delete('faqja')
    setParams(next, { replace: true })
  }
  useEffect(() => {
    const id = setTimeout(() => { if (q !== filters.q) set({ q }) }, 300)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  const query = useQuery({
    queryKey: ['shipments', filters],
    queryFn: () => listShipments({ q: filters.q || undefined, status: filters.status || undefined, mode: filters.mode || undefined, from: filters.from || undefined, to: filters.to || undefined, sort: filters.sort, page: filters.page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  })
  const sortBy = (field) => set({ rendit: filters.sort === `-${field}` ? field : `-${field}` })
  const ariaSort = (field) => (filters.sort === field ? 'ascending' : filters.sort === `-${field}` ? 'descending' : 'none')

  return (
    <div className="px-4 pt-6 pb-16 sm:px-8">
      <PageHeader eyebrow={t('portal.nav.shipments')} title={t('shipments.title')} actions={<Button asChild><Link to="/app/dergese-e-re"><PackagePlus aria-hidden />{t('portal.newShipment')}</Link></Button>} />
      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-6 grid gap-3 rounded-[10px] border border-mist bg-white p-4 md:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
        <div className="grid gap-1.5">
          <Label htmlFor="s-q">{t('shipments.search')}</Label>
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-nardo-deep" />
            <Input id="s-q" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('shipments.searchPlaceholder')} />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="s-status">{t('shipments.status')}</Label>
          <Select value={filters.status || ALL} onValueChange={(v) => set({ statusi: v })}>
            <SelectTrigger id="s-status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>{t('shipments.all')}</SelectItem>
              {STATUS_KEYS.map((s) => <SelectItem key={s} value={s}>{t(`status.${s}`)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="s-mode">{t('shipments.mode')}</Label>
          <Select value={filters.mode || ALL} onValueChange={(v) => set({ menyra: v })}>
            <SelectTrigger id="s-mode"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>{t('shipments.all')}</SelectItem>
              {['road', 'sea', 'air'].map((m) => <SelectItem key={m} value={m}>{t(`modes.${m}`)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="s-from">{t('shipments.from')}</Label>
          <Input id="s-from" type="date" value={filters.from} onChange={(e) => set({ nga: e.target.value })} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="s-to">{t('shipments.to')}</Label>
          <Input id="s-to" type="date" value={filters.to} onChange={(e) => set({ deri: e.target.value })} />
        </div>
      </form>

      <div className="mt-6" aria-live="polite">
        <QueryState query={query} skeleton={<div className="grid gap-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>}>
          {(d) => d.items.length === 0 ? (
            <div className="rounded-[10px] border border-mist bg-white p-8 text-center">
              <p className="text-lg">{t('shipments.empty')}</p>
              <p className="mt-1 text-nardo-deep">{t('shipments.emptyHelp')}</p>
            </div>
          ) : (
            <>
              <p className="mb-2 text-[14px] text-nardo-deep">{t('shipments.count', { count: d.total })}</p>
              <div className="hidden rounded-[10px] border border-mist bg-white md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead aria-sort={ariaSort('number')}><button type="button" className="inline-flex min-h-11 items-center gap-1" onClick={() => sortBy('number')}>{t('shipments.number')}<ArrowUpDown aria-hidden className="size-3.5" /></button></TableHead>
                      <TableHead>{t('shipments.route')}</TableHead>
                      <TableHead>{t('shipments.mode')}</TableHead>
                      <TableHead>{t('shipments.status')}</TableHead>
                      <TableHead aria-sort={ariaSort('createdAt')}><button type="button" className="inline-flex min-h-11 items-center gap-1" onClick={() => sortBy('createdAt')}>{t('shipments.created')}<ArrowUpDown aria-hidden className="size-3.5" /></button></TableHead>
                      <TableHead className="text-right">{t('shipments.total')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {d.items.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell><Link className="font-mono text-[13px] underline-offset-4 hover:underline" to={`/app/dergesat/${s.id}`}>{s.number}</Link></TableCell>
                        <TableCell>{s.origin.city} → {s.destination.city}</TableCell>
                        <TableCell>{t(`modes.${s.mode}`)}</TableCell>
                        <TableCell><StatusBadge status={s.status} /></TableCell>
                        <TableCell className="num">{formatDate(s.createdAt)}</TableCell>
                        <TableCell className="text-right font-mono num">{s.total ? formatMoney(s.total, s.currency) : '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <ul className="grid gap-2 md:hidden">
                {d.items.map((s) => (
                  <li key={s.id}>
                    <Link to={`/app/dergesat/${s.id}`} className="grid gap-2 rounded-[10px] border border-mist bg-white p-4">
                      <div className="flex items-center justify-between gap-2"><span className="font-mono text-[13px]">{s.number}</span><StatusBadge status={s.status} /></div>
                      <span>{s.origin.city} → {s.destination.city}</span>
                      <span className="flex justify-between text-[14px] text-nardo-deep"><span>{t(`modes.${s.mode}`)} · {formatDate(s.createdAt)}</span><span className="font-mono num">{s.total ? formatMoney(s.total, s.currency) : ''}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
              <nav aria-label={t('shipments.pagination')} className="mt-4 flex items-center justify-between gap-3">
                <Button variant="outline" disabled={d.page <= 1} onClick={() => set({ faqja: d.page - 1 })}><ChevronLeft aria-hidden />{t('common.previous')}</Button>
                <span className="text-[14px]">{t('common.page', { page: d.page, pages: Math.max(1, Math.ceil(d.total / d.pageSize)) })}</span>
                <Button variant="outline" disabled={d.page * d.pageSize >= d.total} onClick={() => set({ faqja: d.page + 1 })}>{t('common.next')}<ChevronRight aria-hidden /></Button>
              </nav>
            </>
          )}
        </QueryState>
      </div>
    </div>
  )
}
