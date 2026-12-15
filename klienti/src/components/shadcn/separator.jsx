import { Separator as P } from 'radix-ui'
import { cn } from '@/lib/utils'

function Separator({ className, orientation = 'horizontal', decorative = true, ...props }) {
  return (
    <P.Root
      decorative={decorative}
      orientation={orientation}
      className={cn('shrink-0 bg-mist dark:bg-white/15', orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px', className)}
      {...props}
    />
  )
}

export { Separator }
