<<<<<<< HEAD
# Dërgesa: public site and client portal

React 19 + Vite + Tailwind CSS 4 (JavaScript). Albanian is the default language, English the second.

- Public site: landing page with a scroll-driven 3D hero, a worked chargeable-weight example and public tracking.
- Client portal: sign-up and sign-in, a five-step shipment wizard with live chargeable weight, quotes, shipments, addresses and profile.

The backend is not connected yet. In development every API call is answered by a mock (MSW) with sample data, marked on screen with **"Të dhëna shembull"**. The mock is never part of a production build.

## Start

```bash
npm install
```

```bash
cp .env.example .env
```

```bash
npm run dev
```

The app runs on http://localhost:5000. Demo login (mock only): `demo@dergesa.example` / `fjalekalim-shembull`.

Without `VITE_MAPBOX_TOKEN` the maps fall back to a static route drawing and place search uses the mock geocoder. Use only a public `pk.` token with URL restrictions; never an `sk.` token.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with the mock API |
| `npm run build` | Production build into `dist/` (no mock, no sample data) |
| `npm run preview` | Serves the build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run test:engine` | Calculation-engine tests with coverage (100 % required) |
| `npm run e2e` | Playwright end-to-end tests: journey, keyboard only, axe, landing, reduced motion, no WebGL, English |
| `npm run i18n:check` | Every key used in code exists in both languages |
| `npm run stills` | Re-renders the landing still frames from the 3D scene |
| `npm run check` | lint + i18n + unit tests + build |

Screenshots at 390, 768 and 1440 px: `SHOTS=<dir> npx playwright test e2e/screens.spec.js e2e/journey.spec.js`. The current set is in `docs/screenshots/`.

## Layout

```
src/
  app/            router, providers, i18n setup
  components/     shared UI (hand-written shadcn on radix-ui, form fields, layout, Notch, Glass)
  config/         company details, lanes, services: values the company must supply
  features/
    auth/         sign-in, register, reset, session
    landing/      landing sections and the procedural 3D scene (scene/)
    shipment/     wizard, fields, schemas (zod)
    quote/        calculation engine (decimal.js), config tables, quote page
    shipments/    list and detail
    tracking/     public tracking, map, status panel
    portal/       portal layout, overview, addresses, profile
    dev/          /komponentet: every component and state (dev only)
  lib/            api (axios), format, motion, mapbox helpers
  locales/sq, en  translations
  mocks/          MSW handlers and sample data (dev only)
e2e/              Playwright specs
scripts/          i18n check, contrast table, still rendering
docs/             handoff notes, contrast measurements, screenshots
```

See `HANDOFF.md` for what is mocked, what the company must confirm, and the assumptions made.
=======
# Logistic-system-dispatcher-app

- Contributor Deivi
- Contributor Elvis
- Contributor Juri

Merimonga123

test test
ndryshime nga deivi njekohesisht me jurin
>>>>>>> main
