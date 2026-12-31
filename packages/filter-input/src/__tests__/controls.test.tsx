import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { FilterInput, FilterVariable, type FilterInputConfig, type FilterValue } from '../index'

function field(config: Omit<FilterInputConfig, 'key'>, value: FilterValue = null) {
  const onChange = vi.fn()
  const { container } = render(<FilterInput config={{ key: 'field', ...config }} value={value} onChange={onChange} />)
  return { onChange, inputs: container.querySelectorAll('input') }
}

it('converts numbers, rejects exponent keys and clears to null', () => {
  const { inputs: [input], onChange } = field({ type: 'number', validation: { min: 0 } }, 7)
  for (const key of ['e', 'E', '+', '-']) expect(fireEvent.keyDown(input, { key })).toBe(false)
  fireEvent.change(input, { target: { value: '10.25' } })
  expect(onChange).toHaveBeenCalledWith(10.25, expect.objectContaining({ key: 'field' }))
  fireEvent.change(input, { target: { value: '' } })
  expect(onChange).toHaveBeenLastCalledWith(null, expect.anything())
})

it('preserves zero and the other bound when editing a numeric range', () => {
  const { inputs, onChange } = field({ type: 'range' }, { min: 1, max: 9 })
  fireEvent.change(inputs[0], { target: { value: '0' } })
  expect(onChange).toHaveBeenCalledWith({ min: 0, max: 9 }, expect.anything())
  fireEvent.change(inputs[1], { target: { value: '' } })
  expect(onChange).toHaveBeenLastCalledWith({ min: 1, max: undefined }, expect.anything())
})

it.each([['date', '2024-02-29'], ['datetime', '2024-02-29T12:30']] as const)(
  'returns local strings for %s', (type, value) => {
    const { inputs, onChange } = field({ type })
    fireEvent.change(inputs[0], { target: { value } })
    expect(onChange).toHaveBeenCalledWith(value, expect.anything())
  },
)

it.each([['date-range', '2024-02-29'], ['datetime-range', '2024-02-29T12:30']] as const)(
  'edits each endpoint independently for %s', (type, value) => {
    const { inputs, onChange } = field({ type }, { to: value })
    fireEvent.change(inputs[0], { target: { value } })
    expect(onChange).toHaveBeenCalledWith({ from: value, to: value }, expect.anything())
    fireEvent.change(inputs[1], { target: { value: '' } })
    expect(onChange).toHaveBeenLastCalledWith({ to: undefined }, expect.anything())
  },
)

it('preserves line breaks in a textarea', () => {
  const { onChange } = field({ type: 'textarea' })
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'a\nb' } })
  expect(onChange).toHaveBeenCalledWith('a\nb', expect.anything())
})

it('trims tags, ignores duplicates and supports keyboard and button removal', () => {
  const { inputs: [input], onChange } = field({ type: 'tag' }, ['a', 'b'])
  fireEvent.change(input, { target: { value: ' a ' } })
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(onChange).not.toHaveBeenCalled()
  fireEvent.change(input, { target: { value: ' c ' } })
  fireEvent.blur(input)
  expect(onChange).toHaveBeenCalledWith(['a', 'b', 'c'], expect.anything())
  fireEvent.keyDown(input, { key: 'Backspace' })
  expect(onChange).toHaveBeenLastCalledWith(['a'], expect.anything())
  fireEvent.click(screen.getByRole('button', { name: 'Remove a' }))
  expect(onChange).toHaveBeenLastCalledWith(['b'], expect.anything())
})

it.each([['boolean', 'False', false], ['select', 'Zero', 0]] as const)(
  'preserves typed %s selections', async (type, label, expected) => {
    const { onChange } = field({ type, options: [{ label: 'Zero', value: 0 }] })
    fireEvent.click(screen.getByRole('combobox'))
    const option = await screen.findByRole('option', { name: label })
    fireEvent.pointerDown(option, { pointerType: 'mouse' })
    fireEvent.pointerUp(option, { pointerType: 'mouse' })
    fireEvent.click(option)
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(expected, expect.objectContaining({ key: 'field' })))
  },
)

it('exposes a custom combobox value on blur', () => {
  const { inputs, onChange } = field({ type: 'combobox', behavior: { selectOnBlur: true } })
  fireEvent.change(inputs[0], { target: { value: 'free' } })
  expect(onChange).not.toHaveBeenCalled()
  fireEvent.blur(inputs[0])
  expect(onChange).toHaveBeenCalledWith('free', expect.anything())
})

it('renders a single variable label and forwards sibling filters to the fetcher', async () => {
  const fetch = vi.fn().mockResolvedValue([])
  render(<FilterVariable config={{
    key: 'city', label: 'City', type: 'autocomplete', behavior: { debounceMs: 0 },
    dataSource: { type: 'remote', fetch },
  }} value={null} values={{ country: 'KR' }} onChange={vi.fn()} />)
  expect(screen.getAllByText('City')).toHaveLength(1)
  await waitFor(() => expect(fetch).toHaveBeenCalledWith(expect.objectContaining({ filters: { country: 'KR' } })))
})

