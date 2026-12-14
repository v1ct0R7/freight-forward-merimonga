import { cn } from '@/lib/utils'

export function PageHeader({ eyebrow, title, actions, className }) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-4', className)}>
      <div>
        {eyebrow && <p className="text-eyebrow text-nardo-deep">{eyebrow}</p>}
        <h1 className="mt-1 text-[clamp(1.8rem,3vw,2.6rem)] leading-[1.05] tracking-[-0.03em]">{title}</h1>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}
