import { Dialog as DialogPrimitive } from 'radix-ui'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

const Dialog = DialogPrimitive.Root
const DialogTrigger = DialogPrimitive.Trigger
const DialogClose = DialogPrimitive.Close
const DialogPortal = DialogPrimitive.Portal

function DialogOverlay({ className, ...props }) {
  return <DialogPrimitive.Overlay className={cn('fixed inset-0 z-50 bg-ink/60 data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out', className)} {...props} />
}

function DialogContent({ className, children, showClose = true, ...props }) {
  const { t } = useTranslation()
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-lenis-prevent
        className={cn(
          'fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2.5rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-[10px] bg-card p-6 text-card-foreground shadow-pop data-[state=open]:animate-fade-in',
          className,
        )}
        {...props}
      >
        {children}
        {showClose && (
          <DialogPrimitive.Close className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-[6px] opacity-80 hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring">
            <X aria-hidden className="size-5" />
            <span className="sr-only">{t('common.close')}</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

const DialogHeader = ({ className, ...p }) => <div className={cn('grid gap-1.5 pr-10', className)} {...p} />
const DialogFooter = ({ className, ...p }) => <div className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)} {...p} />
const DialogTitle = ({ className, ...p }) => <DialogPrimitive.Title className={cn('text-title', className)} {...p} />
const DialogDescription = ({ className, ...p }) => <DialogPrimitive.Description className={cn('text-[15px] text-muted-foreground', className)} {...p} />

export { Dialog, DialogTrigger, DialogClose, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription, DialogOverlay, DialogPortal }
