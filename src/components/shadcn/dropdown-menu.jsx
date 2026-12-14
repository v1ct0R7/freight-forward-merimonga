import { DropdownMenu as P } from 'radix-ui'
import { cn } from '@/lib/utils'

const DropdownMenu = P.Root
const DropdownMenuTrigger = P.Trigger

function DropdownMenuContent({ className, sideOffset = 6, ...props }) {
  return (
    <P.Portal>
      <P.Content sideOffset={sideOffset} className={cn('z-50 min-w-48 overflow-hidden rounded-[6px] border border-mist bg-popover p-1 text-popover-foreground shadow-pop data-[state=open]:animate-fade-in', className)} {...props} />
    </P.Portal>
  )
}

function DropdownMenuItem({ className, ...props }) {
  return <P.Item className={cn('relative flex min-h-10 cursor-default items-center gap-2 rounded-[4px] px-2 text-[15px] outline-none select-none focus:bg-mist data-[disabled]:opacity-50 [&_svg]:size-4', className)} {...props} />
}

const DropdownMenuLabel = ({ className, ...p }) => <P.Label className={cn('px-2 py-1.5 text-eyebrow text-muted-foreground', className)} {...p} />
const DropdownMenuSeparator = ({ className, ...p }) => <P.Separator className={cn('-mx-1 my-1 h-px bg-mist', className)} {...p} />

export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator }
