import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CalendarDays } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/shadcn/popover'
import { Calendar } from '@/components/shadcn/calendar'
import { Button } from '@/components/shadcn/button'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

const toIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const fromIso = (s) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T12:00:00`) : undefined)

/** Date picker storing yyyy-mm-dd. Keyboard: arrows move days, Enter selects. */
export function DateField({ id, value, onChange, onBlur, invalid, describedBy, minDate, buttonRef }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const selected = fromIso(value)
  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) onBlur?.() }}>
      <PopoverTrigger asChild>
        <Button
          ref={buttonRef}
          id={id}
          type="button"
          variant="outline"
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn('w-full justify-start bg-card px-3 font-normal aria-invalid:border-danger', !selected && 'text-nardo-deep/80')}
        >
          <CalendarDays aria-hidden />
          {selected ? formatDate(value, { dateStyle: 'full' }) : t('wizard.route.pickDate')}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="start">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          disabled={minDate ? { before: fromIso(minDate) } : undefined}
          onSelect={(d) => { if (d) { onChange(toIso(d)); setOpen(false) } }}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  )
}

