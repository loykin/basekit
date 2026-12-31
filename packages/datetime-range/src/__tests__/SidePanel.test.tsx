import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MonthYearPicker } from '../DatetimeUtil'
import { SidePanel } from '../DatetimeRangeSidePanel'
import { absoluteDate } from '../datetime-utils'

describe('SidePanel calendarMode', () => {
  const value = absoluteDate(new Date('2026-01-15T00:00:00.000Z'))

  it('renders the calendar inside a popover by default (collapsed until opened)', () => {
    render(
      <SidePanel title="Start" value={value} onChange={vi.fn()} showRelative={false} />,
    )

    expect(screen.getByTitle('Pick from calendar')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next month' })).not.toBeInTheDocument()
  })

  it('renders the calendar inline and always visible when calendarMode is "inline"', async () => {
    render(
      <SidePanel
        title="Start"
        value={value}
        onChange={vi.fn()}
        showRelative={false}
        calendarMode="inline"
      />,
    )

    expect(screen.queryByTitle('Pick from calendar')).not.toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Next month' })).toBeInTheDocument()
  })
})

it('limits selectable months to months overlapping the permitted interval', async () => {
  const onChange = vi.fn()
  render(<MonthYearPicker mode="month" value={new Date(2024, 2, 15)}
    minDate={new Date(2024, 1, 12)} maxDate={new Date(2024, 3, 10)} onChange={onChange} />)
  expect(await screen.findByText('Jan')).toBeDisabled()
  expect(screen.getByText('May')).toBeDisabled()
  expect(screen.getByText('Apr')).toBeEnabled()
  fireEvent.click(screen.getByText('Feb'))
  expect(onChange).toHaveBeenCalledWith(new Date(2024, 1, 15), 'month')
})
