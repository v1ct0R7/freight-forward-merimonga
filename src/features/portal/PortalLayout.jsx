import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LayoutGrid, PackagePlus, Boxes, BookUser, UserRound, LogOut, Menu } from 'lucide-react'
import { useSession, useLogout } from '@/features/auth/session'
import { Logo } from '@/components/layout/Logo'
import { LanguageSwitch } from '@/components/layout/LanguageSwitch'
import { Seo } from '@/components/layout/Seo'
import { Skeleton } from '@/components/shadcn/skeleton'
import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetClose } from '@/components/shadcn/sheet'
import { cn } from '@/lib/utils'

function useItems() {
  const { t } = useTranslation()
  return [
    { to: '/app', end: true, label: t('portal.nav.overview'), icon: LayoutGrid },
    { to: '/app/dergese-e-re', label: t('portal.nav.new'), icon: PackagePlus },
    { to: '/app/dergesat', label: t('portal.nav.shipments'), icon: Boxes },
    { to: '/app/adresat', label: t('portal.nav.addresses'), icon: BookUser },
    { to: '/app/profili', label: t('portal.nav.profile'), icon: UserRound },
  ]
}

function NavItems({ onNavigate }) {
  const items = useItems()
  return (
    <ul className="grid gap-1">
      {items.map(({ to, end, label, icon: Icon }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) => cn(
              'relative flex min-h-11 items-center gap-3 rounded-[6px] px-3 text-[15px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white',
              isActive ? 'bg-fog text-ink before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-full before:bg-signal' : 'text-white hover:bg-white/10',
            )}
          >
            <Icon aria-hidden className="size-[18px]" />
            {label}
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

function UserBlock({ user }) {
  const { t } = useTranslation()
  const logout = useLogout()
  const navigate = useNavigate()
  return (
    <div className="grid gap-2 border-t border-white/15 pt-4">
      <div className="px-3">
        <p className="truncate text-[15px] font-medium">{user.name}</p>
        {user.company && <p className="truncate text-[13px] text-white/90">{user.company}</p>}
      </div>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => logout.mutate(undefined, { onSettled: () => navigate('/', { replace: true }) })}
          className="flex min-h-11 items-center gap-3 rounded-[6px] px-3 text-[15px] text-white outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
        >
          <LogOut aria-hidden className="size-[18px]" />
          {t('portal.nav.logout')}
        </button>
        <LanguageSwitch className="text-white" />
      </div>
    </div>
  )
}

export default function PortalLayout() {
  const { user, isLoading } = useSession()
  const location = useLocation()
  const { t } = useTranslation()
  if (isLoading) {
    return (
      <div className="flex min-h-screen-d">
        <div className="hidden w-64 bg-nardo lg:block" />
        <div className="flex-1 p-8"><Skeleton className="h-10 w-64" /><Skeleton className="mt-6 h-40 w-full" /></div>
      </div>
    )
  }
  if (!user) return <Navigate to={`/hyr?next=${encodeURIComponent(location.pathname + location.search)}`} replace />

  return (
    <div className="min-h-screen-d bg-fog lg:grid lg:grid-cols-[256px_1fr] lg:bg-[linear-gradient(to_right,var(--color-nardo)_256px,var(--color-fog)_256px)]">
      <Seo title={t('portal.seoTitle')} noindex />
      <aside className="sticky top-0 hidden h-screen-d flex-col gap-6 bg-nardo p-4 text-white lg:flex" aria-label={t('portal.nav.label')}>
        <Logo to="/" inverted className="px-2" />
        <nav aria-label={t('portal.nav.label')} className="flex-1"><NavItems /></nav>
        <UserBlock user={user} />
      </aside>
      <div className="sticky top-0 z-30 flex items-center justify-between bg-nardo px-4 py-2 text-white lg:hidden">
        <Logo to="/" inverted />
        <Sheet>
          <SheetTrigger asChild>
            <button type="button" className="inline-flex size-11 items-center justify-center rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-white">
              <Menu aria-hidden className="size-5" />
              <span className="sr-only">{t('nav.menu')}</span>
            </button>
          </SheetTrigger>
          <SheetContent className="bg-nardo p-4 pt-16 text-white">
            <SheetTitle className="sr-only">{t('nav.menu')}</SheetTitle>
            <nav aria-label={t('portal.nav.label')} className="flex-1"><SheetClose asChild><div><NavItems /></div></SheetClose></nav>
            <UserBlock user={user} />
          </SheetContent>
        </Sheet>
      </div>
      <main id="main" tabIndex={-1} className="min-w-0 outline-none">
        <Outlet />
      </main>
    </div>
  )
}
