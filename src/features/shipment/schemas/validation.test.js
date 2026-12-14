import { describe, it, expect } from 'vitest'
import { quantityField, decimalString, emailField, phoneField, toE164, fileMetaSchema, filesSchema, sniffFileType, todayInZone, containerNumberField, awbField, niptField, eoriField, hsField, unField } from './fields'
import { makePackageLineSchema, makeRouteSchema, makeGoodsSchema, partySchema, partiesSchema, reviewSchema, makeFullSchema, makeStepSchemas } from './shipment'
import { packageWarnings, readyDateWarnings } from './warnings'
import { passwordProblems, registerAccountSchema, registerBusinessSchema, loginSchema, resetPasswordSchema } from '@/features/auth/schemas'

const msg = (schema, v) => {
  const r = schema.safeParse(v)
  return r.success ? null : r.error.issues[0].message
}
const ok = (schema, v) => schema.safeParse(v).success

const line = (o = {}) => ({ packaging: 'box', quantity: '1', length: '60', width: '40', height: '40', weight: '10', stackable: true, thisSideUp: false, ...o })
const lineSchema = makePackageLineSchema()
const lineMsg = (o) => { const r = lineSchema.safeParse(line(o)); return r.success ? null : r.error.issues[0].message }

describe('quantity: whole number 1 to 9 999', () => {
  it('valid', () => expect(ok(quantityField, '5')).toBe(true))
  it('invalid', () => {
    expect(msg(quantityField, '2.5')).toBe('v.quantity_whole')
    expect(msg(quantityField, '')).toBe('v.quantity')
    expect(msg(quantityField, 'abc')).toBe('v.quantity_whole')
  })
  it('boundary', () => {
    expect(ok(quantityField, '1')).toBe(true)
    expect(ok(quantityField, '9999')).toBe(true)
    expect(msg(quantityField, '0')).toBe('v.quantity_range')
    expect(msg(quantityField, '10000')).toBe('v.quantity_range')
  })
})

describe('dimensions: > 0, 1 decimal, ≤ 1 360 cm', () => {
  it('valid', () => expect(lineMsg({ height: '120' })).toBeNull())
  it('invalid', () => {
    expect(lineMsg({ height: '' })).toBe('v.height_required')
    expect(lineMsg({ height: '0' })).toBe('v.height_required')
    expect(lineMsg({ height: '12.55' })).toBe('v.dim_decimals')
    expect(lineMsg({ height: 'abc' })).toBe('v.number')
  })
  it('boundary', () => {
    expect(lineMsg({ length: '1360' })).toBeNull()
    expect(lineMsg({ length: '1360.1' })).toBe('v.dim_max')
    expect(lineMsg({ length: '0.1' })).toBeNull()
  })
})

describe('weight per piece: > 0, 2 decimals, warn > 1 000, block above service limit', () => {
  it('valid', () => expect(lineMsg({ weight: '12,25' })).toBeNull())
  it('invalid', () => {
    expect(lineMsg({ weight: '12.255' })).toBe('v.weight_decimals')
    expect(lineMsg({ weight: '-1' })).toBe('v.weight_required')
  })
  it('boundary: warn above 1 000 kg', () => {
    expect(packageWarnings(line({ weight: '1000', length: '100', width: '100', height: '100' }))).toEqual([])
    expect(packageWarnings(line({ weight: '1000.01', length: '100', width: '100', height: '100' }))).toEqual(['w.heavy'])
  })
  it('blocks above the service limit when one is configured', () => {
    const s = makePackageLineSchema({ serviceLimits: { maxWeightKg: '500' } })
    expect(s.safeParse(line({ weight: '500' })).success).toBe(true)
    expect(s.safeParse(line({ weight: '500.01' })).error.issues[0].message).toBe('v.weight_service_max')
  })
})

