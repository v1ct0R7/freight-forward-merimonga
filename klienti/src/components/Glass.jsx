import { cn } from '@/lib/utils'

/**
 * Glass surface. Used in exactly three places: floating nav, login card, tracking-map panel.
 * tint "dark": white text. An ink layer at 65 % keeps white text ≥ 4.5:1 even over a white
 *   backdrop (the light map style): measured in docs/contrast.md.
 * tint "nardo": white text on nardo grey; the caller sets how dense it is.
 * tint "light": ink text over light sections.
 */
export function Glass({ as: Comp = 'div', tint = 'dark', className, children, ...props }) {
  return (
    <Comp
      data-glass={tint}
      className={cn(
        'glass relative isolate',
        tint === 'dark' && 'text-white before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-ink/65',
        tint === 'light' && 'text-ink before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-white/60',
        tint === 'nardo' && 'text-white before:absolute before:inset-0 before:-z-10 before:rounded-[inherit]',
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  )
}
