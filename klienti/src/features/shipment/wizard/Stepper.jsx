import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

/** A real sequence, so steps are numbered. Earlier steps can be revisited. */
export function Stepper({ steps, current, onGo }) {
  const { t } = useTranslation()
  return (
    <nav aria-label={t('wizard.progress')}>
      <ol className="flex gap-1 overflow-x-auto pb-1 sm:gap-2" data-lenis-prevent>
        {steps.map((s, i) => {
          const done = i < current
          const active = i === current
          return (
            <li key={s} className="min-w-0 flex-1">
              <button
                type="button"
                disabled={i > current}
                onClick={() => onGo(i)}
                aria-current={active ? 'step' : undefined}
                className={cn(
                  'group flex min-h-11 w-full items-center gap-2 border-t-2 pt-2 text-left text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-[14px]',
                  active ? 'border-signal text-ink' : done ? 'border-ink text-ink' : 'border-mist text-nardo-deep',
                )}
              >
                <span className={cn('inline-flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px]', active ? 'bg-ink text-white' : done ? 'bg-ink text-white' : 'border border-nardo-deep')}>
                  {done ? <Check aria-hidden className="size-3.5" /> : i + 1}
                </span>
                <span className={cn('truncate', !active && 'hidden md:inline')}>{t(`wizard.steps.${s}`)}</span>
                {done && <span className="sr-only">{t('wizard.completed')}</span>}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
