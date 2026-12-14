import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import {
  D, toD, roundUpTo, roundMoney, str, money, maxD, EngineInputError,
  measureLines, normalizeLine, chargeableWeight, pieceFits, suggestUnit, orientations,
  priceFreight, surchargeAmount, surchargeApplies, legAmount, insurancePremium, estimateDuties,
  convertCurrency, sumRounded, incotermsForMode, isIncotermValid, incotermPayers, incotermSuggestion,
  payerForCategory, resolveRule, estimateShipment, buildQuote, quoteDifference, selectValid,
} from './index.js'
import { CHARGEABLE_RULES, UNIT_TYPES, USABLE_VOLUME } from '../config/index.js'

const rule = (mode, service) => resolveRule(CHARGEABLE_RULES, mode, service)
const AIR = rule('air', 'standard')
const COURIER = rule('air', 'express')
const LCL = rule('sea', 'lcl')
const ROAD = rule('road', 'ltl')
const line = (q, l, w, h, kg, extra = {}) => ({ quantity: String(q), length: String(l), width: String(w), height: String(h), weight: String(kg), ...extra })

const CASES = {
  A: { lines: [line(2, 60, 40, 40, 10, { stackable: true })], m3: '0.192', gross: '20', air: '32', courier: '38.5', lcl: '1', road: '64' },
  B: { lines: [line(1, 120, 80, 150, 300, { stackable: false })], m3: '1.44', gross: '300', air: '300', courier: '300', lcl: '1.44', road: '700', ldm: '0.4' },
  C: { lines: [line(1, 120, 80, 150, 300, { stackable: true })], m3: '1.44', gross: '300', air: '300', courier: '300', lcl: '1.44', road: '480' },
  D: { lines: [line(3, 100, 100, 100, 1500, { stackable: false })], m3: '3', gross: '4500', air: '4500', courier: '4500', lcl: '4.5', road: '4500', ldm: '1.25' },
  E: { lines: [line(1, 55, 45, 35, 12.2, { stackable: true })], m3: '0.086625', gross: '12.2', air: '14.5', courier: '17.5', lcl: '1', road: '29' },
}

describe('required cases (brief 8.7)', () => {
  for (const [name, c] of Object.entries(CASES)) {
    it(`case ${name}`, () => {
      const t = measureLines(c.lines)
      expect(str(t.volumeM3)).toBe(c.m3)
      expect(str(t.grossKg)).toBe(c.gross)
      expect(str(chargeableWeight(t, AIR).value)).toBe(c.air)
      expect(str(chargeableWeight(t, COURIER).value)).toBe(c.courier)
      expect(str(chargeableWeight(t, LCL).value)).toBe(c.lcl)
      const road = chargeableWeight(t, ROAD)
      expect(str(road.value)).toBe(c.road)
      if (c.ldm) expect(str(road.ldm)).toBe(c.ldm)
    })
  }

  it('air shows one decimal place for the brief table (32.0, 300.0)', () => {
    expect(chargeableWeight(measureLines(CASES.A.lines), AIR).value.toFixed(1)).toBe('32.0')
    expect(chargeableWeight(measureLines(CASES.B.lines), AIR).value.toFixed(1)).toBe('300.0')
  })

  it('says which quantity won', () => {
    expect(chargeableWeight(measureLines(CASES.A.lines), AIR).basis).toBe('volume')
    expect(chargeableWeight(measureLines(CASES.B.lines), AIR).basis).toBe('gross')
    expect(chargeableWeight(measureLines(CASES.B.lines), ROAD).basis).toBe('ldm')
    expect(chargeableWeight(measureLines(CASES.C.lines), ROAD).basis).toBe('volume')
    expect(chargeableWeight(measureLines(CASES.D.lines), ROAD).basis).toBe('gross')
    expect(chargeableWeight(measureLines(CASES.A.lines), LCL).basis).toBe('minimum')
    expect(chargeableWeight(measureLines(CASES.B.lines), LCL).basis).toBe('volume')
    expect(chargeableWeight(measureLines(CASES.D.lines), LCL).basis).toBe('gross')
  })

  it('weight break: 80 kg, tiers 45 @ 3.20 and 100 @ 2.40 charges 240.00', () => {
    const r = priceFreight('80', { minimumCharge: '0', tiers: [{ minQty: '100', rate: '2.40' }, { minQty: '45', rate: '3.20' }] })
    expect(money(r.amount, 2)).toBe('240.00')
    expect(str(r.weightBreak.appliedQty)).toBe('100')
    expect(money(r.weightBreak.saved, 2)).toBe('16.00')
  })

  it('insurance: C 10 000, F 1 000, r 0.3 % gives 36.42', () => {
    const r = insurancePremium({ goodsValue: '10000', freight: '1000', rate: '0.003', cover: '1.1', minimum: '0' })
    expect(money(r.value, 2)).toBe('36.42')
  })

  it('duty 10 % and VAT 20 %: CIF 11 036.42, duty 1 103.64, VAT 2 428.01', () => {
    const r = estimateDuties({ goodsValue: '10000', freight: '1000', insurance: '36.42', dutyRate: '0.10', vatRate: '0.20', decimals: 2 })
    expect(r.customsValue.toFixed(2)).toBe('11036.42')
    expect(r.duty.toFixed(2)).toBe('1103.64')
    expect(r.vat.toFixed(2)).toBe('2428.01')
    expect(r.status).toBe('estimate')
  })
})

describe('decimal helpers', () => {
  it('rejects invalid input', () => {
    expect(() => toD(NaN)).toThrow(EngineInputError)
    expect(() => toD(Infinity)).toThrow(/finite/)
    expect(() => toD('')).toThrow(/missing/)
    expect(() => toD(null)).toThrow(/missing/)
    expect(() => toD('abc')).toThrow(/not a number/)
    expect(toD(new D(2)).toString()).toBe('2')
    expect(toD(3).toString()).toBe('3')
  })
  it('rounds', () => {
    expect(str(roundUpTo('14.4375', '0.5'))).toBe('14.5')
    expect(str(roundUpTo('14.5', '0.5'))).toBe('14.5')
    expect(roundMoney('2.345', 2).toFixed(2)).toBe('2.35')
    expect(roundMoney('-2.345', 2).toFixed(2)).toBe('-2.35')
    expect(str(maxD(new D(1), new D(3)))).toBe('3')
    expect(new EngineInputError('x').field).toBeUndefined()
  })
})

describe('measure', () => {
  it('converts inch and lb exactly and keeps what was typed', () => {
    const n = normalizeLine(line(1, 10, 10, 10, 10, { dimUnit: 'in', weightUnit: 'lb' }))
    expect(str(n.lengthCm)).toBe('25.4')
    expect(str(n.perPieceKg)).toBe('4.5359237')
    expect(n.typed.dimUnit).toBe('in')
  })
  it('weight per line divides into per piece, per piece multiplies into per line', () => {
    const perLine = normalizeLine(line(4, 10, 10, 10, 20, { weightMode: 'line' }))
    expect(str(perLine.perPieceKg)).toBe('5')
    expect(str(perLine.lineKg)).toBe('20')
    const perPiece = normalizeLine(line(4, 10, 10, 10, 20, { weightMode: 'piece' }))
    expect(str(perPiece.lineKg)).toBe('80')
  })
  it('rejects bad lines', () => {
    expect(() => normalizeLine(line(0, 1, 1, 1, 1))).toThrow(/quantity/)
    expect(() => normalizeLine(line(1.5, 1, 1, 1, 1))).toThrow(/quantity/)
    expect(() => normalizeLine(line(1, 0, 1, 1, 1))).toThrow(/length/)
    expect(() => normalizeLine(line(1, 1, 1, 1, 0))).toThrow(/weight/)
    expect(() => normalizeLine(line(1, 1, 1, 1, 1, { dimUnit: 'mm' }))).toThrow(/unit/)
    expect(() => normalizeLine(line(1, 1, 1, 1, 1, { weightUnit: 'g' }))).toThrow(/unit/)
  })
  it('empty shipment is zero', () => {
    const t = measureLines([])
    expect(str(t.volumeM3)).toBe('0')
    expect(str(t.pieces)).toBe('0')
  })
  it('returns working steps', () => {
    const t = measureLines(CASES.A.lines)
    expect(t.steps.map((s) => s.id)).toEqual(['line_volume', 'line_weight', 'volume_total', 'gross_total'])
    expect(t.steps[0].result).toBe('192000')
  })
})

