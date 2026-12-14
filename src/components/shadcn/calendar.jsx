import { DayPicker } from 'react-day-picker'
import { sq, enGB } from 'react-day-picker/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { buttonVariants } from './button'

function Calendar({ className, classNames, showOutsideDays = true, ...props }) {
  const { i18n } = useTranslation()
  return (
    <DayPicker
      locale={i18n.language === 'en' ? enGB : sq}
      showOutsideDays={showOutsideDays}
      className={cn('p-1', className)}
      classNames={{
        months: 'relative flex flex-col gap-4',
        month: 'flex flex-col gap-3',
        month_caption: 'flex h-10 items-center justify-center text-[15px] font-medium capitalize',
        nav: 'absolute inset-x-0 top-0 flex items-center justify-between',
        button_previous: cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'size-10'),
        button_next: cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'size-10'),
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'w-10 text-[12px] font-normal text-muted-foreground',
        week: 'mt-1 flex w-full',
        day: 'size-10 p-0 text-center text-[14px]',
        day_button: 'size-10 rounded-[6px] outline-none hover:bg-mist focus-visible:ring-2 focus-visible:ring-ring aria-selected:bg-ink aria-selected:text-white num',
        selected: '',
        today: 'font-semibold underline underline-offset-4',
        outside: 'text-steel',
        disabled: 'text-steel line-through opacity-60',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => (orientation === 'left' ? <ChevronLeft aria-hidden className="size-4" /> : <ChevronRight aria-hidden className="size-4" />),
      }}
      {...props}
    />
  )
}

export { Calendar }
