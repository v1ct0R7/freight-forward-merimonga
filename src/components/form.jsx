import { forwardRef, useEffect, useRef } from 'react'
import { useFormContext, Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { CircleAlert } from 'lucide-react'
import { Field, FieldLabel, FieldDescription, FieldError, FieldWarning } from '@/components/shadcn/field'
import { Input } from '@/components/shadcn/input'
import { cn } from '@/lib/utils'
import { fieldId, useFieldA11y, flattenErrors } from './formUtils'

/** Text-like input registered with react-hook-form. Labels are always visible. */
export const TextField = forwardRef(function TextField({ name, label, description, optional, warning, className, inputClassName, suffix, rules, ...props }, _ref) {
  const { register } = useFormContext()
  const { id, error, describedBy, invalid } = useFieldA11y(name, { description, warning })
  return (
    <Field className={className}>
      <FieldLabel htmlFor={id} optional={optional}>{label}</FieldLabel>
      <div className="relative">
        <Input id={id} aria-invalid={invalid || undefined} aria-describedby={describedBy} className={cn(suffix && 'pr-12', inputClassName)} {...register(name, rules)} {...props} />
        {suffix && <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono text-[12px] text-nardo-deep">{suffix}</span>}
      </div>
      {description && <FieldDescription id={`${id}-desc`}>{description}</FieldDescription>}
      <FieldError id={`${id}-err`} message={error?.message} />
      <FieldWarning id={`${id}-warn`} message={warning} />
    </Field>
  )
})

/** Any custom control through a Controller; render receives field props and a11y ids. */
export function ControlledField({ name, label, description, optional, warning, className, render, hideLabel = false }) {
  const { control } = useFormContext()
  const a = useFieldA11y(name, { description, warning })
  return (
    <Field className={className}>
      {label && <FieldLabel htmlFor={a.id} optional={optional} className={hideLabel ? 'sr-only' : undefined}>{label}</FieldLabel>}
      <Controller name={name} control={control} render={({ field }) => render({ field, ...a })} />
      {description && <FieldDescription id={`${a.id}-desc`}>{description}</FieldDescription>}
      <FieldError id={`${a.id}-err`} message={a.error?.message} />
      <FieldWarning id={`${a.id}-warn`} message={warning} />
    </Field>
  )
}


/** Summary at the top of a form after a failed submit, linking to each error. */
export function ErrorSummary({ errors, labels = {}, submitCount }) {
  const { t } = useTranslation()
  const ref = useRef(null)
  const list = flattenErrors(errors)
  useEffect(() => {
    if (submitCount > 0 && list.length > 0) ref.current?.scrollIntoView({ block: 'nearest' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitCount])
  if (submitCount === 0 || list.length === 0) return null
  return (
    <div ref={ref} role="alert" aria-labelledby="error-summary-title" className="rounded-[10px] border-2 border-danger bg-white p-4 text-ink">
      <h2 id="error-summary-title" className="flex items-center gap-2 text-base font-medium">
        <CircleAlert aria-hidden className="size-5 text-danger" />
        {t('summary.title', { count: list.length })}
      </h2>
      <ul className="mt-2 grid gap-1">
        {list.map((e) => (
          <li key={e.name}>
            <a
              className="text-[14px] text-danger underline underline-offset-2"
              href={`#${fieldId(e.name)}`}
              onClick={(ev) => {
                ev.preventDefault()
                const el = document.getElementById(fieldId(e.name))
                el?.focus()
                el?.scrollIntoView({ block: 'center' })
              }}
            >
              {labels[e.name] ? `${labels[e.name]}: ` : ''}{t(e.message)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

