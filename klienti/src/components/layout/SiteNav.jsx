import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Menu } from 'lucide-react'
import { Glass } from '@/components/Glass'
import { Logo } from './Logo'
import { LanguageSwitch } from './LanguageSwitch'
import { useSession } from '@/features/auth/session'
import { cn } from '@/lib/utils'

const NAV_Y = 70

// The full-height menu (Radix dialog) loads only when it is opened.
const MobileMenu = lazy(() => import('./MobileMenu'))

/** Reads the data-nav-theme of the section under the bar so text stays readable. */
function useNavTheme(defaultTheme) {
  const [theme, setTheme] = useState(defaultTheme)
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
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check) }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    const t = setTimeout(check, 300)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); clearTimeout(t) }
  }, [defaultTheme, location.pathname])
  return theme
}

function TwoLine({ top, bottom }) {
  return (
    <span className="grid text-left leading-[1.15]">
      <span>{top}</span>
      <span>{bottom}</span>
    </span>
  )
}

export function SiteNav() {
  const { t } = useTranslation()
  const { user } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef(null)
  const location = useLocation()
  const theme = useNavTheme(location.pathname === '/' ? 'dark' : 'light')
  const onLanding = location.pathname === '/'
  const hash = (id) => (onLanding ? `#${id}` : `/#${id}`)
  const links = [
    { href: hash('sherbimet'), label: t('nav.services') },
    { href: hash('si-funksionon'), label: t('nav.how') },
    { to: '/gjurmo', label: t('nav.track') },
    { href: hash('pyetje'), label: t('nav.faq') },
  ]
  const ctaTo = user ? '/app/dergese-e-re' : `/hyr?next=${encodeURIComponent('/app/dergese-e-re')}`
  const dark = theme === 'dark'
  const linkCls = 'inline-flex min-h-11 items-center rounded-[6px] px-3 text-[14px] font-[450] outline-none transition-opacity hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ring'
  const monoBtn = 'inline-flex min-h-11 items-center rounded-[6px] px-3 font-mono text-[11px] uppercase tracking-wide outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring'

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 lg:top-[46px]">
      <Glass
        as="nav"
        aria-label={t('nav.label')}
        tint={dark ? 'dark' : 'light'}
        data-theme={theme}
        className="pointer-events-auto flex w-full max-w-[1100px] items-center justify-between gap-2 rounded-[6px] py-1.5 pr-1.5 pl-3 transition-colors duration-300 lg:w-[66vw] lg:min-w-[960px]"
      >
        <Logo inverted={dark} label="Dërgesa" />
        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.label}>
              {l.to ? <Link className={linkCls} to={l.to}>{l.label}</Link> : <a className={linkCls} href={l.href}>{l.label}</a>}
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5">
          <LanguageSwitch className="hidden lg:grid" />
          <Link to={ctaTo} className={cn(monoBtn, 'bg-signal text-ink hover:bg-[#ff7d45]')} data-testid="nav-cta">
            <span className="sm:hidden">{t('nav.ctaShort')}</span>
            <span className="hidden sm:inline"><TwoLine top={t('nav.ctaTop')} bottom={t('nav.ctaBottom')} /></span>
          </Link>
          <Link to={user ? '/app' : '/hyr'} className={cn(monoBtn, 'hidden bg-white text-ink hover:bg-fog lg:inline-flex')}>
            <TwoLine top={user ? t('nav.panelTop') : t('nav.loginTop')} bottom={user ? t('nav.panelBottom') : t('nav.loginBottom')} />
          </Link>
          <button
            ref={menuButton}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            onPointerEnter={() => import('./MobileMenu')}
            className="inline-flex size-11 items-center justify-center rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            <Menu aria-hidden className="size-5" />
            <span className="sr-only">{t('nav.menu')}</span>
          </button>
          {menuOpen && (
            <Suspense fallback={null}>
              <MobileMenu links={links} user={user} onClose={() => { setMenuOpen(false); menuButton.current?.focus() }} />
            </Suspense>
          )}
        </div>
      </Glass>
    </header>
  )
}
