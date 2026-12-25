import { NavigationMenu as P } from 'radix-ui'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const itemStyle = 'inline-flex h-10 items-center justify-center gap-1 rounded-full px-4 text-[14px] font-medium outline-none transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white data-[state=open]:bg-white/15'

function NavigationMenu({ className, children, ...props }) {
  return (
    <P.Root data-slot="navigation-menu" className={cn('relative flex items-center justify-center', className)} {...props}>
      {children}
      <div className="absolute top-full left-1/2 -translate-x-1/2 pt-4">
        <P.Viewport className="relative h-[var(--radix-navigation-menu-viewport-height)] w-[var(--radix-navigation-menu-viewport-width)] overflow-hidden rounded-[20px] border border-white/20 bg-nardo-deep text-white shadow-float transition-[width,height] duration-200 data-[state=closed]:animate-fade-out data-[state=open]:animate-menu-in" />
      </div>
    </P.Root>
  )
}

const NavigationMenuList = ({ className, ...p }) => <P.List className={cn('flex items-center gap-0.5', className)} {...p} />
const NavigationMenuItem = P.Item

function NavigationMenuTrigger({ className, children, ...props }) {
  return (
    <P.Trigger className={cn(itemStyle, 'group', className)} {...props}>
      {children}
      <ChevronDown aria-hidden className="size-4 transition-transform duration-200 group-data-[state=open]:rotate-180" />
    </P.Trigger>
  )
}

const NavigationMenuContent = ({ className, ...p }) => <P.Content className={cn('absolute top-0 left-0 p-2.5', className)} {...p} />
const NavigationMenuLink = ({ className, plain = false, ...p }) => <P.Link className={cn(!plain && itemStyle, className)} {...p} />

export { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink }
