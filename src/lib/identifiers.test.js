import { describe, it, expect } from 'vitest'
import * as id from './identifiers.js'

describe('identifiers', () => {
  it('NIPT: valid, invalid, boundary', () => {
    expect(id.isValidNipt('k 1234 5678 a')).toBe(true)
    expect(id.isValidNipt('K1234567A')).toBe(false)
    expect(id.isValidNipt('K123456789A')).toBe(false)
    expect(id.isValidNipt('123456789A')).toBe(false)
  })
  it('NUI', () => {
    expect(id.isValidNui('811234567')).toBe(true)
    expect(id.isValidNui('81123456')).toBe(false)
  })
  it('EORI: 2 letters + up to 15 chars', () => {
    expect(id.isValidEori('al k12345678a')).toBe(true)
    expect(id.isValidEori('DE123456789012345')).toBe(true)
    expect(id.isValidEori('DE1234567890123456')).toBe(false)
    expect(id.isValidEori('D1234')).toBe(false)
    expect(id.isValidEori('DE')).toBe(false)
  })
  it('HS code: 6, 8 or 10 digits', () => {
    expect(id.isValidHs('8471.30')).toBe(true)
    expect(id.isValidHs('8471 30 00')).toBe(true)
    expect(id.isValidHs('8471300010')).toBe(true)
    expect(id.isValidHs('84713')).toBe(false)
    expect(id.isValidHs('8471300')).toBe(false)
    expect(id.isValidHs('84713000101')).toBe(false)
  })
  it('UN number', () => {
    expect(id.isValidUn('UN 3480')).toBe(true)
    expect(id.isValidUn('1203')).toBe(true)
    expect(id.isValidUn('120')).toBe(false)
    expect(id.isValidUn('12034')).toBe(false)
  })
  it('ISO 6346: CSQU3054383 valid, CSQU3054384 not', () => {
    expect(id.isValidContainerNumber('CSQU3054383')).toBe(true)
    expect(id.isValidContainerNumber('csqu 305438-3')).toBe(true)
    expect(id.isValidContainerNumber('CSQU3054384')).toBe(false)
    expect(id.isValidContainerNumber('CSQA3054383')).toBe(false)
    expect(id.isValidContainerNumber('CSQU305438')).toBe(false)
  })
  it('AWB: last digit = serial mod 7', () => {
    // serial 1234567 % 7 = 5
    expect(id.isValidAwb('020-1234567 5')).toBe(true)
    expect(id.isValidAwb('02012345676')).toBe(false)
    expect(id.isValidAwb('0201234567')).toBe(false)
    expect(id.isValidAwb('02012345670')).toBe(false)
    // boundary: serial 0000000 → 0
    expect(id.isValidAwb('00000000000')).toBe(true)
  })
  it('postal codes by country', () => {
    expect(id.isValidPostalCode('1001', 'AL')).toBe(true)
    expect(id.isValidPostalCode('10001', 'AL')).toBe(false)
    expect(id.isValidPostalCode('10000', 'XK')).toBe(true)
    expect(id.isValidPostalCode('1000', 'XK')).toBe(false)
    expect(id.isValidPostalCode('SW1A 1AA', 'GB')).toBe(true)
    expect(id.isValidPostalCode('!', 'GB')).toBe(false)
  })
  it('tracking numbers', () => {
    expect(id.isTrackingNumber('DRG-2026-000123')).toBe(true)
    expect(id.isTrackingNumber('CSQU3054383')).toBe(true)
    expect(id.isTrackingNumber('hello')).toBe(false)
  })
})