describe('chargeable', () => {
  it('per unit services have no chargeable weight', () => {
    const r = chargeableWeight(measureLines(CASES.A.lines), rule('sea', 'fcl'))
    expect(r.value).toBeNull()
    expect(r.unit).toBe('unit')
  })
  it('unknown method throws', () => {
    expect(() => chargeableWeight(measureLines(CASES.A.lines), { method: 'magic' })).toThrow(/unknown/)
  })
  it('resolveRule returns null when nothing matches', () => {
    expect(resolveRule(CHARGEABLE_RULES, 'rail', 'x')).toBeNull()
  })
})

describe('fit', () => {
  const c20 = UNIT_TYPES.find((u) => u.id === '20DV')
  const piece = (l, w, h, thisSideUp = false) => ({ lengthCm: new D(l), widthCm: new D(w), heightCm: new D(h), thisSideUp })
  it('orientations respect "this side up"', () => {
    expect(orientations(piece(1, 2, 3, true))).toHaveLength(2)
    expect(orientations(piece(1, 2, 3))).toHaveLength(6)
  })
  it('a tall piece fits lying down unless it must stay upright', () => {
    expect(pieceFits(piece(100, 100, 300), c20)).toBe(true)
    expect(pieceFits(piece(100, 100, 300, true), c20)).toBe(false)
  })
  it('suggests the smallest unit that passes door, weight and volume', () => {
    const t = measureLines(CASES.D.lines)
    const r = suggestUnit(t, UNIT_TYPES.filter((u) => u.mode === 'sea'), USABLE_VOLUME.ratio)
    expect(r.suggested).toBe('20DV')
    const heavy = measureLines([line(1, 1000, 200, 200, 1000)])
    expect(suggestUnit(heavy, UNIT_TYPES.filter((u) => u.mode === 'sea'), '0.85').suggested).toBe('40DV')
    const huge = measureLines([line(1, 1300, 100, 100, 10)])
    const none = suggestUnit(huge, UNIT_TYPES.filter((u) => u.mode === 'sea'), '0.85')
    expect(none.suggested).toBeNull()
    expect(none.evaluated.every((e) => !e.checks.door)).toBe(true)
  })
})

