import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CronInput } from '../CronInput'

function openPopup(triggerName: string | RegExp) {
  fireEvent.click(screen.getByRole('button', { name: triggerName }))
}

describe('CronInput — Apply button disabled state', () => {
  it('Apply is enabled when custom expression is valid', () => {
    render(
      <CronInput
        value={{ type: 'custom', expression: '0 9 * * *' }}
        onChange={() => undefined}
      />,
    )
    openPopup('0 9 * * *')
    expect(screen.getByRole('button', { name: /apply/i })).not.toBeDisabled()
  })

  it('Apply is disabled when custom expression has invalid characters', () => {
    render(
      <CronInput
        value={{ type: 'custom', expression: 'abc * * * *' }}
        onChange={() => undefined}
      />,
    )
    openPopup('abc * * * *')
    expect(screen.getByRole('button', { name: /apply/i })).toBeDisabled()
  })

  it('Apply is disabled when custom expression has out-of-range values', () => {
    render(
      <CronInput
        value={{ type: 'custom', expression: '99 99 * * *' }}
        onChange={() => undefined}
      />,
    )
    openPopup('99 99 * * *')
    expect(screen.getByRole('button', { name: /apply/i })).toBeDisabled()
  })

  it('clicking a disabled Apply does not call onChange', () => {
    const onChange = vi.fn()
    render(
      <CronInput
        value={{ type: 'custom', expression: '99 99 * * *' }}
        onChange={onChange}
      />,
    )
    openPopup('99 99 * * *')
    fireEvent.click(screen.getByRole('button', { name: /apply/i }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('Apply is enabled for non-custom modes', () => {
    render(
      <CronInput
        value={{ type: 'daily', hour: 9, minute: 0 }}
        onChange={() => undefined}
      />,
    )
    openPopup(/daily at 09:00/i)
    expect(screen.getByRole('button', { name: /apply/i })).not.toBeDisabled()
  })

  it('calls onChange with the current draft on Apply', () => {
    const onChange = vi.fn()
    render(
      <CronInput
        value={{ type: 'custom', expression: '0 9 * * *' }}
        onChange={onChange}
      />,
    )
    openPopup('0 9 * * *')
    fireEvent.click(screen.getByRole('button', { name: /apply/i }))
    expect(onChange).toHaveBeenCalledOnce()
  })
})

describe('CronInput — weekly day chips', () => {
  it('keeps the last selected day so a weekly schedule never becomes every day', () => {
    const onChange = vi.fn()
    render(
      <CronInput
        value={{ type: 'weekly', days: [1], hour: 9, minute: 0 }}
        onChange={onChange}
      />,
    )
    openPopup(/mon at 09:00/i)
    fireEvent.click(screen.getByRole('button', { name: 'Mo' }))
    fireEvent.click(screen.getByRole('button', { name: /apply/i }))
    expect(onChange.mock.calls[0][0]).toEqual({ type: 'weekly', days: [1], hour: 9, minute: 0 })
  })

  it('still allows deselecting a day while others remain', () => {
    const onChange = vi.fn()
    render(
      <CronInput
        value={{ type: 'weekly', days: [1, 3], hour: 9, minute: 0 }}
        onChange={onChange}
      />,
    )
    openPopup(/mon, wed at 09:00/i)
    fireEvent.click(screen.getByRole('button', { name: 'Mo' }))
    fireEvent.click(screen.getByRole('button', { name: /apply/i }))
    expect(onChange.mock.calls[0][0]).toEqual({ type: 'weekly', days: [3], hour: 9, minute: 0 })
  })
})

it('clamps typed time and arrow edits before applying a daily schedule', () => {
  const onChange = vi.fn()
  render(<CronInput value={{ type: 'daily', hour: 9, minute: 0 }} onChange={onChange} />)
  openPopup(/daily at 09:00/i)
  const [hour, minute] = screen.getAllByRole('textbox')
  fireEvent.focus(hour)
  fireEvent.change(hour, { target: { value: '99' } })
  fireEvent.keyDown(hour, { key: 'ArrowUp' })
  fireEvent.keyDown(minute, { key: 'ArrowDown' })
  fireEvent.click(screen.getAllByLabelText('Increase')[1])
  fireEvent.click(screen.getAllByLabelText('Decrease')[0])
  expect(onChange).not.toHaveBeenCalled()
  fireEvent.click(screen.getByText('Apply'))
  expect(onChange).toHaveBeenCalledExactlyOnceWith({ type: 'daily', hour: 22, minute: 1 })
})

it('clamps a minute interval when switching to hours', () => {
  const onChange = vi.fn()
  render(<CronInput value={{ type: 'interval', every: 40, unit: 'minute' }} onChange={onChange} />)
  openPopup(/every 40 minutes/i)
  fireEvent.click(screen.getByText('hr'))
  fireEvent.click(screen.getByLabelText('Decrease'))
  fireEvent.click(screen.getByText('Apply'))
  expect(onChange).toHaveBeenCalledExactlyOnceWith({ type: 'interval', every: 22, unit: 'hour' })
})

it('blocks malformed step text until the user corrects it', () => {
  const onChange = vi.fn()
  render(<CronInput value={{ type: 'custom', expression: '*/5abc * * * *' }} onChange={onChange} />)
  openPopup('*/5abc * * * *')
  expect(screen.getByText('Apply')).toBeDisabled()
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '*/5 * * * *' } })
  fireEvent.click(screen.getByText('Apply'))
  expect(onChange).toHaveBeenCalledExactlyOnceWith({ type: 'custom', expression: '*/5 * * * *' })
})
