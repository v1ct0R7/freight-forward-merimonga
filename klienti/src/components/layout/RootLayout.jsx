import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import { SESSION_KEY } from '@/features/auth/session'

/** Root: scroll restoration, skip link, session-expiry handling, language-aware <html>. */
export function RootLayout() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const qc = useQueryClient()

  useEffect(() => {
    let off = () => {}
    let alive = true
    import('@/lib/api').then(({ onSessionExpired }) => {
      if (!alive) return
      off = onSessionExpired(() => {
        if (!qc.getQueryData(SESSION_KEY)) return
        qc.setQueryData(SESSION_KEY, null)
        import('sonner').then(({ toast }) => toast(t('auth.expired')))
        navigate(`/hyr?arsye=skadoi&next=${encodeURIComponent(location.pathname + location.search)}`)
      })
    })
    return () => { alive = false; off() }
  }, [qc, navigate, location, t])

  return (
    <>
      <a href="#main" className="sr-only-focusable fixed top-2 left-2 z-[100] rounded-[6px] bg-ink px-4 py-3 text-white outline-2 outline-offset-2 outline-ring">{t('common.skip')}</a>
      <ScrollRestoration />
      <Outlet />
    </>
  )
}
