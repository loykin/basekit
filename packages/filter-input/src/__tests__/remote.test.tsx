import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { FilterInput, type FilterDataSourceContext, type FilterOption } from '../index'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

function remoteSearch() {
  const pending: {
    signal?: AbortSignal
    resolve: (items: FilterOption[]) => void
    reject: (error: Error) => void
  }[] = []
  const fetch = vi.fn(({ signal }: FilterDataSourceContext) =>
    new Promise<FilterOption[]>((resolve, reject) => pending.push({ signal, resolve, reject })))
  const view = render(<FilterInput config={{
    key: 'q', type: 'autocomplete', dataSource: { type: 'remote', fetch },
    behavior: { minSearchLength: 2, debounceMs: 100 },
  }} value={null} onChange={vi.fn()} />)
  const change = (value: string) => fireEvent.change(screen.getByRole('textbox'), { target: { value } })
  return { pending, fetch, change, unmount: view.unmount }
}

const tick = () => act(async () => { await vi.advanceTimersByTimeAsync(100) })

it('discards a late response after dropping below the search minimum', async () => {
  const { change, pending } = remoteSearch()
  change('ab')
  await tick()
  change('a')
  expect(pending[0].signal?.aborted).toBe(true)
  await act(async () => pending[0].resolve([{ label: 'obsolete', value: 1 }]))
  expect(screen.queryByText('obsolete')).toBeNull()
  expect(screen.queryByText('Loading...')).toBeNull()
})

it('debounces queries and ignores late failures while the current request loads', async () => {
  const { change, fetch, pending } = remoteSearch()
  change('ab')
  change('abc')
  await tick()
  expect(fetch).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ query: 'abc' }))
  change('abcd')
  await tick()
  await act(async () => pending[0].reject(new Error('obsolete')))
  expect(screen.getByText('Loading...')).toBeTruthy()
  expect(screen.queryByText('obsolete')).toBeNull()
  await act(async () => pending[1].resolve([{ value: 2, label: 'latest' }]))
  expect(screen.getByText('latest')).toBeTruthy()
})

it('recovers from a failed fetch and aborts work on unmount', async () => {
  const { change, pending, unmount } = remoteSearch()
  change('ab')
  await tick()
  await act(async () => pending[0].reject(new Error('network')))
  expect(screen.getByText('network')).toBeTruthy()
  change('cd')
  await tick()
  expect(screen.queryByText('network')).toBeNull()
  unmount()
  expect(pending[1].signal?.aborted).toBe(true)
})

it('clears the pending debounce timer on unmount', async () => {
  const { change, unmount, fetch } = remoteSearch()
  change('ab')
  unmount()
  await tick()
  expect(fetch).not.toHaveBeenCalled()
})
