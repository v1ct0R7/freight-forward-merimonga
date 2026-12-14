import { lazy, Suspense } from 'react'
import { RouterProvider } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './queryClient'
import { router } from './router'
import { MockBadge } from '@/components/layout/MockBadge'

// The toaster is not needed for first paint; it loads in its own chunk.
const Toaster = lazy(() => import('@/components/shadcn/sonner').then((m) => ({ default: m.Toaster })))

export function AppRoot() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Suspense fallback={null}><Toaster /></Suspense>
      <MockBadge />
    </QueryClientProvider>
  )
}