describe('price', () => {
  const card = { minimumCharge: '50', tiers: [{ minQty: '0', rate: '4' }, { minQty: '45', rate: '3.20' }, { minQty: '100', rate: '2.40' }] }
  it('missing rate card', () => {
    expect(priceFreight('10', null).missing).toEqual(['rate'])
    expect(priceFreight('10', { tiers: [] }).missing).toEqual(['rate'])
  })
  it('minimum charge applies', () => {
    expect(money(priceFreight('5', card).amount, 2)).toBe('50.00')
  })
  it('no weight break when the current tier is cheaper', () => {
    const r = priceFreight('46', card)
    expect(money(r.amount, 2)).toBe('147.20')
    expect(r.weightBreak).toBeNull()
  })
  it('top tier has no next tier', () => {
    expect(money(priceFreight('200', card).amount, 2)).toBe('480.00')
  })
  it('minimum charge defaults to zero', () => {
    expect(money(priceFreight('1', { tiers: [{ minQty: '0', rate: '2' }] }).amount, 2)).toBe('2.00')
  })
  it('surcharge types, minimum and maximum', () => {
    const ctx = { chargeableKg: new D(100), units: new D(3), amounts: { freight: new D(200), other: new D(10) } }
    expect(str(surchargeAmount({ type: 'fixed', amount: '15' }, ctx))).toBe('15')
    expect(str(surchargeAmount({ type: 'per_kg', amount: '0.1' }, ctx))).toBe('10')
    expect(str(surchargeAmount({ type: 'per_unit', amount: '2' }, ctx))).toBe('6')
    expect(str(surchargeAmount({ type: 'percent_of', amount: '10' }, ctx))).toBe('20')
    expect(str(surchargeAmount({ type: 'percent_of', amount: '10', of: 'other' }, ctx))).toBe('1')
    expect(str(surchargeAmount({ type: 'percent_of', amount: '10', of: 'none' }, ctx))).toBe('0')
    expect(str(surchargeAmount({ type: 'per_kg', amount: '0.1', minimum: '25' }, ctx))).toBe('25')
    expect(str(surchargeAmount({ type: 'per_kg', amount: '0.1', maximum: '5' }, ctx))).toBe('5')
    expect(str(surchargeAmount({ type: 'per_kg', amount: '1' }, {}))).toBe('0')
    expect(str(surchargeAmount({ type: 'per_unit', amount: '1' }, {}))).toBe('0')
    expect(str(surchargeAmount({ type: 'percent_of', amount: '1' }, {}))).toBe('0')
    expect(() => surchargeAmount({ type: 'odd', amount: '1' }, ctx)).toThrow(/unknown/)
  })
  it('surcharge conditions', () => {
    expect(surchargeApplies({ modes: ['air'] }, { mode: 'road' })).toBe(false)
    expect(surchargeApplies({ modes: ['air'] }, { mode: 'air' })).toBe(true)
    expect(surchargeApplies({ when: 'dangerousGoods' }, { mode: 'air', flags: {} })).toBe(false)
    expect(surchargeApplies({ when: 'dangerousGoods' }, { mode: 'air', flags: { dangerousGoods: true } })).toBe(true)
    expect(surchargeApplies({ when: 'x' }, { mode: 'air' })).toBe(false)
  })
  it('pickup and delivery legs', () => {
    expect(legAmount(null, { zone: 'A' })).toBeNull()
    expect(legAmount({ method: 'zone', zones: { A: '30' } }, null)).toBeNull()
    expect(str(legAmount({ method: 'zone', zones: { A: '30' } }, { zone: 'A' }))).toBe('30')
    expect(legAmount({ method: 'zone', zones: { A: '30' } }, { zone: 'B' })).toBeNull()
    expect(legAmount({ method: 'zone' }, { zone: 'B' })).toBeNull()
    expect(str(legAmount({ method: 'distance', perKm: '1.2', minimum: '40' }, { distanceKm: '10' }))).toBe('40')
    expect(str(legAmount({ method: 'distance', perKm: '1.2' }, { distanceKm: '100' }))).toBe('120')
    expect(legAmount({ method: 'distance', perKm: '1.2' }, { distanceKm: null })).toBeNull()
    expect(legAmount({ method: 'distance', perKm: '1.2' }, {})).toBeNull()
    expect(legAmount({ method: 'other' }, { zone: 'A' })).toBeNull()
  })
  it('insurance minimum premium', () => {
    expect(str(insurancePremium({ goodsValue: '100', freight: '0', rate: '0.003', cover: '1.1', minimum: '25' }).value)).toBe('25')
    expect(money(insurancePremium({ goodsValue: '100', freight: '0', rate: '0.003', cover: '1.1' }).value, 2)).toBe('0.33')
  })
  it('duties: unknown duty or VAT rate is "to confirm", never zero', () => {
    const noDuty = estimateDuties({ goodsValue: '100', freight: '10', dutyRate: null, vatRate: '0.2', decimals: 2 })
    expect(noDuty.status).toBe('to_confirm')
    expect(noDuty.duty).toBeNull()
    expect(noDuty.customsValue.toFixed(2)).toBe('110.00')
    const noVat = estimateDuties({ goodsValue: '100', freight: '10', insurance: '0', dutyRate: '0.1', vatRate: undefined, decimals: 2 })
    expect(noVat.status).toBe('to_confirm')
    expect(noVat.duty.toFixed(2)).toBe('11.00')
    expect(noVat.vat).toBeNull()
    const fob = estimateDuties({ goodsValue: '100', freight: '10', dutyRate: '0.1', vatRate: '0.2', basis: 'FOB', otherTaxable: '5', decimals: 2 })
    expect(fob.customsValue.toFixed(2)).toBe('100.00')
    expect(fob.vat.toFixed(2)).toBe('23.00')
  })
  it('currency conversion keeps rate, source and timestamp', () => {
    const r = convertCurrency('100', { rate: '1.08', from: 'EUR', to: 'USD', source: 'ECB', timestamp: '2026-12-01T14:00:00Z' }, 2)
    expect(r.amount.toFixed(2)).toBe('108.00')
    expect(r.source).toBe('ECB')
    expect(r.rate).toBe('1.08')
  })
  it('totals the rounded lines', () => {
    const lines = [{ amount: roundMoney('0.005', 2) }, { amount: roundMoney('0.005', 2) }, { amount: roundMoney('0.005', 2) }]
    expect(sumRounded(lines).toFixed(2)).toBe('0.03')
  })
})

