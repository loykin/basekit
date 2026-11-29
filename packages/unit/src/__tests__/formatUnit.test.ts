import { describe, expect, it } from 'vitest'
import { createFormatter, formatUnit } from '../index'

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
