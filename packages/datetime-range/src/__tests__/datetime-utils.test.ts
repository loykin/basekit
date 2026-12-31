import { describe, expect, it, vi } from 'vitest'
import {
  absoluteDate,
  fromUrlString,
  relativeAgo,
  relativeNow,
  toUrlString,
  toTimestamp, toTimestampMs, toDisplayString,
  validateRange,
} from '../datetime-utils'

describe('datetime URL serialization', () => {
  it('round-trips relative ranges', () => {
    const value = relativeAgo(5, 'Minutes ago')
    expect(toUrlString(value)).toBe('now-5m')
    expect(fromUrlString('now-5m')).toEqual({
      type: 'relative',
      relativeValue: '5',
      relativeFormat: 'Minutes ago',
      relativeNow: false,
    })
  })

  it('serializes now and absolute dates', () => {
    expect(toUrlString(relativeNow())).toBe('now')
    expect(toUrlString(absoluteDate(new Date('2026-01-02T03:04:05.000Z')))).toBe('1767323045000')
  })

  it('does not freeze the current time for an absolute value without a date', () => {
    expect(toUrlString({ type: 'absolute' })).toBe('now')
    expect(toUrlString(absoluteDate(new Date('invalid')))).toBe('now')
  })

  it('parses only fully numeric strings as timestamps', () => {
    expect(fromUrlString('1767323045000')).toEqual(absoluteDate(new Date(1767323045000)))
    expect(fromUrlString('123oops')).toEqual(relativeNow())
    expect(fromUrlString('12.5')).toEqual(relativeNow())
  })
})

describe('validateRange', () => {
  it('accepts ascending absolute ranges', () => {
    expect(validateRange(
      absoluteDate(new Date('2026-01-01T00:00:00.000Z')),
      absoluteDate(new Date('2026-01-02T00:00:00.000Z')),
    )).toBeNull()
  })

  it('rejects descending absolute ranges', () => {
    expect(validateRange(
      absoluteDate(new Date('2026-01-02T00:00:00.000Z')),
      absoluteDate(new Date('2026-01-01T00:00:00.000Z')),
    )).toBe('validation')
  })
})

it.each([[NaN, 0], [0, NaN], [NaN, NaN], [0, 0]])('rejects invalid or equal bounds %s and %s', (a, b) => {
  expect(validateRange(absoluteDate(new Date(a)), absoluteDate(new Date(b)))).toBe('validation')
})

it.each([
  ['Seconds ago', 's'], ['Minutes ago', 'm'], ['Hours ago', 'h'],
  ['Days ago', 'd'], ['Weeks ago', 'w'], ['Months ago', 'M'], ['Years ago', 'y'],
] as const)('round-trips %s as a URL offset', (unit, suffix) => {
  const value = relativeAgo(2, unit)
  const url = 'now-2' + suffix
  expect(toUrlString(value)).toBe(url)
  expect(fromUrlString(url)).toMatchObject(value)
})

it('resolves relative values against the clock and keeps epoch units separate', () => {
  vi.useFakeTimers()
  try {
    const now = Date.UTC(2024, 1, 29, 12, 0, 0)
    vi.setSystemTime(now)
    expect(toTimestampMs(relativeNow())).toBe(now)
    expect(toTimestampMs(relativeAgo(5, 'Minutes ago'))).toBe(now - 300000)
    expect(toTimestamp(absoluteDate(new Date(1999)))).toBe(1)
    expect(toTimestampMs(fromUrlString('-1'))).toBe(-1)
    expect(toTimestamp(fromUrlString('-1'))).toBe(-1)
  } finally {
    vi.useRealTimers()
  }
})

it('preserves explicit future offsets and falls back on malformed URLs', () => {
  expect(toUrlString(fromUrlString('now+2h'))).toBe('now+2h')
  for (const url of ['now!', 'now-3q', '99999999999999999999', 'now']) {
    expect(fromUrlString(url)).toEqual(relativeNow())
  }
  expect(toDisplayString(relativeNow())).toBe('now')
  expect(toDisplayString(relativeAgo(2, 'Days ago'))).toBe('2 Days ago')
  expect(toDisplayString({ type: 'absolute' })).toBe('None')
})