it('disables tag input and removal together', () => {
  const { inputs, onChange } = field({ type: 'tag', behavior: { disabled: true } }, ['a'])
  expect(inputs[0].disabled).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: 'Remove a' }))
  expect(onChange).not.toHaveBeenCalled()
})

it('displays hidden selections and clears an array to an empty array', () => {
  const { onChange } = field({
    type: 'multi-select', behavior: { clearable: true }, display: { maxVisible: 1, overflow: 'tooltip' },
  }, ['a', 'b', 'c'])
  expect(screen.getByTitle('b, c').textContent).toBe('+2')
  fireEvent.click(screen.getByText('Clear'))
  expect(onChange).toHaveBeenCalledWith([], expect.anything())
})

it('searches a multi-select by value and deselects without changing stored value types', async () => {
  const { onChange } = field({
    type: 'multi-select', placeholder: 'Search', behavior: { searchable: true },
    options: [{ label: 'Alpha', value: 12 }, { label: 'Beta', value: 34 }],
  }, [12, 34])
  fireEvent.click(screen.getByRole('button'))
  fireEvent.change(await screen.findByPlaceholderText('Search'), { target: { value: '12' } })
  expect(screen.queryByRole('button', { name: 'Beta' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Alpha' }))
  expect(onChange).toHaveBeenCalledWith([34], expect.objectContaining({ option: { label: 'Alpha', value: 12 } }))
})

it('retries the active remote query from a failed select', async () => {
  const fetch = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue([{ value: 1, label: 'Seoul' }])
  field({
    type: 'select', behavior: { debounceMs: 0, searchable: true, minSearchLength: 2 },
    dataSource: { type: 'remote', trigger: 'open', fetch },
  })
  fireEvent.click(screen.getByRole('combobox'))
  fireEvent.change(await screen.findByPlaceholderText('Search...'), { target: { value: 'se' } })
  fireEvent.click(await screen.findByRole('button', { name: 'Retry' }))
  expect(await screen.findByRole('option', { name: 'Seoul' })).toBeTruthy()
  expect(fetch.mock.calls.map(([context]) => context.query)).toEqual(['se', 'se'])
})

it.each([
  ['count', '2 selected'], ['summary', '2 cities'], ['text', 'SEOUL, BUSAN'],
] as const)('displays the %s representation', (variant, label) => {
  field({
    type: 'multi-select',
    display: { variant, summaryLabel: 'cities', formatLabel: option => option.label.toUpperCase() },
  }, ['Seoul', 'Busan'])
  expect(screen.getByText(label)).toBeTruthy()
})

it('shows a disabled variable with its key as the default label', () => {
  const view = render(<FilterVariable config={{ key: 'country', type: 'text', behavior: { disabled: true } }}
    value="KR" onChange={vi.fn()} />)
  expect(screen.getByText('country')).toBeTruthy()
  expect(view.container.querySelector('[data-disabled="true"]')).toBeTruthy()
  expect(screen.getByRole('textbox').hasAttribute('disabled')).toBe(true)
})

it('forwards searches and custom values while filtering local options', () => {
  const onSearch = vi.fn()
  const onChange = vi.fn()
  render(<FilterInput config={{
    key: 'region', label: 'Region', type: 'combobox', behavior: { allowCustomValue: true, required: true },
    options: [{ label: 'Seoul', value: 'KR' }, { label: 'Paris', value: 'FR' }],
  }} value={null} onSearch={onSearch} onChange={onChange} renderOption={option => 'City ' + option.label} />)
  expect(screen.getByText('*')).toBeTruthy()
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'kr' } })
  expect(onSearch).toHaveBeenCalledWith('kr', { key: 'region' })
  expect(onChange).toHaveBeenCalledWith('kr', expect.anything())
  expect(screen.getByText('City Seoul')).toBeTruthy()
  expect(screen.queryByText('City Paris')).toBeNull()
})

it('reloads remote multi-select options and preserves the selection', async () => {
  const fetch = vi.fn().mockResolvedValueOnce([{ label: 'Old', value: 1 }])
    .mockResolvedValueOnce([{ label: 'New', value: 1 }])
  const { onChange } = field({
    type: 'multi-select', behavior: { debounceMs: 0 },
    dataSource: { type: 'remote', trigger: 'open', fetch },
  }, [1])
  fireEvent.click(screen.getByRole('button'))
  await screen.findByTitle('Old')
  fireEvent.click(screen.getByRole('button', { name: 'Reload' }))
  expect(await screen.findByTitle('New')).toBeTruthy()
  expect(fetch).toHaveBeenCalledTimes(2)
  expect(onChange).not.toHaveBeenCalled()
})
