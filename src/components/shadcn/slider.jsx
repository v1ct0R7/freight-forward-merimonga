import { Slider as SliderPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'

function Slider({ className, value, defaultValue, min = 0, max = 100, ...props }) {
  const vals = value ?? defaultValue ?? [min]
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      min={min}
      max={max}
      className={cn('relative flex h-11 w-full touch-none items-center select-none data-[disabled]:opacity-50', className)}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-mist">
        <SliderPrimitive.Range className="absolute h-full bg-ink" />
      </SliderPrimitive.Track>
      {vals.map((_, i) => (
        <SliderPrimitive.Thumb key={i} className="block size-5 rounded-full border-2 border-ink bg-white shadow outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
