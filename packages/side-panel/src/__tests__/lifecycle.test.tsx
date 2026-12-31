import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { PanelGuard, SidePanelProvider, usePanelClose, useSidePanel } from '../index'

it('binds async approval to one opening even when the caller reuses options', async () => {
  const { result } = renderHook(useSidePanel, { wrapper: SidePanelProvider })
  let approve!: (value: boolean) => void
  const options = { onBeforeClose: () => new Promise<boolean>(resolve => { approve = resolve }) }
  act(() => result.current.open('A', options))
  const pending = result.current.close()
  act(() => result.current.open('B', options))
  await act(async () => { approve(true); await pending })
  expect(result.current.isOpen).toBe(true)
})

it.each([true, false])('respects close permission %s from panel content', async allowed => {
  const { result } = renderHook(() => ({ ...useSidePanel(), closePanel: usePanelClose() }), {
    wrapper: SidePanelProvider,
  })
  const before = vi.fn(() => allowed)
  act(() => result.current.open('panel', { onBeforeClose: before }))
  await act(async () => result.current.closePanel())
  expect(result.current.isOpen).toBe(!allowed)
  expect(before).toHaveBeenCalledOnce()
})

it('keeps a rejected close open and allows retry', async () => {
  const { result } = renderHook(useSidePanel, { wrapper: SidePanelProvider })
  const before = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(true)
  act(() => result.current.open('panel', { onBeforeClose: before }))
  await expect(result.current.close()).rejects.toThrow('offline')
  expect(result.current.isOpen).toBe(true)
  await act(async () => result.current.close())
  expect(result.current.isOpen).toBe(false)
  await result.current.close()
  expect(before).toHaveBeenCalledTimes(2)
})

it('distinguishes a guarded click from an outside click', () => {
  function Harness() {
    const { open, isOpen } = useSidePanel()
    return <>
      <button onClick={() => open('content')}>{isOpen ? 'open' : 'closed'}</button>
      <PanelGuard><button>guarded</button></PanelGuard>
      <button>outside</button>
    </>
  }
  const view = render(<SidePanelProvider><Harness /></SidePanelProvider>)
  fireEvent.click(screen.getByText('closed'))
  fireEvent.click(screen.getByText('guarded'))
  expect(screen.getByText('open')).toBeTruthy()
  fireEvent.click(screen.getByText('outside'))
  expect(screen.getByText('closed')).toBeTruthy()
  view.unmount()
})

it('honors disabled outside and escape dismissal', () => {
  const { result } = renderHook(useSidePanel, { wrapper: SidePanelProvider })
  act(() => result.current.open('top', { side: 'top', closeOnEsc: false, closeOnOutsideClick: false }))
  fireEvent.click(document.body)
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(result.current.isOpen).toBe(true)
})
