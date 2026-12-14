import { http, HttpResponse, delay } from 'msw'
import { load, update, publicUser } from './db'
import { PLACES } from './places'
import { SAMPLE_RATE_CARDS, SAMPLE_SURCHARGES, SAMPLE_PICKUP, SAMPLE_DELIVERY, SAMPLE_INSURANCE } from './sampleRates'
import { CHARGEABLE_RULES, USABLE_VOLUME } from '@/features/quote/config/chargeable'
import { UNIT_TYPES } from '@/features/quote/config/units'
import { priceFor, serializeQuote } from '@/features/quote/compute'
import { LIMITS } from '@/features/shipment/schemas/constants'

const API = '/api'
const COOKIE = 'dergesa_mock_session'
const LATENCY = import.meta.env.MODE === 'test' ? 0 : 250

const json = (body, init) => HttpResponse.json(body, init)
const err = (status, code, extra = {}) => json({ code, ...extra }, { status })

function currentUser(cookies) {
  const id = cookies[COOKIE]
  if (!id) return null
  return load().users.find((u) => u.id === id) ?? null
}

function requireUser(cookies) {
  const u = currentUser(cookies)
  return u ? { user: u } : { response: err(401, 'unauthorized') }
}

export const MOCK_CONFIG = {
  rules: CHARGEABLE_RULES,
  units: UNIT_TYPES,
  usableRatio: USABLE_VOLUME.ratio,
  rateCards: SAMPLE_RATE_CARDS,
  surcharges: SAMPLE_SURCHARGES,
  pickupRate: SAMPLE_PICKUP,
  deliveryRate: SAMPLE_DELIVERY,
  insurance: SAMPLE_INSURANCE,
  duties: null,
  currency: 'EUR',
  sample: true,
}

function idempotent(key, compute) {
  if (!key) return compute()
  const db = load()
  if (db.idempotency[key]) return db.idempotency[key]
  const result = compute()
  update((d) => { d.idempotency[key] = result })
  return result
}

const QUOTE_TTL_MS = 7 * 24 * 3600_000

