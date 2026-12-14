import { useTranslation } from 'react-i18next'
import { setLanguage } from '@/app/i18n'
import { cn } from '@/lib/utils'

/** Two-line mono button: current language over the other. */
export function LanguageSwitch({ className }) {
  const { i18n, t } = useTranslation()
  const next = i18n.language === 'en' ? 'sq' : 'en'
  return (
    <button
      type="button"
      onClick={() => setLanguage(next)}
      className={cn('grid min-h-11 min-w-11 place-items-center rounded-[6px] px-2 font-mono text-[11px] leading-[1.15] uppercase outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}
    >
      <span className="sr-only">{t('nav.switchLanguage', { lng: next === 'en' ? 'English' : 'Shqip' })}: </span>
      <span className="font-semibold">{i18n.language}</span>
      <span>{next}</span>
    </button>
  )
}