describe('plausibility: density < 10 or > 8 000 kg/m³ warns, never blocks', () => {
  it('valid', () => expect(packageWarnings(line())).toEqual([]))
  it('invalid', () => {
    expect(packageWarnings(line({ weight: '0.5', length: '100', width: '100', height: '100' }))).toEqual(['w.density'])
    expect(lineMsg({ weight: '0.5', length: '100', width: '100', height: '100' })).toBeNull()
  })
  it('boundary', () => {
    expect(packageWarnings(line({ weight: '10', length: '100', width: '100', height: '100' }))).toEqual([])
    expect(packageWarnings(line({ weight: '8', length: '100', width: '100', height: '100' }))).toEqual(['w.density'])
    expect(packageWarnings(line({ weight: '8000', length: '100', width: '100', height: '100', quantity: '1' }))).toEqual(['w.heavy'])
  })
  it('uses units and per-line weight', () => {
    expect(packageWarnings(line({ weight: '20', quantity: '2' }), { weightMode: 'line' })).toEqual([])
    expect(packageWarnings(line({ length: '10', width: '10', height: '10', weight: '2' }), { dimUnit: 'in', weightUnit: 'lb' })).toEqual([])
    expect(packageWarnings({ ...line(), weight: '' })).toEqual([])
    expect(packageWarnings(line({ weight: '0' }))).toEqual([])
    expect(packageWarnings(line({ length: '300' }), { serviceLimits: { maxLengthCm: '240' } })).toContain('w.service_dims')
  })
})

describe('decimals: accept "12,5" and "12.5", reject ambiguous', () => {
  const d = decimalString({ maxDecimals: 2, tooManyDecimals: 'dec' })
  it('valid', () => { expect(ok(d, '12,5')).toBe(true); expect(ok(d, '12.5')).toBe(true) })
  it('invalid', () => { expect(msg(d, '1.234,5')).toBe('v.ambiguous_decimal'); expect(msg(d, '1,234.5')).toBe('v.ambiguous_decimal'); expect(msg(d, '1.2.3')).toBe('v.ambiguous_decimal') })
  it('boundary', () => { expect(ok(d, '0,01')).toBe(true); expect(msg(d, '0,001')).toBe('dec') })
})

describe('email: trimmed, valid, ≤ 254', () => {
  it('valid', () => expect(emailField.parse('  ana@shembull.example ')).toBe('ana@shembull.example'))
  it('invalid', () => { expect(msg(emailField, 'ana@')).toBe('v.email'); expect(msg(emailField, '')).toBe('v.email_required') })
  it('boundary', () => {
    const at254 = `${'a'.repeat(64)}@${'b'.repeat(181)}.example`
    expect(at254.length).toBe(254)
    expect(ok(emailField, at254)).toBe(true)
    expect(msg(emailField, `a${at254}`)).toBe('v.email_long')
  })
})

describe('phone: E.164, default AL, works with +383', () => {
  it('valid', () => {
    expect(phoneField.parse('069 123 4567')).toBe('+355691234567')
    expect(phoneField.parse('+383 44 123 456')).toBe('+38344123456')
  })
  it('invalid', () => { expect(msg(phoneField, '123')).toBe('v.phone'); expect(msg(phoneField, '')).toBe('v.phone_required') })
  it('boundary', () => { expect(toE164('+355 69 123 456')).toBeNull(); expect(toE164('+355 69 123 4567')).toBe('+355691234567') })
})

const party = (o = {}) => ({ kind: 'individual', contact: 'Arta Shembull', phone: '0691234567', email: 'arta@shembull.example', street: 'Rruga e Shembullit 1', city: 'Tiranë', postalCode: '1001', country: 'AL', eori: '', ...o })
describe('postal code: AL 4 digits, XK 5 digits, generic elsewhere', () => {
  it('valid', () => { expect(ok(partySchema, party())).toBe(true); expect(ok(partySchema, party({ country: 'XK', postalCode: '10000', phone: '+38344123456' }))).toBe(true) })
  it('invalid', () => { expect(msg(partySchema, party({ postalCode: '10001' }))).toBe('v.postal_al'); expect(msg(partySchema, party({ country: 'XK', postalCode: '1000' }))).toBe('v.postal_xk') })
  it('boundary', () => { expect(ok(partySchema, party({ country: 'IT', postalCode: '00100' }))).toBe(true); expect(msg(partySchema, party({ country: 'IT', postalCode: '!' }))).toBe('v.postal') })
})

describe('NIPT: ^[A-Z]\\d{8}[A-Z]$ after uppercasing and removing spaces', () => {
  it('valid', () => expect(niptField.parse('l 12345678 a')).toBe('L12345678A'))
  it('invalid', () => expect(msg(niptField, '123456789A')).toBe('v.nipt'))
  it('boundary', () => { expect(msg(niptField, 'L1234567A')).toBe('v.nipt'); expect(msg(niptField, 'L123456789A')).toBe('v.nipt') })
  it('business party requires company and tax number by country', () => {
    expect(msg(partySchema, party({ kind: 'business', company: 'Shembull shpk', taxNumber: 'X' }))).toBe('v.nipt')
    expect(ok(partySchema, party({ kind: 'business', company: 'Shembull shpk', taxNumber: 'L12345678A' }))).toBe(true)
    expect(msg(partySchema, party({ kind: 'business', company: '', taxNumber: 'L12345678A' }))).toBe('v.company')
    expect(msg(partySchema, party({ kind: 'business', company: 'Sh', country: 'XK', postalCode: '10000', taxNumber: '1' }))).toBe('v.nui')
    expect(msg(partySchema, party({ kind: 'business', company: 'Sh', country: 'IT', postalCode: '00100', taxNumber: '1' }))).toBe('v.tax')
  })
})

