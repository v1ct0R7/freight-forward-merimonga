import { Tooltip as P } from 'radix-ui'
import { cn } from '@/lib/utils'

const TooltipProvider = ({ delayDuration = 200, ...p }) => <P.Provider delayDuration={delayDuration} {...p} />
/** Each tooltip carries its own provider, so no app-wide provider (and no tooltip code) loads on pages without one. */
function Tooltip({ delayDuration = 200, ...props }) {
  return (
    <P.Provider delayDuration={delayDuration}>
      <P.Root {...props} />
    </P.Provider>
  )
}
const TooltipTrigger = P.Trigger

function TooltipContent({ className, sideOffset = 6, children, ...props }) {
  return (
    <P.Portal>
      <P.Content sideOffset={sideOffset} className={cn('z-50 max-w-xs rounded-[6px] bg-ink px-3 py-2 text-[13px] text-white shadow-pop data-[state=delayed-open]:animate-fade-in', className)} {...props}>
        {children}
        <P.Arrow className="fill-ink" />
      </P.Content>
    </P.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
