import { expect, it } from 'vitest'
import { getDateRange, getNumberRange, normalizeText, selectedOptions, toMultiValue, valueFromString } from '../values'

it('normalizes missing inputs without dropping zero or false', () => {
  expect(normalizeText(null)).toBe('')
  expect(normalizeText(undefined)).toBe('')
  expect(normalizeText(0)).toBe('0')
  expect(normalizeText(false)).toBe('false')
  expect(toMultiValue(0)).toEqual([])
  expect(toMultiValue([0])).toEqual([0])
})

it.each([null, 'bad', 2, false, ['item']].map(value => ({ value })))('falls back to empty bounds for $value', ({ value }) => {
  expect(getDateRange(value)).toEqual({})
  expect(getNumberRange(value)).toEqual({})
})

it('recovers typed values and retains labels for unloaded selections', () => {
  const options = [{ value: false, label: 'No' }, { value: 0, label: 'Zero' }]
  expect(valueFromString('false', options)).toBe(false)
  expect(valueFromString('0', options)).toBe(0)
  expect(valueFromString('other', options)).toBe('other')
  expect(selectedOptions(options, [0, 3])).toEqual([options[1], { label: '3', value: 3 }])
  expect(selectedOptions(options, 'missing')).toEqual([{ label: 'missing', value: 'missing' }])
  expect(selectedOptions(options, { from: '2025-01-01' })).toEqual([])
})
