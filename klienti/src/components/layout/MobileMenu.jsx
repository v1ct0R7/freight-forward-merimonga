import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from '@/components/shadcn/sheet'
import { LanguageSwitch } from './LanguageSwitch'

/** Full-height navigation sheet for screens under 1024 px. Mounted open; closing unmounts it. */
export default function MobileMenu({ links, user, onLanding, onClose }) {
  const { t } = useTranslation()
  const item = 'flex min-h-12 items-center rounded-[6px] px-3 text-2xl hover:bg-white/10'
  return (
    <Sheet open onOpenChange={(open) => { if (!open) onClose() }}>
      <SheetContent side="right" className="bg-nardo-deep text-white" onCloseAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle className="text-white">{t('nav.menu')}</SheetTitle>
        </SheetHeader>
        <ul className="grid gap-1 px-3">
          {links.map((l) => (
            <li key={l.label}>
              <SheetClose asChild>
                {l.to ? <Link className={item} to={l.to}>{l.label}</Link> : <a className={item} href={l.href}>{l.label}</a>}
              </SheetClose>
            </li>
          ))}
        </ul>
        <div className="mt-auto grid gap-2 p-5">
          <SheetClose asChild>
            <Link to={user ? '/app' : '/hyr'} preventScrollReset={onLanding && !user} className="inline-flex h-12 items-center justify-center rounded-full bg-white text-[15px] font-medium text-ink">
              {user ? t('nav.panel') : t('nav.login')}
            </Link>
          </SheetClose>
          <LanguageSwitch className="justify-self-start text-white" />
        </div>
      </SheetContent>
    </Sheet>
  )
}
