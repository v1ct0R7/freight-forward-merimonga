import { Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Seo } from '@/components/layout/Seo'
import { isAuthPath } from '@/features/auth/paths'
import { useMotionPrefs, useSmoothScroll } from '@/lib/motion'
import { Hero } from './Hero'
import { ModesSection } from './ModesSection'
import { CalculatorPreview } from './CalculatorPreview'
import { StepsSection } from './StepsSection'
import { ServicesCarousel } from './ServicesCarousel'
import { Statement } from './Statement'
import { Faq } from './Faq'

/** The main page. The login popup is a child route and opens on top of it. */
export default function LandingPage() {
  const { t } = useTranslation()
  const { reduced } = useMotionPrefs()
  const authOpen = isAuthPath(useLocation().pathname)
  useSmoothScroll(!reduced && !authOpen)
  return (
    <>
      {!authOpen && <Seo title={t('landing.seoTitle')} description={t('landing.seoDescription')} path="/" />}
      <Hero authOpen={authOpen} />
      <ModesSection />
      <CalculatorPreview />
      <StepsSection />
      <ServicesCarousel />
      <Statement />
      <Faq />
      <Outlet />
    </>
  )
}
