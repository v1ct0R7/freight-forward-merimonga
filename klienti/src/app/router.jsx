import { createBrowserRouter } from 'react-router-dom'
import { RootLayout } from '@/components/layout/RootLayout'
import { RouteError } from '@/components/layout/RouteError'

const page = (loader) => async () => {
  const m = await loader()
  return { Component: m.default }
}

const devRoutes = import.meta.env.DEV
  ? [{ path: 'komponentet', lazy: page(() => import('@/features/dev/ComponentsPage')) }]
  : []

// Full-screen scene frames for scripts/render-stills.mjs (development only, no layout).
const devBareRoutes = import.meta.env.DEV
  ? [{ path: 'skena', lazy: page(() => import('@/features/landing/scene/StillsPage')) }]
  : []

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    HydrateFallback: () => null,
    children: [
      ...devBareRoutes,
      {
        lazy: page(() => import('@/components/layout/PublicLayout')),
        children: [
          {
            // the login is a popup, so its routes live inside the landing page
            lazy: page(() => import('@/features/landing/LandingPage')),
            children: [
              { index: true, element: null },
              {
                lazy: page(() => import('@/features/auth/AuthDialog')),
                children: [
                  { path: 'hyr', lazy: page(() => import('@/features/auth/LoginPage')) },
                  { path: 'regjistrohu', lazy: page(() => import('@/features/auth/RegisterPage')) },
                  { path: 'rivendos-fjalekalimin', lazy: page(() => import('@/features/auth/ResetPasswordPage')) },
                ],
              },
            ],
          },
          { path: 'gjurmo', lazy: page(() => import('@/features/tracking/TrackingPage')) },
          { path: 'gjurmo/:number', lazy: page(() => import('@/features/tracking/TrackingPage')) },
          ...devRoutes,
          { path: '*', lazy: page(() => import('@/components/layout/NotFound')) },
        ],
      },
      {
        path: 'app',
        lazy: page(() => import('@/features/portal/PortalLayout')),
        children: [
          { index: true, lazy: page(() => import('@/features/portal/OverviewPage')) },
          { path: 'dergese-e-re', lazy: page(() => import('@/features/shipment/wizard/WizardPage')) },
          { path: 'oferta/:id', lazy: page(() => import('@/features/quote/QuotePage')) },
          { path: 'dergesat', lazy: page(() => import('@/features/shipments/ShipmentsPage')) },
          { path: 'dergesat/:id', lazy: page(() => import('@/features/shipments/ShipmentDetailPage')) },
          { path: 'adresat', lazy: page(() => import('@/features/portal/AddressesPage')) },
          { path: 'profili', lazy: page(() => import('@/features/portal/ProfilePage')) },
        ],
      },
    ],
  },
])