describe('incoterms', () => {
  it('hides sea-only terms for road and air', () => {
    expect(incotermsForMode('sea')).toHaveLength(11)
    expect(incotermsForMode('air')).toEqual(['EXW', 'FCA', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'])
    expect(isIncotermValid('FOB', 'road')).toBe(false)
    expect(isIncotermValid('FOB', 'sea')).toBe(true)
  })
  it('payers', () => {
    expect(incotermPayers('XXX')).toBeNull()
    expect(incotermPayers('DDP').duties).toBe('seller')
    expect(incotermPayers('EXW').pickup).toBe('buyer')
    expect(incotermPayers('CIF').insurance).toBe('seller')
    expect(payerForCategory('FCA', 'freight')).toBe('buyer')
    expect(payerForCategory('FCA', 'unknown')).toBeNull()
    expect(payerForCategory(undefined, 'freight')).toBeNull()
  })
  it('suggests FCA, CPT or CIP for containers', () => {
    expect(incotermSuggestion('FOB', 'sea', 'fcl')).toEqual(['FCA', 'CPT', 'CIP'])
    expect(incotermSuggestion('FCA', 'sea', 'fcl')).toBeNull()
    expect(incotermSuggestion('FOB', 'sea', 'lcl')).toBeNull()
    expect(incotermSuggestion('ZZZ', 'sea', 'fcl')).toEqual(['FCA', 'CPT', 'CIP'])
  })
})

describe('config selection', () => {
  const recs = [
    { id: 1, validFrom: '2026-01-01', validTo: '2026-06-30' },
    { id: 2, validFrom: '2026-07-01', validTo: null },
    { id: 3, validFrom: '2026-09-01', validTo: null },
  ]
  it('picks the record valid on the date, newest first', () => {
    expect(selectValid(recs, '2026-03-01').id).toBe(1)
    expect(selectValid(recs, '2026-08-01').id).toBe(2)
    expect(selectValid(recs, '2026-10-01').id).toBe(3)
    expect(selectValid(recs, '2025-01-01')).toBeNull()
    expect(selectValid(recs, '2026-10-01', (r) => r.id !== 3).id).toBe(2)
    expect(selectValid([...recs].reverse(), '2026-10-01').id).toBe(3)
  })
})

describe('buildQuote', () => {
  const base = { rule: AIR, units: UNIT_TYPES, usableRatio: '0.85', decimals: 2 }
  const card = { minimumCharge: '0', tiers: [{ minQty: '0', rate: '2' }] }
  const input = { mode: 'air', service: 'standard', lines: CASES.A.lines, incoterm: 'CPT', flags: {} }

  it('no rate → on request, no price', () => {
    const r = buildQuote(input, base)
    expect(r.status).toBe('on_request')
    expect(r.missing).toContain('rate')
    expect(r.total).toBeNull()
  })
  it('prices, adds surcharges, legs, insurance and estimates duties', () => {
    const r = buildQuote(
      { ...input, flags: { dangerousGoods: true }, pickup: { zone: 'A' }, delivery: { distanceKm: '10' }, insurance: true, goodsValue: '1000' },
      {
        ...base,
        rateCard: card,
        surcharges: [
          { id: 'fuel', type: 'percent_of', amount: '10' },
          { id: 'dg', type: 'fixed', amount: '30', when: 'dangerousGoods', category: 'surcharge', labelKey: 'dg' },
          { id: 'tail', type: 'fixed', amount: '30', when: 'tailLift' },
        ],
        pickupRate: { method: 'zone', zones: { A: '20' } },
        deliveryRate: { method: 'distance', perKm: '1', minimum: '15' },
        insurance: { rate: '0.003', cover: '1.1', minimum: '0' },
        duties: { dutyRate: '0.1', vatRate: '0.2' },
      },
    )
    expect(r.status).toBe('priced')
    expect(r.lines.map((l) => l.id)).toEqual(['freight', 'fuel', 'dg', 'pickup', 'delivery', 'insurance'])
    expect(r.lines[0].amount.toFixed(2)).toBe('64.00')
    expect(r.lines[1].amount.toFixed(2)).toBe('6.40')
    expect(r.lines[0].payer).toBe('seller')
    expect(r.lines.find((l) => l.id === 'insurance').payer).toBe('buyer')
    expect(r.total.toFixed(2)).toBe(sumRounded(r.lines).toFixed(2))
    expect(r.duties.status).toBe('estimate')
  })
  it('missing pickup, delivery or insurance rate → on request', () => {
    const cfg = { ...base, rateCard: card }
    expect(buildQuote({ ...input, pickup: { zone: 'A' } }, cfg).missing).toEqual(['pickup'])
    expect(buildQuote({ ...input, delivery: { zone: 'A' } }, cfg).missing).toEqual(['delivery'])
    expect(buildQuote({ ...input, insurance: true, goodsValue: '10' }, cfg).missing).toEqual(['insurance'])
    expect(buildQuote({ ...input, insurance: true, goodsValue: '10' }, { ...cfg, insurance: { rate: null } }).missing).toEqual(['insurance'])
    expect(buildQuote({ ...input, insurance: true }, { ...cfg, insurance: { rate: '0.003', cover: '1.1' } }).missing).toEqual(['insurance'])
    expect(buildQuote({ ...input, insurance: true, goodsValue: '10' }, { ...base, insurance: { rate: '0.003', cover: '1.1' } }).missing).toEqual(['rate'])
  })
  it('goods value without insurance still estimates duties, missing duty config → to confirm', () => {
    const r = buildQuote({ ...input, goodsValue: '500' }, { ...base, rateCard: card })
    expect(r.duties.status).toBe('to_confirm')
    const noGoods = buildQuote(input, { ...base, rateCard: card })
    expect(noGoods.duties).toBeNull()
  })
  it('per-unit service picks a container and prices one unit', () => {
    const cfg = { ...base, rule: rule('sea', 'fcl'), units: UNIT_TYPES.filter((u) => u.mode === 'sea'), rateCard: { tiers: [{ minQty: '1', rate: '1500' }] } }
    const r = buildQuote({ ...input, mode: 'sea', service: 'fcl', lines: CASES.D.lines, incoterm: 'FCA' }, { ...cfg, surcharges: [{ id: 'thc', type: 'per_unit', amount: '100' }] })
    expect(r.fit.suggested).toBe('20DV')
    expect(r.total.toFixed(2)).toBe('1600.00')
    const none = buildQuote({ ...input, mode: 'sea', service: 'fcl', lines: [line(1, 1300, 100, 100, 10)] }, cfg)
    expect(none.missing).toEqual(['unit'])
  })
  it('estimateShipment without per-unit has no fit', () => {
    expect(estimateShipment(CASES.A.lines, base).fit).toBeNull()
  })
  it('quoteDifference', () => {
    expect(quoteDifference(null, '1')).toBeNull()
    expect(quoteDifference(undefined, '1')).toBeNull()
    expect(quoteDifference('10.00', '10')).toBeNull()
    expect(quoteDifference('10.00', '11.50')).toEqual({ local: '10', server: '11.5', diff: '1.5' })
  })
})

describe('properties', () => {
  const dim = fc.integer({ min: 1, max: 1360 })
  const arbLine = fc.record({
    quantity: fc.integer({ min: 1, max: 50 }).map(String),
    length: dim.map(String),
    width: dim.map(String),
    height: dim.map(String),
    weight: fc.integer({ min: 1, max: 100000 }).map((n) => (n / 100).toFixed(2)),
    stackable: fc.boolean(),
  })
  const rules = [AIR, COURIER, LCL, ROAD]
  const lines = fc.array(arbLine, { minLength: 1, maxLength: 6 })

  it('chargeable is never below gross', () => {
    fc.assert(fc.property(lines, (ls) => {
      const t = measureLines(ls)
      for (const r of [AIR, COURIER, ROAD]) expect(chargeableWeight(t, r).value.gte(t.grossKg)).toBe(true)
      expect(chargeableWeight(t, LCL).value.gte(t.grossKg.div(1000))).toBe(true)
    }))
  })
  it('adding a piece never lowers chargeable weight', () => {
    fc.assert(fc.property(lines, arbLine, (ls, extra) => {
      const before = measureLines(ls)
      const after = measureLines([...ls, extra])
      for (const r of rules) expect(chargeableWeight(after, r).value.gte(chargeableWeight(before, r).value)).toBe(true)
    }))
  })
  it('line order never changes the result', () => {
    fc.assert(fc.property(lines, (ls) => {
      const a = measureLines(ls)
      const b = measureLines([...ls].reverse())
      for (const r of rules) expect(str(chargeableWeight(a, r).value)).toBe(str(chargeableWeight(b, r).value))
    }))
  })
  it('inch and lb input matches the same cm and kg input', () => {
    fc.assert(fc.property(fc.array(fc.record({
      quantity: fc.integer({ min: 1, max: 20 }).map(String),
      length: fc.integer({ min: 1, max: 500 }), width: fc.integer({ min: 1, max: 500 }), height: fc.integer({ min: 1, max: 500 }),
      weight: fc.integer({ min: 1, max: 5000 }), stackable: fc.boolean(),
    }), { minLength: 1, maxLength: 4 }), (raw) => {
      const imperial = raw.map((l) => ({ ...l, length: String(l.length), width: String(l.width), height: String(l.height), weight: String(l.weight), dimUnit: 'in', weightUnit: 'lb' }))
      const metric = raw.map((l) => ({
        ...l,
        length: new D(l.length).mul('2.54').toFixed(), width: new D(l.width).mul('2.54').toFixed(), height: new D(l.height).mul('2.54').toFixed(),
        weight: new D(l.weight).mul('0.45359237').toFixed(),
      }))
      const a = measureLines(imperial)
      const b = measureLines(metric)
      expect(str(a.volumeM3)).toBe(str(b.volumeM3))
      for (const r of rules) expect(str(chargeableWeight(a, r).value)).toBe(str(chargeableWeight(b, r).value))
    }))
  })
})
