import { useTranslation } from 'react-i18next'
import { WifiOff, SearchX } from 'lucide-react'
import { Skeleton } from '@/components/shadcn/skeleton'
import { Button } from '@/components/shadcn/button'

/** Loading, error, offline and not-found states for one query. */
export function QueryState({ query, children, notFound, skeleton }) {
  const { t } = useTranslation()
  if (query.isLoading) return skeleton ?? <div className="grid gap-4"><Skeleton className="h-10 w-72" /><Skeleton className="h-64 w-full" /></div>
  if (query.isError) {
    const nf = query.error?.status === 404
    return (
      <div role="alert" className="grid max-w-xl gap-3 rounded-[10px] border border-mist bg-white p-6">
        {nf ? <SearchX aria-hidden className="size-8" /> : <WifiOff aria-hidden className="size-8" />}
        <p className="text-lg">{nf ? notFound ?? t('errors.notFound') : query.error?.offline ? t('common.offline') : t('common.errorLoad')}</p>
        {!nf && <Button variant="outline" className="justify-self-start" onClick={() => query.refetch()}>{t('common.retry')}</Button>}
      </div>
    )
  }
  return children(query.data)
}
