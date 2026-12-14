import { Command as CommandPrimitive } from 'cmdk'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'

function Command({ className, ...props }) {
  return <CommandPrimitive data-slot="command" className={cn('flex h-full w-full flex-col overflow-hidden rounded-[6px] bg-popover text-popover-foreground', className)} {...props} />
}

function CommandInput({ className, ...props }) {
  return (
    <div className="flex items-center gap-2 border-b border-mist px-3">
      <Search aria-hidden className="size-4 shrink-0 opacity-60" />
      <CommandPrimitive.Input className={cn('flex h-11 w-full bg-transparent py-3 text-[15px] outline-none placeholder:text-nardo-deep/70', className)} {...props} />
    </div>
  )
}

function CommandList({ className, ...props }) {
  return <CommandPrimitive.List className={cn('max-h-72 overflow-y-auto overflow-x-hidden p-1', className)} {...props} />
}

function CommandEmpty(props) {
  return <CommandPrimitive.Empty className="py-6 text-center text-sm text-muted-foreground" {...props} />
}

function CommandGroup({ className, ...props }) {
  return <CommandPrimitive.Group className={cn('overflow-hidden p-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground', className)} {...props} />
}

function CommandItem({ className, ...props }) {
  return (
    <CommandPrimitive.Item
      className={cn('relative flex min-h-10 cursor-default items-center gap-2 rounded-[4px] px-2 py-2 text-[15px] outline-none select-none data-[selected=true]:bg-mist data-[disabled=true]:opacity-50', className)}
      {...props}
    />
  )
}

function CommandSeparator({ className, ...props }) {
  return <CommandPrimitive.Separator className={cn('-mx-1 h-px bg-mist', className)} {...props} />
}

export { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandSeparator }
