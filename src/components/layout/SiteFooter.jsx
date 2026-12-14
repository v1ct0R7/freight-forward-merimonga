import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { COMPANY } from '@/config/company'
import { Logo } from './Logo'
import { Notch } from '@/components/Notch'

export function SiteFooter() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()
  const contact = [
    COMPANY.address && { label: t('footer.address'), value: COMPANY.address },
    COMPANY.phone && { label: t('footer.phone'), value: <a href={`tel:${COMPANY.phone}`}>{COMPANY.phone}</a> },
    COMPANY.email && { label: t('footer.email'), value: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> },
    COMPANY.hours && { label: t('footer.hours'), value: COMPANY.hours },
  ].filter(Boolean)
  return (
    <footer data-nav-theme="dark" className="dark relative mt-[28px] bg-ink text-white">
      <Notch direction="up" fill="var(--color-ink)" />
      <div className="mx-auto grid max-w-[1280px] gap-12 px-5 pt-20 pb-10 md:px-10 lg:grid-cols-[1.2fr_1fr_1fr]">
        <div className="grid content-start gap-4">
          <Logo inverted />
          <p className="measure text-steel">{t('footer.tagline')}</p>
        </div>
        <nav aria-label={t('footer.navLabel')}>
          <h2 className="text-eyebrow text-steel">{t('footer.explore')}</h2>
          <ul className="mt-4 grid gap-1">
            <li><a className="inline-flex min-h-11 items-center hover:underline" href="/#sherbimet">{t('nav.services')}</a></li>
            <li><a className="inline-flex min-h-11 items-center hover:underline" href="/#si-funksionon">{t('nav.how')}</a></li>
            <li><Link className="inline-flex min-h-11 items-center hover:underline" to="/gjurmo">{t('nav.track')}</Link></li>
            <li><a className="inline-flex min-h-11 items-center hover:underline" href="/#pyetje">{t('nav.faq')}</a></li>
            <li><Link className="inline-flex min-h-11 items-center hover:underline" to="/hyr">{t('nav.login')}</Link></li>
          </ul>
        </nav>
        {contact.length > 0 && (
          <div>
            <h2 className="text-eyebrow text-steel">{t('footer.contact')}</h2>
            <dl className="mt-4 grid gap-3">
              {contact.map((c) => (
                <div key={c.label}>
                  <dt className="text-sm text-steel">{c.label}</dt>
                  <dd className="m-0">{c.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-6 text-sm text-steel md:px-10">
        <p>© {year} {COMPANY.legalName ?? COMPANY.name}</p>
        <ul className="flex gap-4">
          {COMPANY.termsUrl && <li><a href={COMPANY.termsUrl} className="hover:underline">{t('footer.terms')}</a></li>}
          {COMPANY.privacyUrl && <li><a href={COMPANY.privacyUrl} className="hover:underline">{t('footer.privacy')}</a></li>}
        </ul>
      </div>
    </footer>
  )
}
