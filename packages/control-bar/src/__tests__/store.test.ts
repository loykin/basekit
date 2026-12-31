import { act, renderHook } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ControlBarProvider, getTabType, registerTabType, useControlBar } from '../index'
import { createControlBarStore } from '../controlBarStore'

it('opens, activates and closes tabs without losing the remaining selection', () => {
  const store = createControlBarStore('selection')
  const actions = store.getState()
  const tab = (id: string) => ({ id, label: id, type: 'logs', data: null })
  for (const id of ['a', 'b', 'c']) actions._open(tab(id))
  actions._activate('a')
  actions._close('b')
  expect(store.getState().activeTabId).toBe('a')
  actions._close('a')
  expect(store.getState().activeTabId).toBe('c')
  actions._collapse()
  actions._open(tab('c'))
  expect(store.getState()).toMatchObject({ tabs: [tab('c')], isCollapsed: false })
  actions._close('c')
  expect(store.getState()).toMatchObject({ tabs: [], activeTabId: null })
})

it('restores one layout independently and leaves fullscreen behind', () => {
  const store = createControlBarStore('restore-test')
  const tab = { id: 'a', type: 'logs', label: 'Logs', data: { index: 3 } }
  store.getState()._open(tab)
  store.getState()._setHeight(510)
  store.getState()._fullscreen()
  expect(createControlBarStore('restore-test').getState()).toMatchObject({
    tabs: [tab], activeTabId: 'a', height: 510, isFullscreen: false,
  })
  store.getState()._collapse()
  expect(createControlBarStore('restore-test').getState().isCollapsed).toBe(true)
  expect(createControlBarStore('another-layout').getState().tabs).toEqual([])
})

it('resolves registered labels and keeps collapsed and fullscreen mutually exclusive', () => {
  const def = { label: 'Logs', render: (data: string) => data }
  registerTabType('test-log', def)
  expect(getTabType('test-log')).toBe(def)
  const { result } = renderHook(useControlBar, { wrapper: ControlBarProvider })
  act(() => {
    result.current.open({ type: 'test-log', data: 'a' })
    result.current.open({ type: 'test-log', data: 'b', label: 'Override' })
  })
  expect(result.current.tabs.map(tab => tab.label)).toEqual(['Logs', 'Override'])
  const id = result.current.tabs[0].id
  act(() => result.current.collapse())
  act(() => result.current.activate(id))
  expect(result.current).toMatchObject({ activeTabId: id, isCollapsed: false })
  act(() => result.current.fullscreen())
  expect(result.current).toMatchObject({ isCollapsed: false, isFullscreen: true })
  act(() => result.current.collapse())
  expect(result.current).toMatchObject({ isCollapsed: true, isFullscreen: false })
  act(() => result.current.expand())
  expect(result.current.isCollapsed).toBe(false)
  act(() => result.current.fullscreen())
  act(() => result.current.exitFullscreen())
  expect(result.current.isFullscreen).toBe(false)
})