describe('EORI: 2 letters + up to 15 characters', () => {
  it('valid', () => expect(eoriField.parse('al k12345678a')).toBe('ALK12345678A'))
  it('invalid', () => expect(msg(eoriField, '12345')).toBe('v.eori'))
  it('boundary', () => { expect(ok(eoriField, `IT${'1'.repeat(15)}`)).toBe(true); expect(msg(eoriField, `IT${'1'.repeat(16)}`)).toBe('v.eori'); expect(eoriField.parse('')).toBe('') })
})

describe('HS code: 6, 8 or 10 digits', () => {
  it('valid', () => expect(hsField.parse('8471.30.00')).toBe('84713000'))
  it('invalid', () => expect(msg(hsField, '84713')).toBe('v.hs'))
  it('boundary', () => { expect(ok(hsField, '847130')).toBe(true); expect(ok(hsField, '8471300000')).toBe(true); expect(msg(hsField, '84713000001')).toBe('v.hs'); expect(hsField.parse(undefined)).toBe('') })
})

const goods = (o = {}) => ({ description: 'Pjesë këmbimi', hsCode: '', originCountry: 'AL', value: '1000', currency: 'EUR', condition: 'new', dangerous: false, dg: {}, lithium: false, temperatureControlled: false, tempMin: '', tempMax: '', fragile: false, oversized: false, insurance: false, ...o })
const goodsMsg = (o, international = true) => msg(makeGoodsSchema({ international }), goods(o))

describe('UN number: exactly 4 digits, required for dangerous goods', () => {
  it('valid', () => { expect(unField.parse('UN1203')).toBe('1203'); expect(goodsMsg({ dangerous: true, dg: { unNumber: '1203', dgClass: '3', netQuantity: '10 L' } })).toBeNull() })
  it('invalid', () => { expect(goodsMsg({ dangerous: true, dg: { unNumber: '', dgClass: '3', netQuantity: '1' } })).toBe('v.un') })
  it('boundary', () => { expect(msg(unField, '120')).toBe('v.un'); expect(msg(unField, '12034')).toBe('v.un') })
  it('class and net quantity required', () => {
    expect(goodsMsg({ dangerous: true, dg: { unNumber: '1203', netQuantity: '1' } })).toBe('v.dg_class')
    expect(goodsMsg({ dangerous: true, dg: { unNumber: '1203', dgClass: '3' } })).toBe('v.dg_net')
  })
})

describe('temperature: min < max, between −30 and +30 °C', () => {
  it('valid', () => expect(goodsMsg({ temperatureControlled: true, tempMin: '2', tempMax: '8' })).toBeNull())
  it('invalid', () => {
    expect(goodsMsg({ temperatureControlled: true, tempMin: '8', tempMax: '2' })).toBe('v.temp_order')
    expect(goodsMsg({ temperatureControlled: true, tempMin: '', tempMax: '2' })).toBe('v.temp_range')
    expect(goodsMsg({ temperatureControlled: true, tempMin: '2', tempMax: 'x' })).toBe('v.temp_range')
  })
  it('boundary', () => {
    expect(goodsMsg({ temperatureControlled: true, tempMin: '-30', tempMax: '30' })).toBeNull()
    expect(goodsMsg({ temperatureControlled: true, tempMin: '-31', tempMax: '0' })).toBe('v.temp_range')
    expect(goodsMsg({ temperatureControlled: true, tempMin: '0', tempMax: '30,5' })).toBe('v.temp_range')
    expect(goodsMsg({ temperatureControlled: true, tempMin: '5', tempMax: '5' })).toBe('v.temp_order')
  })
})

