import { cn } from '@/lib/utils'

function Input({ className, type = 'text', ...props }) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'flex h-11 w-full min-w-0 rounded-[6px] border border-input bg-card px-3 py-2 text-base text-card-foreground outline-none transition-[border,box-shadow] placeholder:text-nardo-deep/70 md:text-[15px]',
        'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30',
        'aria-invalid:border-danger aria-invalid:ring-danger/20 dark:aria-invalid:border-danger-soft',
        'disabled:cursor-not-allowed disabled:opacity-60 file:border-0 file:bg-transparent file:text-sm file:font-medium',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
