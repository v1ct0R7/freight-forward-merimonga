import { Progress as P } from 'radix-ui'
import { cn } from '@/lib/utils'

function Progress({ className, value = 0, indicatorClassName, ...props }) {
  return (
    <P.Root value={value} className={cn('relative h-1.5 w-full overflow-hidden rounded-full bg-mist dark:bg-graphite', className)} {...props}>
      <P.Indicator className={cn('h-full bg-signal transition-transform', indicatorClassName)} style={{ transform: `translateX(-${100 - (value || 0)}%)` }} />
    </P.Root>
  )
}

export { Progress }