describe('goods value: > 0, currency decimals, required for insurance or international', () => {
  it('valid', () => expect(goodsMsg({ value: '1250,50' })).toBeNull())
  it('invalid', () => {
    expect(goodsMsg({ value: '' })).toBe('v.value_required')
    expect(goodsMsg({ value: '0' })).toBe('v.value_required')
    expect(goodsMsg({ value: '1.234,5' })).toBe('v.ambiguous_decimal')
    expect(goodsMsg({ value: '', insurance: true }, false)).toBe('v.value_required')
  })
  it('boundary', () => {
    expect(goodsMsg({ value: '' }, false)).toBeNull()
    expect(goodsMsg({ value: '0.01' })).toBeNull()
    expect(goodsMsg({ value: '0.001' })).toBe('v.value_decimals')
  })
  it('description required', () => expect(goodsMsg({ description: 'ab' })).toBe('v.description'))
})

const NOW = new Date('2026-12-14T10:00:00Z')
const tirana = { id: 'tirana', label: 'Tiranë', country: 'AL', lat: 41.3275, lng: 19.8187 }
const durres = { id: 'durres', label: 'Durrës', country: 'AL', lat: 41.3246, lng: 19.4565 }
const route = (o = {}) => ({ mode: 'road', service: 'ltl', origin: tirana, destination: durres, originScope: 'door', destinationScope: 'door', readyDate: '2026-12-15', incoterm: 'FCA', incotermPlace: 'Tiranë', ...o })
const routeMsg = (o, now = NOW) => msg(makeRouteSchema({ now }), route(o))

describe('ready date: not in the past in the origin time zone, warn on weekends', () => {
  it('valid', () => expect(routeMsg({})).toBeNull())
  it('invalid', () => { expect(routeMsg({ readyDate: '2026-12-13' })).toBe('v.date_past'); expect(routeMsg({ readyDate: '14/12/2026' })).toBe('v.date') })
  it('boundary: today in Tirana is fine even when UTC is still yesterday', () => {
    expect(todayInZone('Europe/Tirane', new Date('2026-12-13T23:30:00Z'))).toBe('2026-12-14')
    expect(routeMsg({ readyDate: '2026-12-14' }, new Date('2026-12-13T23:30:00Z'))).toBeNull()
  })
  it('weekend warning', () => { expect(readyDateWarnings('2026-12-19')).toEqual(['w.weekend']); expect(readyDateWarnings('2026-12-18')).toEqual([]); expect(readyDateWarnings('')).toEqual([]) })
})

describe('origin and destination: from search results with coordinates, not identical', () => {
  it('valid', () => expect(routeMsg({})).toBeNull())
  it('invalid', () => { expect(routeMsg({ origin: null })).toBe('v.place'); expect(routeMsg({ destination: { label: 'x', country: 'AL' } })).toBe('v.place') })
  it('boundary: identical place', () => { expect(routeMsg({ destination: tirana })).toBe('v.same_place'); expect(routeMsg({ destination: { ...tirana, id: 'other' } })).toBe('v.same_place') })
  it('service required unless recommend', () => { expect(routeMsg({ service: '' })).toBe('v.service'); expect(routeMsg({ mode: 'recommend', service: '' })).toBeNull() })
})

describe('incoterm: valid for mode, named place required', () => {
  it('valid', () => expect(routeMsg({ mode: 'sea', service: 'lcl', incoterm: 'FOB' })).toBeNull())
  it('invalid', () => { expect(routeMsg({ incoterm: 'FOB' })).toBe('v.incoterm_mode'); expect(routeMsg({ incoterm: '' })).toBe('v.incoterm') })
  it('boundary', () => { expect(routeMsg({ incotermPlace: 'T' })).toBe('v.incoterm_place'); expect(routeMsg({ incotermPlace: 'Ti' })).toBeNull() })
})

