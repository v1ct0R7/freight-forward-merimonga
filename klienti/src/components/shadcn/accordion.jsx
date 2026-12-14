import { Accordion as AccordionPrimitive } from 'radix-ui'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

const Accordion = AccordionPrimitive.Root

function AccordionItem({ className, ...props }) {
  return <AccordionPrimitive.Item data-slot="accordion-item" className={cn('border-b border-mist', className)} {...props} />
}

function AccordionTrigger({ className, children, headingLevel = 3, ...props }) {
  const H = `h${headingLevel}`
  return (
    <AccordionPrimitive.Header asChild>
      <H className="flex">
        <AccordionPrimitive.Trigger
          data-slot="accordion-trigger"
          className={cn(
            'flex min-h-14 flex-1 items-center justify-between gap-4 py-4 text-left text-lg font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring [&[data-state=open]>svg]:rotate-45',
            className,
          )}
          {...props}
        >
          {children}
          <Plus aria-hidden className="size-5 shrink-0 transition-transform duration-200" />
        </AccordionPrimitive.Trigger>
      </H>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({ className, children, ...props }) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="overflow-hidden text-[16px] data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
      {...props}
    >
      <div className={cn('measure pb-5 text-nardo-deep dark:text-steel', className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
