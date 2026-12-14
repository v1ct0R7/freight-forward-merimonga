import { CircleAlert, TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Label } from './label'

/** Field layout: label always visible, description, control, error with icon and text. */
function Field({ className, ...props }) {
  return <div data-slot="field" className={cn('grid gap-1.5', className)} {...props} />
}

function FieldLabel({ className, optional, children, ...props }) {
  const { t } = useTranslation()
  return (
    <Label className={cn('text-[14px]', className)} {...props}>
      {children}
      {optional && <span className="font-normal text-muted-foreground">({t('common.optional')})</span>}
    </Label>
  )
}

function FieldDescription({ className, ...props }) {
  return <p data-slot="field-description" className={cn('text-[13px] text-muted-foreground', className)} {...props} />
}

/** Error message: a translation key or text. Never colour alone: icon + text. */
function FieldError({ id, message, className, values }) {
  const { t } = useTranslation()
  if (!message) return null
  return (
    <p id={id} role="alert" className={cn('flex items-start gap-1.5 text-[13px] font-medium text-danger dark:text-danger-soft', className)}>
      <CircleAlert aria-hidden className="mt-px size-4 shrink-0" />
      <span>{t(message, values)}</span>
    </p>
  )
}

function FieldWarning({ id, message, className }) {
  const { t } = useTranslation()
  if (!message) return null
  return (
    <p id={id} className={cn('flex items-start gap-1.5 text-[13px] text-nardo-deep dark:text-steel', className)}>
      <TriangleAlert aria-hidden className="mt-px size-4 shrink-0 text-signal-deep dark:text-signal" />
      <span>{t(message)}</span>
    </p>
  )
}

function FieldSet({ className, ...props }) {
  return <fieldset className={cn('grid gap-4 border-0 p-0 m-0 min-w-0', className)} {...props} />
}

function FieldLegend({ className, ...props }) {
  return <legend className={cn('mb-2 text-base font-medium', className)} {...props} />
}

export { Field, FieldLabel, FieldDescription, FieldError, FieldWarning, FieldSet, FieldLegend }
