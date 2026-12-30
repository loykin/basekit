import { describe, expect, it } from 'vitest'
import { createFormatter, formatUnit, isUnitType, type UnitType } from '../index'

describe('formatUnit', () => {
  it('auto-scales bytes', () => {
    expect(formatUnit(1536, { unit: 'bytes', decimals: 1 })).toBe('1.5 KB')
  })

  it('auto-scales byte inputs using IEC units', () => {
    expect(formatUnit(1536, { unit: 'kibytes', decimals: 2 })).toBe('1.50 KiB')
    expect(formatUnit(1_048_576, { unit: 'kibytes', decimals: 2 })).toBe('1.00 MiB')
  })

  it('promotes rounded byte values to the next unit', () => {
    expect(formatUnit(999_999, { unit: 'bytes' })).toBe('1 MB')
  })

  it('promotes rounded bits and data rates to the next unit', () => {
    expect(formatUnit(999_999, { unit: 'bits' })).toBe('1 Mb')
    expect(formatUnit(999_999, { unit: 'bps' })).toBe('1 Mbps')
    expect(formatUnit(999_999, { unit: 'Bps' })).toBe('1 MBps')
    expect(formatUnit(999.9, { unit: 'Kbps', decimals: 0 })).toBe('1 Mbps')
  })

  it('keeps existing bits and rate scaling', () => {
    expect(formatUnit(1500, { unit: 'bits', decimals: 1 })).toBe('1.5 Kb')
    expect(formatUnit(2.5, { unit: 'Mbps' })).toBe('2.5 Mbps')
    expect(formatUnit(512, { unit: 'Bps' })).toBe('512 B/s')
    expect(formatUnit(0, { unit: 'bps' })).toBe('0 bps')
  })

  it('promotes rounded durations to the next unit', () => {
    expect(formatUnit(59_999, { unit: 'duration' })).toBe('1 min')
    expect(formatUnit(3_599_999, { unit: 'duration' })).toBe('1 h')
  })

  it('formats percentages expressed as fractions', () => {
    expect(formatUnit(0.9234, { unit: 'percentunit', decimals: 2 })).toBe('92.34%')
  })

  it('creates reusable formatters', () => {
    const formatter = createFormatter({ unit: 'mbytes', decimals: 2 })
    expect(formatter(1_024_000_000)).toBe('1024.00 MB')
  })
})

function currency(code: string): [number, string] {
  const value = 1234.56
  return [value, new Intl.NumberFormat('en-US', { style: 'currency', currency: code }).format(value)]
}

const examples = {
  bytes: [-999_999, '-1 MB'],
  kbytes: [1_500, '1.5 KB'],
  mbytes: [1.5e6, '1.5 MB'],
  gbytes: [1.5e9, '1.5 GB'],
  tbytes: [1.5e12, '1.5 TB'],
  pbytes: [1.5e15, '1.5 PB'],
  kibytes: [1024, '1 KiB'],
  mibytes: [1024, '1 KiB'],
  gibytes: [1024 ** 3, '1 GiB'],
  tibytes: [1024 ** 4, '1 TiB'],
  pibytes: [1024 ** 5, '1 PiB'],
  bits: [1, '1 b'], kbits: [1.5, '1.5 Kb'], mbits: [1, '1 Mb'], gbits: [1, '1 Gb'],
  bps: [1, '1 bps'], Kbps: [1, '1 Kbps'], Mbps: [1, '1 Mbps'],
  Gbps: [1, '1 Gbps'], Tbps: [1, '1 Tbps'],
  Bps: [1, '1 B/s'], KBps: [1, '1 KBps'], MBps: [1, '1 MBps'],
  GBps: [1, '1 GBps'], TBps: [1, '1 TBps'],
  ns: [1, '1 ns'], us: [1, '1 µs'], ms: [1, '1 ms'], s: [3600, '3600 s'],
  min: [1, '1 min'], h: [1, '1 h'], d: [1, '1 d'],
  duration: [0, '0 ms'], durationS: [59.999, '1 min'],
  percent: [42, '42%'], percentunit: [0.9234, '92.3%'], percentpoint: [-1.2, '-1.2%p'],
  usd: currency('USD'), eur: currency('EUR'), krw: currency('KRW'), jpy: currency('JPY'),
  gbp: currency('GBP'), cny: currency('CNY'), inr: currency('INR'), brl: currency('BRL'),
  aud: currency('AUD'), cad: currency('CAD'), chf: currency('CHF'), hkd: currency('HKD'),
  sgd: currency('SGD'),
  none: [1234567, '1234567'], short: [1500, '1.5K'],
  scientific: [1500, '1.5E3'], locale: [1500, '1,500'],
  reqps: [123, '123 req/s'], rps: [1, '1 r/s'], wps: [1, '1 w/s'],
  iops: [1, '1 IOPS'], ops: [1, '1 ops/s'], rpm: [1, '1 rpm'], rph: [1, '1 rph'],
  celsius: [20, '20 °C'], fahrenheit: [32, '32 °F'], kelvin: [300, '300 K'],
  m: [1, '1 m'], km: [1, '1 km'], cm: [1, '1 cm'], mm: [1, '1 mm'],
  mi: [1, '1 mi'], ft: [1, '1 ft'], in: [1, '1 in'],
  kg: [42, '42 kg'], g: [1, '1 g'], mg: [1, '1 mg'], lb: [1, '1 lb'], oz: [1, '1 oz'],
  deg: [90, '90°'], rad: [1, '1rad'], grad: [1, '1grad'],
  'm/s': [1, '1 m/s'], 'km/h': [1, '1 km/h'], mph: [1, '1 mph'], knot: [1, '1 kn'],
} satisfies Record<UnitType, [number, string]>

describe('public unit contract', () => {
  it.each(Object.entries(examples))('formats %s with both APIs', (unit, [value, expected]) => {
    if (!isUnitType(unit)) throw new Error(`Missing unit: ${unit}`)
    expect(formatUnit(value, { unit })).toBe(expected)
    expect(createFormatter({ unit })(value)).toBe(expected)

    for (const decimals of [undefined, 0, 2]) {
      const options = { unit, decimals, signed: true, suffix: '!' }
      const format = createFormatter(options)
      for (const input of [-999999, -0.001, 0, 1.567, 59.999, 100, 999.999, 3600000]) {
        expect(format(input)).toBe(formatUnit(input, options))
      }
    }
  })
})
