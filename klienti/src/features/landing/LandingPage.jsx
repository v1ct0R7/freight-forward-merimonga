import { useTranslation } from 'react-i18next'
import { Seo } from '@/components/layout/Seo'
import { useMotionPrefs, useSmoothScroll } from '@/lib/motion'
import { Hero } from './Hero'
import { ModesSection } from './ModesSection'
import { CalculatorPreview } from './CalculatorPreview'
import { StepsSection } from './StepsSection'
import { ServicesCarousel } from './ServicesCarousel'
import { Statement } from './Statement'
import { Faq } from './Faq'

export default function LandingPage() {
  const { t } = useTranslation()
  const { reduced } = useMotionPrefs()
  useSmoothScroll(!reduced)
  return (
    <>
      <Seo title={t('landing.seoTitle')} description={t('landing.seoDescription')} path="/" />
      <Hero />
      <ModesSection />
      <CalculatorPreview />
      <StepsSection />
      <ServicesCarousel />
      <Statement />
      <Faq />
    </>
  )
}
