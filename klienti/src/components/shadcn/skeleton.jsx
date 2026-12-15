import { cn } from '@/lib/utils'

function Skeleton({ className, ...props }) {
  return <div data-slot="skeleton" aria-hidden className={cn('animate-pulse rounded-[6px] bg-mist dark:bg-graphite', className)} {...props} />
}

export { Skeleton }