const file = (o = {}) => ({ name: 'fatura.pdf', size: 1000, type: 'application/pdf', sniffed: 'application/pdf', kind: 'invoice', ...o })
describe('files: PDF/JPG/PNG, ≤ 10 MB, ≤ 10 files, content checked', () => {
  it('valid', () => expect(ok(fileMetaSchema, file())).toBe(true))
  it('invalid', () => {
    expect(msg(fileMetaSchema, file({ name: 'x.exe' }))).toBe('v.file_type')
    expect(msg(fileMetaSchema, file({ name: 'x.pdf', sniffed: null }))).toBe('v.file_type')
    expect(msg(fileMetaSchema, file({ name: 'noext' }))).toBe('v.file_type')
  })
  it('boundary', () => {
    expect(ok(fileMetaSchema, file({ size: 10 * 1024 * 1024 }))).toBe(true)
    expect(msg(fileMetaSchema, file({ size: 10 * 1024 * 1024 + 1 }))).toBe('v.file_size')
    expect(ok(filesSchema, Array.from({ length: 10 }, () => file()))).toBe(true)
    expect(msg(filesSchema, Array.from({ length: 11 }, () => file()))).toBe('v.file_count')
  })
  it('sniffs content type', async () => {
    const mk = (bytes) => new Blob([new Uint8Array(bytes)])
    expect(await sniffFileType(mk([0x25, 0x50, 0x44, 0x46, 0x2d]))).toBe('application/pdf')
    expect(await sniffFileType(mk([0x89, 0x50, 0x4e, 0x47]))).toBe('image/png')
    expect(await sniffFileType(mk([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg')
    expect(await sniffFileType(mk([0x4d, 0x5a]))).toBeNull()
  })
})

describe('container number (ISO 6346)', () => {
  it('valid', () => expect(ok(containerNumberField, 'CSQU3054383')).toBe(true))
  it('invalid', () => expect(msg(containerNumberField, 'CSQU3054384')).toBe('v.container'))
  it('boundary', () => expect(ok(containerNumberField, 'CSQU305438')).toBe(false))
})

describe('air waybill', () => {
  it('valid', () => expect(ok(awbField, '02012345675')).toBe(true))
  it('invalid', () => expect(msg(awbField, '02012345676')).toBe('v.awb'))
  it('boundary', () => { expect(ok(awbField, '00000000000')).toBe(true); expect(ok(awbField, '0201234567')).toBe(false) })
})

describe('auth', () => {
  it('password: ≥ 12, no email or company inside', () => {
    expect(passwordProblems('a'.repeat(11))).toBe('v.password_short')
    expect(passwordProblems('a'.repeat(12))).toBeNull()
    expect(passwordProblems('x'.repeat(129))).toBe('v.password_long')
    expect(passwordProblems('artashembull-2026', { email: 'artashembull@x.example' })).toBe('v.password_email')
    expect(passwordProblems('my Dergesa Shpk 2026', { company: 'Dergesa shpk' })).toBe('v.password_company')
  })
  it('register account', () => {
    const base = { accountType: 'individual', name: 'Arta', email: 'arta@shembull.example', phone: '0691234567', password: 'kali i bardhë vrapon', terms: true, marketing: false }
    expect(ok(registerAccountSchema, base)).toBe(true)
    expect(msg(registerAccountSchema, { ...base, terms: false })).toBe('v.terms')
    expect(msg(registerAccountSchema, { ...base, password: 'short' })).toBe('v.password_short')
  })
  it('register business', () => {
    expect(ok(registerBusinessSchema, { company: 'Shembull', country: 'AL', taxNumber: 'L12345678A', eori: '' })).toBe(true)
    expect(msg(registerBusinessSchema, { company: 'Shembull', country: 'AL', taxNumber: 'L1', eori: '' })).toBe('v.nipt')
    expect(msg(registerBusinessSchema, { company: 'Shembull', country: 'XK', taxNumber: '1', eori: '' })).toBe('v.nui')
    expect(msg(registerBusinessSchema, { company: 'Shembull', country: 'IT', taxNumber: '1', eori: '' })).toBe('v.tax')
  })
  it('login and reset', () => {
    expect(ok(loginSchema, { email: 'a@b.example', password: 'x', remember: false })).toBe(true)
    expect(msg(resetPasswordSchema, { password: 'a'.repeat(12), confirm: 'b'.repeat(12) })).toBe('v.password_match')
    expect(msg(resetPasswordSchema, { password: 'a', confirm: 'a' })).toBe('v.password_short')
  })
})

describe('full schema', () => {
  it('merges steps and requires confirmations', () => {
    expect(msg(reviewSchema, { confirmCorrect: true, confirmNoProhibited: false })).toBe('v.confirm_prohibited')
    const values = { route: route() }
    const s = makeStepSchemas(values, { now: NOW })
    expect(Object.keys(s)).toEqual(['route', 'packages', 'goods', 'parties', 'review'])
    const full = makeFullSchema(values, { now: NOW })
    const r = full.safeParse({})
    expect(r.success).toBe(false)
  })
  it('notify party validated only when enabled', () => {
    const p = { sender: party(), receiver: party({ contact: 'Blerim Shembull' }), notifyEnabled: false, notify: {}, documents: [] }
    expect(ok(partiesSchema, p)).toBe(true)
    expect(msg(partiesSchema, { ...p, notifyEnabled: true, notify: { contact: 'Ana', email: 'bad' } })).toBe('v.email')
  })
})
