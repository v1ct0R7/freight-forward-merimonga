import { Link } from 'react-router-dom'
import mark from '@/assets/logo-mark.webp'
import { cn } from '@/lib/utils'

export function Logo({ className, to = '/', inverted = false, label = 'Dërgesa' }) {
  return (
    <Link to={to} className={cn('inline-flex min-h-11 items-center gap-2 rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}>
      <img src={mark} alt="" width="54" height="24" className="h-6 w-auto" data-inverted={inverted || undefined} />
      <span className="text-[19px] leading-none font-[560] tracking-[-0.02em]">{label}</span>
    </Link>
  )
}
