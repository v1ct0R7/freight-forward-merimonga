import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Check, Globe, Menu } from 'lucide-react'
import { setLanguage } from '@/app/i18n'
import { Glass } from '@/components/Glass'
import { Logo } from './Logo'
import { Button } from '@/components/shadcn/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/shadcn/dropdown-menu'
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from '@/components/shadcn/navigation-menu'
import { useSession } from '@/features/auth/session'
import { isAuthPath } from '@/features/auth/paths'
import { wizardProps } from '@/features/landing/links'
import { Still } from '@/features/landing/Still'
import { cn } from '@/lib/utils'

const NAV_Y = 50
const MODES = ['road', 'sea', 'air']
const ghost = 'inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[14px] font-medium outline-none transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white data-[state=open]:bg-white/15'

// The full-height menu (Radix dialog) loads only when it is opened.
const MobileMenu = lazy(() => import('./MobileMenu'))

/** The data-nav-theme of the section under the bar (light sections need denser glass), and whether the page is scrolled. */
function useNavState(defaultTheme) {
  const [theme, setTheme] = useState(defaultTheme)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const sections = document.querySelectorAll('[data-nav-theme]')
      let found = defaultTheme
      for (const s of sections) {
        const r = s.getBoundingClientRect()
        if (r.top <= NAV_Y && r.bottom >= NAV_Y) found = s.getAttribute('data-nav-theme')
      }
      setTheme(found)
      setScrolled(window.scrollY > 60)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check) }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    const t = setTimeout(check, 300)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); clearTimeout(t) }
  }, [defaultTheme, location.pathname])
  return { theme, scrolled }
}

/** "Services" panel: the three ways to ship, each with its picture. */
function ServicesPanel({ user, onLanding, allHref }) {
  const { t } = useTranslation()
  return (
    <div className="w-[640px]">
      <ul className="grid grid-cols-3 gap-2.5">
        {MODES.map((mode) => (
          <li key={mode}>
            <NavigationMenuLink plain asChild>
              <Link {...wizardProps(user, mode)} preventScrollReset={onLanding && !user} className="group relative flex h-44 items-end overflow-hidden rounded-[12px] bg-ink p-4 outline-none focus-visible:ring-2 focus-visible:ring-white">
                <Still name={`card-${mode}`} width={1600} height={1000} className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105" />
                <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(18_20_22/0.92),rgb(18_20_22/0.35)_55%,transparent)]" />
                <span className="relative grid gap-0.5">
                  <span className="text-[17px] font-medium">{t(`modes.${mode}`)}</span>
                  <span className="text-[13px] leading-snug text-white/90">{t(`landing.modes.cards.${mode}.title`)}</span>
                </span>
              </Link>
            </NavigationMenuLink>
          </li>
        ))}
      </ul>
      <NavigationMenuLink plain asChild>
        <a href={allHref} className="mt-2.5 flex min-h-12 items-center justify-between rounded-[12px] px-4 text-[15px] outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white">
          {t('landing.services.title')}<ArrowRight aria-hidden className="size-4" />
        </a>
      </NavigationMenuLink>
    </div>
  )
}

function LanguageMenu() {
  const { t, i18n } = useTranslation()
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger className={cn(ghost, 'hidden px-3 uppercase lg:inline-flex')}>
        <Globe aria-hidden className="size-4" /><span className="sr-only">{t('nav.language')}: </span>{i18n.language}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={18} className="min-w-40 rounded-[14px] border-white/20 bg-nardo-deep p-1.5 text-white">
        {[['sq', 'Shqip'], ['en', 'English']].map(([id, name]) => (
          <DropdownMenuItem key={id} lang={id} onSelect={() => setLanguage(id)} className="justify-between rounded-[9px] px-3 focus:bg-white/15">
            {name}{i18n.language === id && <Check aria-hidden />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Floating header in nardo grey glass. It gets narrower once the page is scrolled. */
export function SiteNav() {
  const { t } = useTranslation()
  const { user } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef(null)
  const location = useLocation()
  const onLanding = location.pathname === '/' || isAuthPath(location.pathname)
  const { theme, scrolled } = useNavState(onLanding ? 'dark' : 'light')
  const hash = (id) => (onLanding ? `#${id}` : `/#${id}`)
  const services = { href: hash('sherbimet'), label: t('nav.services') }
  const links = [
    { href: hash('si-funksionon'), label: t('nav.how') },
    { to: '/gjurmo', label: t('nav.track') },
    { href: hash('pyetje'), label: t('nav.faq') },
  ]
  const stay = onLanding && !user

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 lg:top-5">
      <Glass
        tint="nardo"
        data-theme={theme}
        className={cn(
          'pointer-events-auto grid w-full grid-cols-[1fr_auto] items-center gap-3 rounded-full py-1.5 pr-1.5 pl-2 transition-[max-width] duration-500 ease-out lg:grid-cols-[1fr_auto_1fr]',
          scrolled ? 'max-w-[1020px]' : 'max-w-[1280px]',
          theme === 'light' ? 'before:bg-nardo-deep/88' : 'before:bg-nardo-deep/72',
        )}
      >
        <Logo className="justify-self-start focus-visible:ring-white" />
        <NavigationMenu aria-label={t('nav.label')} className="hidden lg:flex">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>{services.label}</NavigationMenuTrigger>
              <NavigationMenuContent><ServicesPanel user={user} onLanding={onLanding} allHref={services.href} /></NavigationMenuContent>
            </NavigationMenuItem>
            {links.map((l) => (
              <NavigationMenuItem key={l.label}>
                <NavigationMenuLink asChild>{l.to ? <Link to={l.to}>{l.label}</Link> : <a href={l.href}>{l.label}</a>}</NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
        <div className="flex items-center gap-1 justify-self-end">
          <LanguageMenu />
          <Link to={user ? '/app' : '/hyr'} preventScrollReset={stay} className={cn(ghost, 'hidden lg:inline-flex')}>
            {user ? t('nav.panel') : t('nav.login')}
          </Link>
          <Button asChild className="rounded-full px-5 focus-visible:ring-white">
            <Link {...wizardProps(user)} preventScrollReset={stay} data-testid="nav-cta">
              <span className="sm:hidden">{t('nav.ctaShort')}</span>
              <span className="hidden sm:inline">{t('nav.cta')}</span>
              <ArrowRight aria-hidden className="hidden sm:block" />
            </Link>
          </Button>
          <button
            ref={menuButton}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            onPointerEnter={() => import('./MobileMenu')}
            className="inline-flex size-11 items-center justify-center rounded-full outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white lg:hidden"
          >
            <Menu aria-hidden className="size-5" />
            <span className="sr-only">{t('nav.menu')}</span>
          </button>
          {menuOpen && (
            <Suspense fallback={null}>
              <MobileMenu links={[services, ...links]} onLanding={onLanding} user={user} onClose={() => { setMenuOpen(false); menuButton.current?.focus() }} />
            </Suspense>
          )}
        </div>
      </Glass>
    </header>
  )
}
