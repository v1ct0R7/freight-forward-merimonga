import { Dialog as DialogPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'

/** Title, subtitle and form of one page inside the login popup. */
export function AuthCard({ title, subtitle, children, className }) {
  return (
    <div className={cn('w-full max-w-[440px]', className)}>
      <DialogPrimitive.Title className="text-[clamp(2.2rem,3.6vw,3.2rem)] text-center leading-none tracking-[-0.035em]">{title}</DialogPrimitive.Title>
      {subtitle && <p className="mt-3 text-center text-[16px] text-white/92">{subtitle}</p>}
      <div className="mt-8">{children}</div>
    </div>
  )
}

export function AuthAlert({ tone = 'error', children, id }) {
  return (
    <div id={id} role={tone === 'error' ? 'alert' : 'status'} className={cn('rounded-[10px] border px-4 py-3 text-[14px]', tone === 'error' ? 'border-danger-soft/60 bg-ink/45 text-danger-soft' : 'border-white/30 bg-ink/35 text-white')}>
      {children}
    </div>
  )
}
