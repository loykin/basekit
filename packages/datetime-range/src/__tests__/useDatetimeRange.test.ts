import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { absoluteDate, relativeAgo, relativeNow, useDatetimeRange } from '../index'

const at = (ms: number) => absoluteDate(new Date(ms))

function editor() {
  const onChange = vi.fn()
  const hook = renderHook((end: number) => useDatetimeRange({
    startTime: at(0), endTime: at(end), onChange,
  }), { initialProps: 100 })
  act(() => hook.result.current.setIsOpen(true))
  return { ...hook, onChange }
}

it('keeps invalid drafts open and commits a corrected range exactly once', () => {
  const { result, onChange } = editor()
  act(() => result.current.setDraftStart(at(NaN)))
  act(() => result.current.onApply())
  expect(onChange).not.toHaveBeenCalled()
  expect(result.current).toMatchObject({ isOpen: true, error: 'validation' })
  act(() => result.current.clearError())
  expect(result.current.error).toBeNull()
  act(() => result.current.setDraftStart(at(50)))
  act(() => result.current.onApply())
  expect(onChange).toHaveBeenCalledExactlyOnceWith(at(50), at(100))
  expect(result.current.isOpen).toBe(false)
})

it('protects edits across renders, restores latest props on cancel and resyncs on reopen', () => {
  const { result, onChange, rerender } = editor()
  act(() => result.current.setDraftEnd(at(-1)))
  rerender(200)
  expect(result.current.draftEnd).toEqual(at(-1))
  act(() => result.current.onApply())
  act(() => result.current.onCancel())
  expect(result.current).toMatchObject({ isOpen: false, error: null, draftEnd: at(200) })
  rerender(300)
  act(() => result.current.setIsOpen(true))
  expect(result.current.draftEnd).toEqual(at(300))
  expect(onChange).not.toHaveBeenCalled()
})

it('commits the preset independently of an unfinished draft', () => {
  const { result, onChange } = editor()
  const preset = { label: 'Hour', start: relativeAgo(1, 'Hours ago'), end: relativeNow() }
  act(() => result.current.setDraftEnd(at(-1)))
  act(() => result.current.onPreset(preset))
  expect(onChange).toHaveBeenCalledExactlyOnceWith(preset.start, preset.end)
  expect(result.current.isOpen).toBe(false)
})
