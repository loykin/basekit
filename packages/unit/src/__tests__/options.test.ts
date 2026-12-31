import { describe, expect, it } from 'vitest'
import { createFormatter, formatUnit, isUnitType } from '../index'

describe('custom labels and stored units', () => {
  it('preserves spacing and applies suffixes after built-in units', () => {
    expect(formatUnit(29, { unit: 'none', suffix: ' dB' })).toBe('29 dB')
    expect(formatUnit(1234567, { unit: 'none', suffix: '건' })).toBe('1234567건')
    expect(createFormatter({ unit: 'bytes', suffix: '/s' })(1536)).toBe('1.54 KB/s')
  })

  it('only accepts exact registered keys', () => {
    for (const unit of ['none', 'percentpoint', 'Bps', 'bps', 'km/h']) {
      expect(isUnitType(unit)).toBe(true)
    }
    for (const unit of ['dB', 'BPS', 'constructor', '__proto__', 'toString', null, ['ms']]) {
      expect(isUnitType(unit)).toBe(false)
    }
  })

  it('keeps number options for invalid runtime input', () => {
    // @ts-expect-error Unvalidated values can arrive from JavaScript.
    expect(formatUnit(29, { unit: 'dB', decimals: 2, suffix: '!' })).toBe('29.00!')
  })
})

describe('raw numbers', () => {
  it.each([
    [1234567, '1234567'],
    [-1234567, '-1234567'],
    [Number.MAX_SAFE_INTEGER, '9007199254740991'],
    [1000000000000000.1, '1000000000000000.1'],
    [1234567.89, '1234567.89'],
    [0.1 + 0.2, '0.3'],
    [1 / 3, '0.333333'],
    [88.1234567, '88.1235'],
    [-88.1234567, '-88.1235'],
    [0.00000001234567, '1.23457e-8'],
    [1.9999999999999998, '2'],
    [99999.99, '100000'],
    [100000.12345678, '100000.123457'],
    [-1234567.89123456, '-1234567.891235'],
  ] as const)('formats %s without explicit precision', (value, expected) => {
    expect(formatUnit(value, { unit: 'none' })).toBe(expected)
  })

  it('applies automatic precision before signs and suffixes', () => {
    const format = createFormatter({ unit: 'none', signed: true, suffix: ' dB' })
    expect(format(88.1234567)).toBe('+88.1235 dB')
    expect(format(1234567)).toBe('+1234567 dB')
  })

  it('respects explicit precision', () => {
    expect(formatUnit(1 / 3, { unit: 'none', decimals: 8 })).toBe('0.33333333')
    expect(formatUnit(1234567, { unit: 'none', decimals: 2 })).toBe('1234567.00')
  })
})

describe('differences', () => {
  it('formats differences in percentage points without scaling', () => {
    expect(formatUnit(-1.26, { unit: 'percentpoint', decimals: 1 })).toBe('-1.3%p')
    const delta = createFormatter({ unit: 'percentpoint', signed: true, decimals: 1 })
    expect(delta(1.26)).toBe('+1.3%p')
    expect(delta(0.01)).toBe('0.0%p')
    expect(delta(-0.01)).toBe('0.0%p')
    expect(delta(0)).toBe('0.0%p')
  })

  it('uses displayed precision for signs across scales and locales', () => {
    expect(formatUnit(999999, { unit: 'bytes', signed: true })).toBe('+1 MB')
    expect(formatUnit(15, { unit: 'none', signed: true, suffix: '건' })).toBe('+15건')
    const usd = createFormatter({ unit: 'usd', signed: true })
    expect(usd(1)).toBe('+$1.00')
    expect(usd(-0.001)).toBe('$0.00')
    expect(usd(-1)).toBe('-$1.00')
    expect(formatUnit(1.2, { unit: 'locale', locale: 'de-DE', signed: true })).toBe('+1,2')
  })
})

describe('rounding at display boundaries', () => {
  it.each([
    ['bytes', 999.94, '+999.9 B'], ['bytes', 999.96, '+1.0 KB'],
    ['kibytes', 1023.96, '+1.0 KiB'], ['bps', -999.96, '-1.0 Kbps'],
    ['durationS', 59.94, '+59.9 s'], ['durationS', 59.96, '+1.0 min'],
    ['durationS', -86399, '-1.0 d'], ['duration', 0, '0 ms'],
  ] as const)('formats %s at %s', (unit, value, expected) => {
    expect(formatUnit(value, { unit, decimals: 1, signed: true })).toBe(expected)
  })
})
