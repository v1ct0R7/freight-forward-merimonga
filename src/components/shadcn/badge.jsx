import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva('inline-flex w-fit items-center gap-1 rounded-[4px] border px-2 py-0.5 text-xs font-medium whitespace-nowrap [&>svg]:size-3.5', {
  variants: {
    variant: {
      default: 'border-transparent bg-ink text-white',
      secondary: 'border-transparent bg-mist text-ink',
      outline: 'border-input text-foreground',
      success: 'border-transparent bg-success text-white',
      danger: 'border-transparent bg-danger text-white',
      signal: 'border-transparent bg-signal text-ink',
    },
  },
  defaultVariants: { variant: 'default' },
})

function Badge({ className, variant, ...props }) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
}

// eslint-disable-next-line react-refresh/only-export-components
export { Badge, badgeVariants }
