import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Search, PackageSearch, WifiOff } from 'lucide-react'
import { track } from '@/lib/api'
import { Seo } from '@/components/layout/Seo'
import { Input } from '@/components/shadcn/input'
import { Button } from '@/components/shadcn/button'
import { Field, FieldLabel, FieldDescription } from '@/components/shadcn/field'
import { Skeleton } from '@/components/shadcn/skeleton'
import { TrackingMap } from './TrackingMap'
import { StatusPanel } from './StatusPanel'
import { Timeline, RouteList } from './Timeline'
import { mapboxToken } from '@/lib/mapbox'

export default function TrackingPage() {
  const { t } = useTranslation()
  const { number } = useParams()
  const navigate = useNavigate()
  const [value, setValue] = useState(number ?? '')
  const [shownNumber, setShownNumber] = useState(number)
  if (shownNumber !== number) {
    setShownNumber(number)
    setValue(number ?? '')
  }
  const q = useQuery({ queryKey: ['tracking', number], queryFn: () => track(number), enabled: Boolean(number), retry: (n, e) => e?.status !== 404 && n < 2 })

  return (
    <div data-nav-theme="light" className="bg-fog">
      <Seo title={number ? t('tracking.titleWith', { number }) : t('tracking.title')} description={t('tracking.description')} path="/gjurmo" />
      <section className="mx-auto max-w-[1280px] px-5 pt-32 pb-10 md:px-10 lg:pt-44">
        <p className="text-eyebrow text-nardo-deep">{t('nav.track')}</p>
        <h1 className="mt-2 text-section">{t('tracking.title')}</h1>
        <form
          className="mt-8 max-w-2xl"
          role="search"
          onSubmit={(e) => { e.preventDefault(); const v = value.trim().toUpperCase(); if (v) navigate(`/gjurmo/${encodeURIComponent(v)}`) }}
        >
          <Field>
            <FieldLabel htmlFor="track-number">{t('tracking.numberLabel')}</FieldLabel>
            <div className="flex gap-2">
              <Input id="track-number" className="font-mono uppercase" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" spellCheck={false} aria-describedby="track-help" />
              <Button type="submit" variant="dark"><Search aria-hidden />{t('tracking.search')}</Button>
            </div>
            <FieldDescription id="track-help">{t('tracking.numberHelp')}</FieldDescription>
          </Field>
        </form>
      </section>

      {number && (
        <section aria-live="polite" className="mx-auto max-w-[1280px] px-5 pb-24 md:px-10">
          {q.isLoading && <Skeleton className="h-[420px] w-full" />}
          {q.isError && (
            <div className="grid max-w-2xl gap-3 rounded-[10px] border border-mist bg-white p-6">
              {q.error?.status === 404 ? <PackageSearch aria-hidden className="size-8" /> : <WifiOff aria-hidden className="size-8" />}
              <h2 className="text-title">{q.error?.status === 404 ? t('tracking.notFoundTitle') : t('errors.title')}</h2>
              <p className="text-nardo-deep">{q.error?.status === 404 ? t('tracking.notFoundBody') : t('errors.network')}</p>
              {q.error?.status !== 404 && <Button variant="outline" className="justify-self-start" onClick={() => q.refetch()}>{t('common.retry')}</Button>}
            </div>
          )}
          {q.data && (
            <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
              {mapboxToken() ? (
                <TrackingMap
                  data={q.data}
                  className="h-[65dvh] min-h-[420px] overflow-hidden rounded-[10px]"
                  fallback={<RouteList data={q.data} />}
                >
                  <StatusPanel data={q.data} className="absolute top-4 left-4 w-[min(340px,calc(100%-2rem))]" />
                </TrackingMap>
              ) : (
                <div className="grid content-start gap-6">
                  <StatusPanel data={q.data} solid />
                  <div className="rounded-[10px] border border-mist bg-white p-5"><RouteList data={q.data} /></div>
                </div>
              )}
              <div>
                <h2 className="text-eyebrow text-nardo-deep">{t('tracking.events')}</h2>
                <div className="mt-4"><Timeline events={q.data.events} /></div>
                <p className="mt-8 text-[14px] text-nardo-deep">{t('tracking.privacy')}</p>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