export const handlers = [
  /* ---------- auth ---------- */
  http.post(`${API}/auth/login`, async ({ request }) => {
    await delay(LATENCY)
    const { email = '', password = '', remember = false } = await request.json()
    const key = email.trim().toLowerCase()
    if (key === 'server-error@dergesa.example') return err(503, 'server')
    const db = load()
    const attempts = db.failedLogins[key] ?? 0
    if (attempts >= 5) return err(429, 'too_many_attempts', { retryAfterSeconds: 300 })
    const user = db.users.find((u) => u.email === key)
    if (!user || user.password !== password) {
      update((d) => { d.failedLogins[key] = attempts + 1 })
      return err(401, 'invalid_credentials')
    }
    if (!user.verified) return err(403, 'not_verified')
    update((d) => { d.failedLogins[key] = 0 })
    const maxAge = remember ? '; Max-Age=2592000' : ''
    return json({ user: publicUser(user) }, { headers: { 'Set-Cookie': `${COOKIE}=${user.id}; Path=/; SameSite=Lax${maxAge}` } })
  }),

  http.post(`${API}/auth/register`, async ({ request }) => {
    await delay(LATENCY)
    const body = await request.json()
    const email = String(body.email ?? '').trim().toLowerCase()
    const db = load()
    if (db.users.some((u) => u.email === email)) {
      // Do not reveal whether an email exists: answer as if registration succeeded and ask to verify.
      return json({ user: null, verificationRequired: true })
    }
    if (String(body.password ?? '').length < LIMITS.password.min) return err(422, 'validation', { fieldErrors: { password: 'v.password_short' } })
    const user = {
      id: `u_${Math.random().toString(36).slice(2, 9)}`,
      email, password: body.password, name: body.name, phone: body.phone, accountType: body.accountType,
      company: body.company ?? null, country: body.country ?? 'AL', taxNumber: body.taxNumber ?? '', eori: body.eori ?? '',
      verified: true, marketing: Boolean(body.marketing),
    }
    update((d) => { d.users.push(user); d.addresses[user.id] = [] })
    return json({ user: publicUser(user) }, { status: 201, headers: { 'Set-Cookie': `${COOKIE}=${user.id}; Path=/; SameSite=Lax` } })
  }),

  http.post(`${API}/auth/logout`, async () => {
    await delay(LATENCY)
    return json({ ok: true }, { headers: { 'Set-Cookie': `${COOKIE}=; Path=/; Max-Age=0` } })
  }),

  http.post(`${API}/auth/forgot-password`, async () => {
    await delay(LATENCY)
    return json({ ok: true })
  }),

  http.post(`${API}/auth/reset-password`, async ({ request }) => {
    await delay(LATENCY)
    const { token } = await request.json()
    if (!token || token === 'skaduar') return err(400, 'token_invalid')
    return json({ ok: true })
  }),

  http.get(`${API}/auth/me`, async ({ cookies }) => {
    await delay(LATENCY / 2)
    // 200 with user null for guests, so an anonymous visit logs no failed request.
    return json({ user: publicUser(currentUser(cookies)) })
  }),

  http.patch(`${API}/auth/me`, async ({ cookies, request }) => {
    await delay(LATENCY)
    const r = requireUser(cookies)
    if (r.response) return r.response
    const body = await request.json()
    const allowed = ['name', 'phone', 'company', 'country', 'taxNumber', 'eori', 'marketing']
    const user = update((d) => {
      const u = d.users.find((x) => x.id === r.user.id)
      for (const k of allowed) if (k in body) u[k] = body[k]
      return u
    })
    return json({ user: publicUser(user) })
  }),

  /* ---------- config ---------- */
  http.get(`${API}/config/modes`, async () => {
    await delay(LATENCY)
    return json(MOCK_CONFIG)
  }),
  http.get(`${API}/config/surcharges`, async () => json({ surcharges: SAMPLE_SURCHARGES })),
  http.get(`${API}/config/units`, async () => json({ units: UNIT_TYPES })),

  /* ---------- geocoding fallback ---------- */
  http.get(`${API}/geocode`, async ({ request }) => {
    await delay(120)
    const url = new URL(request.url)
    const q = (url.searchParams.get('q') ?? '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
    const results = PLACES.filter((p) => p.label.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').includes(q)).slice(0, 8)
    return json({ results })
  }),

  /* ---------- quotes ---------- */
  http.post(`${API}/quotes`, async ({ cookies, request }) => {
    await delay(LATENCY * 2)
    const r = requireUser(cookies)
    if (r.response) return r.response
    const key = request.headers.get('Idempotency-Key')
    const body = await request.json()
    const result = idempotent(key, () => {
      const priced = body.values?.route?.mode === 'recommend' ? null : priceFor(body.values, MOCK_CONFIG)
      const q = serializeQuote(priced)
      const now = Date.now()
      const id = `q_${Math.random().toString(36).slice(2, 9)}`
      const quote = {
        id,
        number: `OF-2026-${String(Math.floor(Math.random() * 900000) + 100000)}`,
        userId: r.user.id,
        createdAt: new Date(now).toISOString(),
        expiresAt: new Date(now + QUOTE_TTL_MS).toISOString(),
        status: q && q.status === 'priced' ? 'ready' : 'on_request',
        quote: q,
        request: body.values,
        sample: true,
      }
      update((d) => { d.quotes[id] = quote })
      return quote
    })
    return json(result, { status: 201 })
  }),

  http.get(`${API}/quotes`, async ({ cookies }) => {
    await delay(LATENCY)
    const r = requireUser(cookies)
    if (r.response) return r.response
    const quotes = Object.values(load().quotes).filter((q) => q.userId === r.user.id && q.status !== 'accepted')
    return json({ items: quotes.sort((a, b) => a.expiresAt.localeCompare(b.expiresAt)) })
  }),

  http.get(`${API}/quotes/:id`, async ({ cookies, params }) => {
    await delay(LATENCY)
    const r = requireUser(cookies)
    if (r.response) return r.response
    const q = load().quotes[params.id]
    if (!q || q.userId !== r.user.id) return err(404, 'not_found')
    return json(q)
  }),

  http.post(`${API}/quotes/:id/accept`, async ({ cookies, params, request }) => {
    await delay(LATENCY * 2)
    const r = requireUser(cookies)
    if (r.response) return r.response
    const key = request.headers.get('Idempotency-Key')
    const q = load().quotes[params.id]
    if (!q || q.userId !== r.user.id) return err(404, 'not_found')
    if (q.status === 'on_request') return err(409, 'not_priced')
    if (new Date(q.expiresAt).getTime() < Date.now()) return err(409, 'expired')
    const result = idempotent(key, () => {
      const existing = Object.values(load().shipments).find((s) => s.quoteId === q.id)
      if (existing) return { shipmentId: existing.id, number: existing.number }
      const db = load()
      const seq = String(200 + db.shipments.length).padStart(6, '0')
      const v = q.request
      const now = Date.now()
      const shipment = {
        id: `s${seq}`, number: `DRG-2026-${seq}`, userId: r.user.id, quoteId: q.id, mode: v.route.mode, service: v.route.service, status: 'confirmed',
        origin: v.route.origin, destination: v.route.destination, createdAt: new Date(now).toISOString(), readyDate: v.route.readyDate,
        eta: null, pieces: Number(q.quote.totals.pieces), grossKg: q.quote.totals.grossKg, chargeableKg: q.quote.chargeable.unit === 'kg' ? q.quote.chargeable.value : null,
        total: q.quote.total, currency: q.quote.currency,
        stops: [v.route.origin, v.route.destination],
        position: null,
        events: [{ at: new Date(now).toISOString(), status: 'confirmed', place: v.route.origin, noteKey: null, timeZone: 'Europe/Tirane' }],
        packages: v.packages.lines, documents: [],
        parties: {
          sender: { company: v.parties?.sender?.company, contact: v.parties?.sender?.contact, city: v.parties?.sender?.city, country: v.parties?.sender?.country },
          receiver: { company: v.parties?.receiver?.company, contact: v.parties?.receiver?.contact, city: v.parties?.receiver?.city, country: v.parties?.receiver?.country },
        },
        contact: { name: 'Ekipi i operacioneve (shembull)', email: 'operacionet@dergesa.example' },
      }
      update((d) => { d.shipments.push(shipment); d.quotes[q.id].status = 'accepted' })
      return { shipmentId: shipment.id, number: shipment.number }
    })
    return json(result)
  }),

  /* ---------- shipments ---------- */
  http.get(`${API}/shipments`, async ({ cookies, request }) => {
    await delay(LATENCY)
    const r = requireUser(cookies)
    if (r.response) return r.response
    const url = new URL(request.url)
    const p = Object.fromEntries(url.searchParams)
    let items = load().shipments.filter((s) => s.userId === r.user.id)
    if (p.q) {
      const q = p.q.toLowerCase()
      items = items.filter((s) => [s.number, s.origin?.city, s.destination?.city, s.container].filter(Boolean).some((x) => x.toLowerCase().includes(q)))
    }
    if (p.status) items = items.filter((s) => p.status.split(',').includes(s.status))
    if (p.mode) items = items.filter((s) => s.mode === p.mode)
    if (p.from) items = items.filter((s) => s.createdAt.slice(0, 10) >= p.from)
    if (p.to) items = items.filter((s) => s.createdAt.slice(0, 10) <= p.to)
    const sort = p.sort ?? '-createdAt'
    const dir = sort.startsWith('-') ? -1 : 1
    const field = sort.replace(/^-/, '')
    items.sort((a, b) => String(a[field] ?? '').localeCompare(String(b[field] ?? '')) * dir)
    const page = Math.max(1, Number(p.page ?? 1))
    const pageSize = Math.min(50, Math.max(1, Number(p.pageSize ?? 10)))
    const total = items.length
    return json({ items: items.slice((page - 1) * pageSize, page * pageSize), total, page, pageSize })
  }),

  http.get(`${API}/shipments/:id`, async ({ cookies, params }) => {
    await delay(LATENCY)
    const r = requireUser(cookies)
    if (r.response) return r.response
    const s = load().shipments.find((x) => (x.id === params.id || x.number === params.id) && x.userId === r.user.id)
    if (!s) return err(404, 'not_found')
    return json(s)
  }),

  /* ---------- public tracking: status and city-level location only ---------- */
  http.get(`${API}/tracking/:number`, async ({ params }) => {
    await delay(LATENCY)
    const n = String(params.number).toUpperCase()
    const s = load().shipments.find((x) => x.number === n || x.container === n)
    if (!s) return err(404, 'not_found')
    const city = (p) => (p ? { city: p.city, country: p.country, lat: p.lat, lng: p.lng } : null)
    return json({
      number: s.number,
      mode: s.mode,
      status: s.status,
      origin: city(s.origin),
      destination: city(s.destination),
      eta: s.eta,
      stops: (s.stops ?? []).map(city),
      position: s.position ? { lat: Number(s.position.lat.toFixed(2)), lng: Number(s.position.lng.toFixed(2)), at: s.position.at, progress: s.position.progress } : null,
      lastUpdate: s.events.at(-1)?.at ?? s.createdAt,
      events: s.events.map((e) => ({ at: e.at, status: e.status, place: city(e.place), timeZone: e.timeZone, noteKey: e.noteKey })),
    })
  }),

  /* ---------- address book ---------- */
  http.get(`${API}/addresses`, async ({ cookies }) => {
    await delay(LATENCY)
    const r = requireUser(cookies)
    if (r.response) return r.response
    return json({ items: load().addresses[r.user.id] ?? [] })
  }),
  http.post(`${API}/addresses`, async ({ cookies, request }) => {
    await delay(LATENCY)
    const r = requireUser(cookies)
    if (r.response) return r.response
    const body = await request.json()
    const a = { ...body, id: `a_${Math.random().toString(36).slice(2, 8)}` }
    update((d) => { (d.addresses[r.user.id] ??= []).push(a) })
    return json(a, { status: 201 })
  }),
  http.patch(`${API}/addresses/:id`, async ({ cookies, request, params }) => {
    await delay(LATENCY)
    const r = requireUser(cookies)
    if (r.response) return r.response
    const body = await request.json()
    const a = update((d) => {
      const list = d.addresses[r.user.id] ?? []
      const i = list.findIndex((x) => x.id === params.id)
      if (i === -1) return null
      list[i] = { ...list[i], ...body, id: params.id }
      return list[i]
    })
    return a ? json(a) : err(404, 'not_found')
  }),
  http.delete(`${API}/addresses/:id`, async ({ cookies, params }) => {
    await delay(LATENCY)
    const r = requireUser(cookies)
    if (r.response) return r.response
    update((d) => { d.addresses[r.user.id] = (d.addresses[r.user.id] ?? []).filter((x) => x.id !== params.id) })
    return new HttpResponse(null, { status: 204 })
  }),

  /* ---------- documents ---------- */
  http.post(`${API}/documents`, async ({ cookies, request }) => {
    await delay(LATENCY * 2)
    const r = requireUser(cookies)
    if (r.response) return r.response
    const form = await request.formData()
    const file = form.get('file')
    return json({ id: `d_${Math.random().toString(36).slice(2, 8)}`, name: file?.name ?? 'dokument', size: file?.size ?? 0, kind: form.get('kind') }, { status: 201 })
  }),
]
