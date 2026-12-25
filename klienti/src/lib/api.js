import axios from 'axios'

/**
 * One function per API call. Decimal values travel as strings.
 * The session lives in an HttpOnly cookie set by the backend (withCredentials).
 */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 15000,
  headers: { Accept: 'application/json' },
})

export class ApiError extends Error {
  constructor({ status = 0, code = 'unknown', message = '', fieldErrors = null, offline = false, retryAfter = null }) {
    super(message || code)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
    this.offline = offline
    this.retryAfter = retryAfter
  }
}

const listeners = new Set()
/** Subscribe to "session expired" (401 on an authenticated call). */
export function onSessionExpired(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

http.interceptors.response.use(
  (r) => r,
  (error) => {
    if (!error.response) {
      return Promise.reject(new ApiError({ code: 'network', offline: typeof navigator !== 'undefined' && !navigator.onLine, message: error.message }))
    }
    const { status, data, config, headers } = error.response
    const url = config?.url ?? ''
    if (status === 401 && !url.startsWith('/auth/')) listeners.forEach((fn) => fn())
    return Promise.reject(new ApiError({
      status,
      code: data?.code ?? (status === 401 ? 'unauthorized' : status === 429 ? 'too_many_attempts' : status >= 500 ? 'server' : 'request'),
      message: data?.message,
      fieldErrors: data?.fieldErrors ?? null,
      retryAfter: headers?.['retry-after'] ?? null,
    }))
  },
)

const data = (p) => p.then((r) => r.data)

export function newIdempotencyKey() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

/* Auth */
export const login = (body) => data(http.post('/auth/login', body))
export const register = (body) => data(http.post('/auth/register', body))
export const logout = () => data(http.post('/auth/logout'))
export const forgotPassword = (body) => data(http.post('/auth/forgot-password', body))
export const resetPassword = (body) => data(http.post('/auth/reset-password', body))
export const me = () => data(http.get('/auth/me'))
export const updateProfile = (body) => data(http.patch('/auth/me', body))

/* Config */
export const getModesConfig = () => data(http.get('/config/modes'))
export const getSurchargesConfig = () => data(http.get('/config/surcharges'))
export const getUnitsConfig = () => data(http.get('/config/units'))

/* Quotes */
export const createQuote = (body, idempotencyKey) => data(http.post('/quotes', body, { headers: { 'Idempotency-Key': idempotencyKey } }))
export const getQuote = (id) => data(http.get(`/quotes/${encodeURIComponent(id)}`))
export const listQuotes = (params) => data(http.get('/quotes', { params }))
export const acceptQuote = (id, idempotencyKey) => data(http.post(`/quotes/${encodeURIComponent(id)}/accept`, null, { headers: { 'Idempotency-Key': idempotencyKey } }))

/**
 * Sends the shipment form. The backend saves it as an order and answers { shipmentId, number }.
 * The mock (and a backend with prices) uses the quote step instead: createQuote, then acceptQuote.
 */
export const createShipment = (body, idempotencyKey) => data(http.post('/shipments', body, { headers: { 'Idempotency-Key': idempotencyKey } }))

/* Shipments and tracking */
export const listShipments = (params) => data(http.get('/shipments', { params }))
export const getShipment = (id) => data(http.get(`/shipments/${encodeURIComponent(id)}`))
export const track = (number) => data(http.get(`/tracking/${encodeURIComponent(number)}`))

/* Address book */
export const listAddresses = () => data(http.get('/addresses'))
export const createAddress = (body) => data(http.post('/addresses', body))
export const updateAddress = (id, body) => data(http.patch(`/addresses/${encodeURIComponent(id)}`, body))
export const deleteAddress = (id) => data(http.delete(`/addresses/${encodeURIComponent(id)}`))

/* Documents */
export function uploadDocument(file, kind) {
  const form = new FormData()
  form.append('file', file)
  form.append('kind', kind)
  return data(http.post('/documents', form))
}

/**
 * Place search fallback when no Mapbox token is configured. Permanent geocoding
 * for saved addresses must happen on the backend (Mapbox terms).
 */
export const geocode = (q, country) => data(http.get('/geocode', { params: { q, country } }))
