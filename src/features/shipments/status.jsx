import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { STATUSES } from './statuses'

export function StatusBadge({ status, className }) {
  const { t } = useTranslation()
  const s = STATUSES[status] ?? STATUSES.draft
  const Icon = s.icon
  return (
    <span className={cn('inline-flex w-fit items-center gap-1.5 rounded-[4px] px-2 py-1 text-[13px] font-medium whitespace-nowrap', s.cls, className)} data-status={status}>
      <Icon aria-hidden className="size-3.5" />
      {t(`status.${status}`)}
    </span>
  )
}
