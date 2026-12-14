import { Glass } from '@/components/Glass'
import { cn } from '@/lib/utils'

/** 440 px glass card; full width with 20 px margins on mobile. Form controls inside sit on solid white. */
export function AuthCard({ title, subtitle, children, className }) {
  return (
    <Glass className={cn('dark w-full max-w-[440px] rounded-[10px] p-6 sm:p-8', className)}>
      <h1 className="text-title">{title}</h1>
      {subtitle && <p className="mt-2 text-[15px] text-white/85">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </Glass>
  )
}

export function AuthAlert({ tone = 'error', children, id }) {
  return (
    <div id={id} role={tone === 'error' ? 'alert' : 'status'} className={cn('rounded-[6px] border px-3 py-2.5 text-[14px]', tone === 'error' ? 'border-danger-soft/60 bg-ink/60 text-danger-soft' : 'border-white/30 bg-ink/50 text-white')}>
      {children}
    </div>
  )
}
