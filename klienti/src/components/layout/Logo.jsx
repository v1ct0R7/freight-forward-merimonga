import { Link } from 'react-router-dom'
import mark from '@/assets/logo-mark.webp'
import { cn } from '@/lib/utils'

export function Logo({ className, to = '/', label = 'Merimonga' }) {
  return (
    <Link to={to} className={cn('inline-flex min-h-11 items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}>
      <span className="inline-flex h-9 items-center rounded-full bg-white px-2.5">
        <img src={mark} alt="" width="45" height="20" className="h-5 w-auto" />
      </span>
      <span className="text-[19px] leading-none font-[620] tracking-[-0.03em]">{label}</span>
    </Link>
  )
}
