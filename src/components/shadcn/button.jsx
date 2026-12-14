import { Slot } from 'radix-ui'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[6px] text-sm font-medium transition-[background,color,box-shadow,transform] outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4 active:translate-y-px',
  {
    variants: {
      variant: {
        default: 'bg-signal text-ink hover:bg-[#ff7d45] active:bg-[#f25d1f]',
        dark: 'bg-ink text-white hover:bg-graphite',
        light: 'bg-white text-ink hover:bg-fog',
        destructive: 'bg-danger text-white hover:bg-[#9a2019]',
        outline: 'border border-input bg-transparent text-foreground hover:bg-mist/60',
        secondary: 'bg-mist text-ink hover:bg-[#cfd2d3]',
        ghost: 'text-foreground hover:bg-mist/60',
        link: 'text-signal-deep underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-11 px-4',
        sm: 'h-9 px-3 text-[13px]',
        lg: 'h-12 px-6 text-base',
        icon: 'size-11',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? Slot.Root : 'button'
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

// eslint-disable-next-line react-refresh/only-export-components
export { Button, buttonVariants }
