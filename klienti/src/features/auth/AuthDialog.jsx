import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { X } from 'lucide-react'
import { useSession, safeNext } from './session'
import { LanguageSwitch } from '@/components/layout/LanguageSwitch'
import { Seo } from '@/components/layout/Seo'
import { Skeleton } from '@/components/shadcn/skeleton'
import { cn } from '@/lib/utils'

const TABS = [
  { to: '/hyr', label: 'auth.tabs.login' },
  { to: '/regjistrohu', label: 'auth.tabs.register' },
]

/**
 * /hyr, /regjistrohu and /rivendos-fjalekalimin: a nardo glass popup in the middle, half of
 * the screen wide. The landing page stays behind it, with the truck still driving.
 */
export default function AuthDialog() {
  const { user, isLoading } = useSession()
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [open, setOpen] = useState(true)
  const content = useRef(null)

  // Closing plays the exit animation first, then goes back to the landing page.
  useEffect(() => {
    if (open) return undefined
    const id = setTimeout(() => navigate('/', { preventScrollReset: true }), 220)
    return () => clearTimeout(id)
  }, [open, navigate])

  // Start in the first field; on touch screens that would open the keyboard at once.
  useEffect(() => {
    if (isLoading || !window.matchMedia('(pointer: fine)').matches) return
    content.current?.querySelector('form input, form button[role=radio][data-state=checked]')?.focus()
  }, [isLoading])

  if (user) return <Navigate to={safeNext(params.get('next')) ?? '/app'} replace />

  const next = params.get('next')
  const query = next ? `?next=${encodeURIComponent(next)}` : ''

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <Seo title={t('auth.seoTitle')} noindex />
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/50 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
        <DialogPrimitive.Content
          ref={content}
          data-lenis-prevent
          data-testid="auth-popup"
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            if (!content.current.contains(document.activeElement)) content.current.focus()
          }}
          className="dark glass-nardo fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-[28px] outline-none data-[state=closed]:animate-popup-out data-[state=open]:animate-popup-in md:w-1/2 md:min-w-[540px]"
        >
          <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 pt-4 sm:px-6 sm:pt-6">
            <LanguageSwitch className="justify-self-start rounded-full hover:bg-white/15" />
            <nav aria-label={t('auth.tabs.label')} className="inline-flex rounded-full border border-white/20 bg-ink/35 p-1">
              {TABS.map((tab) => {
                const active = pathname.startsWith(tab.to)
                return (
                  <Link
                    key={tab.to}
                    to={tab.to + query}
                    replace
                    preventScrollReset
                    aria-current={active ? 'page' : undefined}
                    className={cn('inline-flex min-h-10 items-center rounded-full px-5 text-[14px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring', active ? 'bg-white text-ink' : 'text-white hover:bg-white/15')}
                  >
                    {t(tab.label)}
                  </Link>
                )
              })}
            </nav>
            <DialogPrimitive.Close className="inline-flex size-11 items-center justify-center justify-self-end rounded-full outline-none transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-ring">
              <X aria-hidden className="size-5" />
              <span className="sr-only">{t('common.close')}</span>
            </DialogPrimitive.Close>
          </header>
          <div className="flex min-h-0 flex-1 justify-center overflow-y-auto px-5 pt-8 pb-9 sm:px-8 sm:pb-12">
            {isLoading ? (
              <div className="w-full max-w-[440px]"><DialogPrimitive.Title className="sr-only">{t('auth.seoTitle')}</DialogPrimitive.Title><Skeleton className="h-[420px] w-full bg-white/15" /></div>
            ) : <Outlet />}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
