import { Navigate, Outlet, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSession, safeNext } from './session'
import { Logo } from '@/components/layout/Logo'
import { LanguageSwitch } from '@/components/layout/LanguageSwitch'
import { Seo } from '@/components/layout/Seo'
import { Skeleton } from '@/components/shadcn/skeleton'

/**
 * Full-screen nardo terminal scene behind a glass card. The orange route line
 * runs behind the card so the blur reads as glass. Guests only.
 */
export default function AuthLayout() {
  const { user, isLoading } = useSession()
  const [params] = useSearchParams()
  const { t } = useTranslation()
  if (user) return <Navigate to={safeNext(params.get('next')) ?? '/app'} replace />
  return (
    <div className="relative min-h-screen-d overflow-hidden bg-nardo text-white">
      <Seo title={t('auth.seoTitle')} noindex />
      <AuthBackdrop />
      <header className="relative z-10 flex items-center justify-between px-5 pt-4 md:px-10 md:pt-6">
        <Logo inverted />
        <LanguageSwitch className="text-white" />
      </header>
      <main id="main" className="relative z-10 flex min-h-[calc(100dvh-80px)] items-center justify-center px-5 py-10">
        {isLoading ? <Skeleton className="h-[520px] w-full max-w-[440px] bg-white/20" /> : <Outlet />}
      </main>
    </div>
  )
}

function AuthBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <picture>
        <source srcSet="/stills/auth.webp" type="image/webp" />
        <img src="/stills/auth.jpg" alt="" className="absolute inset-0 h-full w-full scale-105 object-cover blur-[3px]" onError={(e) => { e.currentTarget.style.display = 'none' }} />
      </picture>
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_100%,rgb(255_106_43/0.18),transparent_60%)]" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <path d="M-40 760 C 280 700, 420 520, 720 470 S 1180 330, 1500 180" fill="none" stroke="#FF6A2B" strokeWidth="5" strokeLinecap="round" />
        <path d="M-40 760 C 280 700, 420 520, 720 470 S 1180 330, 1500 180" fill="none" stroke="#FF6A2B" strokeWidth="18" strokeOpacity="0.18" strokeLinecap="round" />
        <circle cx="720" cy="470" r="9" fill="#FF6A2B" />
      </svg>
    </div>
  )
}
