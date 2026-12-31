import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { useCronInput, type CronValue } from '../index'

const daily = (hour: number): CronValue => ({ type: 'daily', hour, minute: 30 })

it('preserves edits across renders and restores the latest committed schedule on cancel', () => {
  const onChange = vi.fn()
  const { result, rerender } = renderHook((hour: number) => useCronInput({ value: daily(hour), onChange }), {
    initialProps: 8,
  })
  act(() => result.current.setIsOpen(true))
  act(() => result.current.setDraft(daily(11)))
  rerender(9)
  expect(result.current.draft).toEqual(daily(11))
  act(() => result.current.onCancel())
  expect(result.current).toMatchObject({ draft: daily(9), isOpen: false })
  expect(onChange).not.toHaveBeenCalled()
  rerender(10)
  act(() => result.current.setIsOpen(true))
  expect(result.current.draft).toEqual(daily(10))
  act(() => result.current.setDraft(daily(12)))
  act(() => result.current.onApply())
  expect(onChange).toHaveBeenCalledExactlyOnceWith(daily(12))
  expect(result.current.isOpen).toBe(false)
})
