# Handoff

State of the frontend, what is not real yet, and what the company has to decide.

## Test results (last run)

| Check | Result |
|---|---|
| `npm run lint` | clean |
| `npm run i18n:check` | 449 static keys, 33 dynamic prefixes, 0 problems |
| `npm test` | 133 tests passed |
| `npm run test:engine` | 100 % statements, branches, functions and lines in `src/features/quote/engine` |
| `npm run build` | succeeds; one size warning for the Mapbox chunk (loaded only on map pages) |
| Build scan | `dist/` contains no MSW code, no sample accounts, no tokens |
| `npm run e2e` (1440 px) | 21 passed: journey ×2, keyboard ×3, axe ×9, landing ×4, reduced motion, no WebGL, English |
| Journey at 390 and 768 px | passed (run with `SHOTS` set) |

Caveats, stated plainly:

- E2E tests run against the dev server with the mock API, not a real backend.
- The headless Chromium used here has no Albanian date data, so dates in the screenshots look like `2026 M12 14`. Real browsers show Albanian month names.
- WebGL in tests is software, so the tests see the still pictures. The 3D scenes were measured by hand: 60 frames per second at 1440 × 900 on an Intel Iris Xe. Phones were not measured.
- `THREE.Clock` deprecation warning in the console comes from inside @react-three/fiber, not from this code.

## What is mocked

Everything behind the API. In development MSW (`src/mocks/`) answers:

- `POST /auth/login|register|logout|forgot-password|reset-password`, `GET|PATCH /auth/me`
- `GET /config/modes|surcharges|units`
- `GET /geocode` (a short list of sample places; Mapbox search replaces it when a token is set)
- `POST /quotes`, `GET /quotes`, `GET /quotes/:id`, `POST /quotes/:id/accept`
- `GET /shipments`, `GET /shipments/:id`, `GET /tracking/:number`
- `GET|POST|PATCH|DELETE /addresses`, `POST /documents`

Sample data: rate cards, surcharges, pickup/delivery rates and insurance in `src/mocks/sampleRates.js` (**invented for the demo, never shipped**); shipments and accounts in `src/mocks/data.js` (fictional names, `.example` emails). Every screen that shows mock data carries the "Të dhëna shembull" label, and quotes say "Çmime shembull, jo reale".

Endpoints I added beyond the brief, for the backend team to confirm: `GET /geocode`, `POST /auth/reset-password`, `PATCH /auth/me`, `GET /quotes` (open quotes on the overview).

## What the company must supply or confirm

Nothing here was invented; while a value is missing the interface hides the item or says it will be confirmed.

| What | Where | State |
|---|---|---|
| Rate cards by lane, mode, weight tier | `src/features/quote/config/rates.js` (or `GET /config/modes`) | empty: the site shows "Ofertë me kërkesë", never a price |
| Surcharges (fuel, security, terminal, documents, DG, oversized, remote, residential, tail-lift) | `config/surcharges.js` | empty |
| Insurance rate, minimum premium, currency | `config/insurance.js` | missing; the 110 % cover factor is market practice and configurable |
| Duty and import VAT tables per destination | `config/duties.js` | empty: the interface says "Do të konfirmohet nga agjenti doganor" |
| Volumetric divisors (air 6000 / express 5000), sea 1000 kg per m³, road 333 kg/m³ and 1750 kg per LDM, rounding steps | `config/chargeable.js` | brief defaults, marked `needs-confirmation` |
| Container and trailer internal dimensions and payloads | `config/units.js` | typical ISO 668 values, marked `needs-confirmation` |
| Payload limits per container and trailer | `config/units.js` | typical values; road limits also vary by country |
| Company legal name, NUIS, address, phone, email, hours, terms and privacy URLs | `src/config/company.js` | null: omitted from the footer |
| One-sentence company statement for the landing | `company.js` → `statement` | null: the site's own neutral line is used |
| Lanes served | `src/config/lanes.js` | empty: the lanes grid is hidden |
| Which extra services are offered | `src/config/services.js` | all five shown; set `enabled: false` to hide |
| Prohibited and restricted goods list | `src/locales/*/landing.json` (`prohibited`), confirmation in the wizard | generic wording; replace with the company's list |
| Tax-number formats (Albanian NUIS `L12345678A`, Kosovo fiscal number 9 digits) | `src/features/shipment/schemas/fields.js` → `taxNumberValid` | format checks only; confirm the rules |
| Mapbox public token and optional monochrome style | `.env` → `VITE_MAPBOX_TOKEN`, `VITE_MAPBOX_STYLE` | not set: maps use the fallback drawing |

## Assumptions and decisions

- The legacy admin stub that was in `client/` (`src/App.jsx`, `src/pages/**`, `src/components/Sidebar.jsx`, `src/components/Company/**`) is left in place, unused and excluded from lint. Delete it once nobody needs it.
- shadcn components are written by hand on `radix-ui` (the shadcn registry is not reachable from the build machine). Same API and class names as shadcn.
- Quote PDF uses the browser's print dialog with a print stylesheet; a server-generated PDF can replace it.
- Idempotency-Key is sent on quote create and accept. Only GET requests retry; mutations never do.
- Drafts (localStorage, per user) never contain identity documents, tax numbers or uploaded files, and are cleared on logout.
- No personal data in URLs, logs or analytics. Tracking URLs carry only the shipment number.
- The hero uses CSS `position: sticky` over a 380 dvh section instead of a ScrollTrigger pin: same effect, no layout jumps on mobile toolbars.
- GSAP, SplitText and Lenis load lazily after first paint; the 3D scene loads when the browser is idle and only with a real graphics card (WebGL not drawn by the processor), no reduced motion, no data saver and (where reported) ≥ 4 GB memory. Everyone else gets pre-rendered still frames.
- With reduced motion: no smooth scroll, no pinning, no typing or character fades; all text is shown in full.
- Input borders use `nardo` (5.43:1 on white), above the 3:1 needed for UI components.
- Dark glass uses a 65 % ink layer so white text stays ≥ 4.5:1 over the light map. See `docs/contrast.md`.

## Performance (production build)

- JavaScript needed for the first paint of `/`: about 189 KB gzip.
- Loaded later, on demand: 3D scenes (about 293 KB gzip), motion libraries (52 KB), API client (21.5 KB), calculation engine (17.7 KB), Mapbox (map pages only).
- Hero poster preloaded (`/stills/hero-0.webp`, portrait version on phones). Still frames total about 3 MB across all sizes; each page loads only the ones in view.
- Lighthouse was not run (no Lighthouse in this environment).
