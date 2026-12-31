import { fireEvent, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ControlBar, ControlBarBody, ControlBarProvider, registerTabType, useControlBar } from '../index'

afterEach(() => { vi.unstubAllGlobals() })

function Toggle() {
  const { tabs, open, close } = useControlBar()
  return <button onClick={() => tabs.length ? close(tabs[0].id) : open({ type: 'audit', data: null })}>toggle</button>
}

it('observes a late-mounted bar and clears the body reservation after removal', () => {
  const observers = new Map<Element, () => void>()
  vi.stubGlobal('ResizeObserver', class {
    constructor(private callback: () => void) {}
    observe(element: Element) { observers.set(element, this.callback) }
    disconnect() {
      for (const [el, callback] of observers) if (callback === this.callback) observers.delete(el)
    }
  })
  const { container, getByText } = render(
    <ControlBarProvider persistKey="late-mount">
      <ControlBarBody><Toggle /></ControlBarBody>
      <ControlBar />
    </ControlBarProvider>,
  )
  const height = () => document.documentElement.style.getPropertyValue('--control-bar-height')
  for (const size of [320, 500]) {
    fireEvent.click(getByText('toggle'))
    const root = container.querySelector('.control-bar-root')!
    expect(observers.has(root)).toBe(true)
    Object.defineProperty(root, 'offsetHeight', { value: size })
    observers.get(root)!()
    expect(height()).toBe(size + 'px')
    fireEvent.click(getByText('toggle'))
    expect(observers.has(root)).toBe(false)
    expect(height()).toBe('')
  }
})

it('collapses, restores, scrolls and closes a registered tab through the header', () => {
  registerTabType('logs', { label: 'Logs', icon: 'L', render: (value: string) => value })
  function Launcher() {
    const { open } = useControlBar()
    return <button onClick={() => open({ type: 'logs', data: 'log entry' })}>launch</button>
  }
  const view = render(
    <ControlBarProvider persistKey="header">
      <Launcher /><ControlBar />
    </ControlBarProvider>,
  )
  fireEvent.click(view.getByText('launch'))
  const tabs = view.container.querySelector('.control-bar-tabs')!
  const scrollBy = vi.fn()
  Object.defineProperties(tabs, {
    scrollWidth: { value: 600 }, clientWidth: { value: 300 }, scrollBy: { value: scrollBy },
  })
  fireEvent.scroll(tabs, { target: { scrollLeft: 40 } })
  fireEvent.click(view.getByLabelText('Scroll tabs right'))
  fireEvent.click(view.getByLabelText('Scroll tabs left'))
  expect(scrollBy.mock.calls.map(([opts]) => opts.left)).toEqual([120, -120])
  fireEvent.click(view.getByTitle('Logs'))
  expect(view.queryByText('log entry')).toBeNull()
  fireEvent.click(view.getByTitle('Logs'))
  expect(view.getByText('log entry')).toBeTruthy()
  fireEvent.click(view.getByLabelText('Close Logs'))
  expect(view.queryByTitle('Logs')).toBeNull()
})
