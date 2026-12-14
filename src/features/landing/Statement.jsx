import { useTranslation } from 'react-i18next'
import { Notch } from '@/components/Notch'
import { COMPANY } from '@/config/company'
import { Still } from './Still'

/** Full-width dark image entered through the notch, with one sentence. No invented quotes. */
export function Statement() {
  const { t } = useTranslation()
  return (
    <section data-nav-theme="dark" className="relative bg-ink text-white">
      <Notch direction="up" fill="var(--color-ink)" />
      <div className="relative flex min-h-[80dvh] items-center overflow-hidden">
        <Still name="statement" width={1920} height={1080} className="absolute inset-0 h-full w-full opacity-80" />
        <div aria-hidden className="absolute inset-0 bg-ink/40" />
        <p className="relative mx-auto max-w-[1360px] px-5 text-center text-section text-balance sm:px-10">
          {COMPANY.statement ?? t('landing.statement')}
        </p>
      </div>
      <Notch direction="down" fill="var(--color-ink)" />
    </section>
  )
}
