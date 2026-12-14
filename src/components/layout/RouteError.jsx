import { useRouteError, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export function RouteError() {
  const error = useRouteError()
  const { t } = useTranslation()
  // Chunk load failures after a deploy: a reload fixes them.
  const chunk = /dynamically imported module|Importing a module script failed/i.test(String(error?.message))
  return (
    <main id="main" className="grid min-h-screen-d place-items-center bg-fog p-6">
      <div className="max-w-md text-center">
        <h1 className="text-title">{t('errors.title')}</h1>
        <p className="mt-3 text-nardo-deep">{chunk ? t('errors.chunk') : t('errors.generic')}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={() => window.location.reload()} className="h-11 rounded-[6px] bg-ink px-4 text-white">{t('errors.reload')}</button>
          <Link to="/" className="inline-flex h-11 items-center rounded-[6px] border border-input px-4">{t('errors.home')}</Link>
        </div>
      </div>
    </main>
  )
}
