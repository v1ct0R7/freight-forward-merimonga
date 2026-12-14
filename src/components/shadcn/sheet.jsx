import { Dialog as SheetPrimitive } from 'radix-ui'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

const Sheet = SheetPrimitive.Root
const SheetTrigger = SheetPrimitive.Trigger
const SheetClose = SheetPrimitive.Close

function SheetContent({ className, children, side = 'right', ...props }) {
  const { t } = useTranslation()
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/60 data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out" />
      <SheetPrimitive.Content
        data-lenis-prevent
        className={cn(
          'fixed z-50 flex flex-col gap-4 overflow-y-auto bg-card text-card-foreground shadow-pop',
          side === 'right' && 'inset-y-0 right-0 h-screen-d w-full max-w-sm data-[state=open]:animate-slide-in-right data-[state=closed]:animate-slide-out-right',
          side === 'bottom' && 'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-[10px] data-[state=open]:animate-fade-in',
          className,
        )}
        {...props}
      >
        {children}
        <SheetPrimitive.Close className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-[6px] opacity-80 hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring">
          <X aria-hidden className="size-5" />
          <span className="sr-only">{t('common.close')}</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  )
}

const SheetHeader = ({ className, ...p }) => <div className={cn('grid gap-1.5 p-5 pr-14', className)} {...p} />
const SheetTitle = ({ className, ...p }) => <SheetPrimitive.Title className={cn('text-lg font-medium', className)} {...p} />
const SheetDescription = ({ className, ...p }) => <SheetPrimitive.Description className={cn('text-sm text-muted-foreground', className)} {...p} />

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetDescription }
