import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DatetimeSegmentInput } from '../DatetimeSegmentInput'

function changeSegment(start: Date, label: string, keys: string[]) {
  const onChange = vi.fn()
  render(<DatetimeSegmentInput value={start} onChange={onChange} />)
  const segment = screen.getByLabelText(label)
  for (const key of keys) fireEvent.keyDown(segment, { key })
  const result: Date = onChange.mock.lastCall![0]
  return [result.getFullYear(), result.getMonth() + 1, result.getDate()]
}

describe('DatetimeSegmentInput day clamping', () => {
  it('clamps to the end of February when stepping the month from Jan 31', () => {
    expect(changeSegment(new Date(2026, 0, 31, 10), 'MM', ['ArrowUp'])).toEqual([2026, 2, 28])
  })

  it('clamps to Feb 29 in a leap year', () => {
    expect(changeSegment(new Date(2028, 0, 31, 10), 'MM', ['ArrowUp'])).toEqual([2028, 2, 29])
  })

  it('clamps when typing a month with fewer days', () => {
    expect(changeSegment(new Date(2026, 2, 31, 10), 'MM', ['0', '4'])).toEqual([2026, 4, 30])
  })

  it('clamps Feb 29 when changing to a non-leap year', () => {
    expect(changeSegment(new Date(2028, 1, 29, 10), 'YYYY', ['ArrowUp'])).toEqual([2029, 2, 28])
  })

  it('does not roll into the next month when typing a day past the month end', () => {
    expect(changeSegment(new Date(2026, 1, 10, 10), 'DD', ['3', '1'])).toEqual([2026, 2, 28])
  })
})

it.each([
  ['date', 3], ['hour', 4], ['minute', 5], ['second', 6],
] as const)('exposes the right set of segments at %s precision', (precision, count) => {
  render(<DatetimeSegmentInput value={new Date(2026, 0, 1)} precision={precision} onChange={vi.fn()} />)
  const labels = ['YYYY', 'MM', 'DD', 'HH', 'mm', 'ss']
  expect(labels.filter(label => screen.queryByLabelText(label))).toEqual(labels.slice(0, count))
})

it.each([['HH', 23], ['mm', 59], ['ss', 59]] as const)('clamps %s without changing the calendar day', (label, max) => {
  const onChange = vi.fn()
  render(<DatetimeSegmentInput value={new Date(2024, 11, 31, 23, 59, 59)} precision="second" onChange={onChange} />)
  const input = screen.getByLabelText(label)
  const read = (date: Date) => label === 'HH' ? date.getHours() : label === 'mm' ? date.getMinutes() : date.getSeconds()
  fireEvent.keyDown(input, { key: 'ArrowUp' })
  const changed = onChange.mock.calls[0][0]
  expect(changed.getDate()).toBe(31)
  expect(read(changed)).toBe(max)
})
