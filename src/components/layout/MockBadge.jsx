import { useTranslation } from 'react-i18next'

/** Permanent label while mocks are active. Never rendered in production. */
export function MockBadge() {
  const { t } = useTranslation()
  if (!import.meta.env.DEV || !window.__DERGESA_MOCKS__ || window.__DERGESA_STILLS__) return null
  return (
    <div role="note" className="pointer-events-none fixed top-0 left-1/2 z-[90] -translate-x-1/2 rounded-b-[4px] bg-ink px-2 py-0.5 font-mono text-[10px] tracking-wide text-white uppercase">
      {t('common.sampleData')}
    </div>
  )
}
