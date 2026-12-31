import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { DateTimePanel, relativeAgo, SidePanel } from '../index'

const date = new Date(2026, 0, 15, 12)

it.each(['Start Date', 'End Date'])('rejects equal bounds for %s and resets on cancel', async title => {
  const change = vi.fn()
  render(<DateTimePanel precision="date" title={title} value={date} compareValue={date} onChangeAction={change} />)
  fireEvent.click(await screen.findByText('Done'))
  expect(screen.getByText('Invalid date range.')).toBeInTheDocument()
  expect(change).not.toHaveBeenCalled()
  fireEvent.click(screen.getByText('Cancel'))
  expect(change).toHaveBeenCalledExactlyOnceWith(undefined, false)
  expect(screen.queryByText('Invalid date range.')).toBeNull()
})

it('navigates months and applies a selected day with the original time', async () => {
  const change = vi.fn()
  render(<DateTimePanel precision="date" value={date} onChangeAction={change}
    min={new Date(2026, 0, 12)} max={new Date(2026, 1, 20)} />)
  fireEvent.click(await screen.findByLabelText('Next month'))
  fireEvent.click(screen.getByLabelText('Previous month'))
  fireEvent.click(screen.getByText('19'))
  expect(change).not.toHaveBeenCalled()
  fireEvent.click(screen.getByText('Done'))
  expect(change).toHaveBeenCalledExactlyOnceWith(new Date(2026, 0, 19, 12), true)
})

it('allows a custom validation message and blocks the commit', async () => {
  const change = vi.fn()
  render(<DateTimePanel value={date} onChangeAction={change} precision="date"
    validateDateRange={() => ({ isValid: false, errorType: 'range' })}
    getRangeErrorMessage={error => 'blocked ' + error} />)
  fireEvent.click(await screen.findByText('Done'))
  expect(screen.getByText('blocked range')).toBeInTheDocument()
  expect(change).not.toHaveBeenCalled()
})

it('selects immediately without a confirmation step', async () => {
  const change = vi.fn()
  render(<DateTimePanel value={date} onChangeAction={change} precision="date" immediate />)
  fireEvent.click(await screen.findByText('20'))
  expect(change).toHaveBeenCalledExactlyOnceWith(new Date(2026, 0, 20, 12), true)
  expect(screen.queryByText('Done')).toBeNull()
})

it('keeps whole relative amounts and toggles between now and the chosen offset', ({ onTestFinished }) => {
  // Base UI forwards switch clicks to a native input via PointerEvent, absent in jsdom.
  if (!window.PointerEvent) {
    vi.stubGlobal('PointerEvent', MouseEvent)
    onTestFinished(() => { vi.unstubAllGlobals() })
  }
  const change = vi.fn()
  render(<SidePanel title="Start" value={relativeAgo(5, 'Hours ago')} onChange={change} showAbsolute={false} showNow />)
  const input = screen.getByDisplayValue('5')
  fireEvent.change(input, { target: { value: '2.5' } })
  expect(change).not.toHaveBeenCalled()
  expect(fireEvent.keyDown(input, { key: '-' })).toBe(false)
  fireEvent.change(input, { target: { value: '12' } })
  expect(change).toHaveBeenLastCalledWith(expect.objectContaining(relativeAgo(12, 'Hours ago')))
  fireEvent.click(screen.getByRole('switch'))
  expect(change).toHaveBeenLastCalledWith({ type: 'relative', relativeNow: true })
  expect(input).toBeDisabled()
  fireEvent.click(screen.getByRole('switch'))
  expect(change).toHaveBeenLastCalledWith(expect.objectContaining(relativeAgo(12, 'Hours ago')))
})
