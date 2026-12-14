/**
 * Tiny localStorage-backed database for the development mocks.
 * Names are obviously fictional and every email ends in .example.
 */
import { buildSampleShipments } from './data'

const KEY = 'dergesa.mockdb.v1'

function seed() {
  const demo = {
    id: 'u_demo',
    email: 'demo@dergesa.example',
    password: 'fjalekalim-shembull',
    name: 'Arta Shembull',
    phone: '+355691234567',
    accountType: 'business',
    company: 'Shembull Import shpk',
    country: 'AL',
    taxNumber: 'L12345678A',
    eori: '',
    verified: true,
    marketing: false,
  }
  const unverified = { ...demo, id: 'u_unverified', email: 'joverifikuar@dergesa.example', name: 'Blerim Provë', verified: false, company: null, accountType: 'individual' }
  return {
    users: [demo, unverified],
    addresses: {
      u_demo: [
        { id: 'a1', label: 'Magazina Tiranë', kind: 'business', company: 'Shembull Import shpk', contact: 'Arta Shembull', phone: '+355691234567', email: 'magazina@shembull.example', street: 'Rruga e Shembullit 12', city: 'Tiranë', postalCode: '1001', country: 'AL', placeId: 'tirane' },
        { id: 'a2', label: 'Klienti në Prishtinë', kind: 'business', company: 'Provë Distribucion sh.p.k.', contact: 'Drita Provë', phone: '+38344123456', email: 'drita@prove.example', street: 'Rruga Provë 4', city: 'Prishtinë', postalCode: '10000', country: 'XK', placeId: 'prishtine' },
      ],
    },
    quotes: {},
    shipments: buildSampleShipments('u_demo'),
    idempotency: {},
    failedLogins: {},
    resetTokens: {},
  }
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  const db = seed()
  save(db)
  return db
}

export function save(db) {
  localStorage.setItem(KEY, JSON.stringify(db))
}

export function update(fn) {
  const db = load()
  const r = fn(db)
  save(db)
  return r
}

export function reset() {
  localStorage.removeItem(KEY)
}

export function publicUser(u) {
  if (!u) return null
  const { password: _pw, ...rest } = u
  return rest
}
