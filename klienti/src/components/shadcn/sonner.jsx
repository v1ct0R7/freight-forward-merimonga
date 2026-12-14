import { Toaster as Sonner } from 'sonner'

function Toaster(props) {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast: 'rounded-[6px] border border-mist bg-white text-ink shadow-pop font-sans',
          description: 'text-nardo-deep',
          actionButton: 'bg-ink text-white',
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
