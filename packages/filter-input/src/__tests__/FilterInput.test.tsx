import '@testing-library/jest-dom/vitest'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FilterInput } from '../FilterInput'
import type { FilterInputConfig } from '../types'

describe('FilterInput', () => {
  it('emits text changes with the configured key', () => {
    const onChange = vi.fn()
    render(
      <FilterInput
        config={{ key: 'query', type: 'text', placeholder: 'Search' }}
        value=""
        onChange={onChange}
      />,
    )

    fireEvent.change(screen.getByPlaceholderText('Search'), {
      target: { value: 'basekit' },
    })

    expect(onChange).toHaveBeenCalledWith(
      'basekit',
      expect.objectContaining({ key: 'query' }),
    )
  })

  it('clears a configured value', () => {
    const onChange = vi.fn()
    render(
      <FilterInput
        config={{ key: 'query', type: 'text', behavior: { clearable: true } }}
        value="basekit"
        onChange={onChange}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))

    expect(onChange).toHaveBeenCalledWith(
      null,
      expect.objectContaining({ key: 'query' }),
    )
  })

  it('applies the configured display.size as a data attribute on the control', () => {
    render(
      <FilterInput
        config={{ key: 'query', type: 'text', placeholder: 'Search', display: { size: 'sm' } }}
        value=""
        onChange={vi.fn()}
      />,
    )

    expect(screen.getByPlaceholderText('Search')).toHaveAttribute('data-size', 'sm')
  })

  it('renders a leading icon and reserves control padding', () => {
    render(
      <FilterInput
        config={{
          key: 'query',
          type: 'text',
          placeholder: 'Search',
          display: { leadingIcon: <span data-testid="search-icon">icon</span> },
        }}
        value=""
        onChange={vi.fn()}
      />,
    )

    expect(screen.getByTestId('search-icon')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Search')).toHaveClass('filter-input-control-has-leading-icon')
  })

  it('does not wrap the control when no icon is configured', () => {
    render(
      <FilterInput
        config={{ key: 'query', type: 'text', placeholder: 'Search' }}
        value=""
        onChange={vi.fn()}
      />,
    )

    expect(screen.getByPlaceholderText('Search').parentElement).not.toHaveClass('filter-input-control-wrap')
  })
})

describe('FilterInput remote trigger: open', () => {
  afterEach(() => { vi.useRealTimers() })

  it.each(['autocomplete', 'combobox'] as const)('fetches %s options only after the input is focused', async (type) => {
    vi.useFakeTimers()
    const fetch = vi.fn().mockResolvedValue([{ label: 'alpha', value: 'a' }])
    render(
      <FilterInput
        config={{ key: 'k', type, placeholder: 'Search', dataSource: { type: 'remote', trigger: 'open', fetch } }}
        value={null}
        onChange={vi.fn()}
      />,
    )

    await act(async () => { vi.advanceTimersByTime(500) })
    expect(fetch).not.toHaveBeenCalled()

    fireEvent.focus(screen.getByPlaceholderText('Search'))
    await act(async () => { vi.advanceTimersByTime(500) })
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})

describe('FilterInput closeOnSelect', () => {
  const options = [{ label: 'alpha', value: 'a' }, { label: 'beta', value: 'b' }]

  function renderAutocomplete(closeOnSelect?: boolean) {
    render(
      <FilterInput
        config={{ key: 'k', type: 'autocomplete', placeholder: 'Search', options, behavior: { closeOnSelect } }}
        value={null}
        onChange={vi.fn()}
      />,
    )
    const input = screen.getByPlaceholderText('Search')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: 'al' } })
    fireEvent.click(screen.getByRole('button', { name: 'alpha' }))
  }

  it('closes the autocomplete list after selecting by default', () => {
    renderAutocomplete()
    expect(screen.queryByRole('button', { name: 'alpha' })).toBeNull()
  })

  it('keeps the autocomplete list open when closeOnSelect is false', () => {
    renderAutocomplete(false)
    expect(screen.getByRole('button', { name: /alpha/ })).toBeInTheDocument()
  })

  async function toggleMultiSelect(closeOnSelect?: boolean) {
    render(
      <FilterInput
        config={{ key: 'k', type: 'multi-select', placeholder: 'Pick', options, behavior: { closeOnSelect } }}
        value={[]}
        onChange={vi.fn()}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: /Pick/ }))
    const alpha = await screen.findByRole('button', { name: 'alpha' })
    await act(async () => { fireEvent.click(alpha) })
  }

  it('keeps the multi-select popup open after toggling by default', async () => {
    await toggleMultiSelect()
    expect(screen.getByRole('button', { name: 'beta' })).toBeInTheDocument()
  })

  it('closes the multi-select popup after toggling when closeOnSelect is true', async () => {
    await toggleMultiSelect(true)
    await waitFor(() => expect(screen.queryByRole('button', { name: 'beta' })).toBeNull())
  })
})

describe('FilterInput colorBy', () => {
  const options = [{ label: 'alpha', value: 'a', color: 'rgb(255, 0, 0)', meta: { color: 'rgb(0, 0, 255)' } }]

  function tagStyle(colorBy?: 'none' | 'value' | 'option-meta') {
    const config: FilterInputConfig<{ color: string }> = {
      key: 'k', type: 'autocomplete', options, display: { variant: 'tags', colorBy },
    }
    render(<FilterInput config={config} value="a" onChange={vi.fn()} />)
    return (document.querySelector('.filter-input-tag') as HTMLElement).style.color
  }

  it('uses the option color by default and for "value"', () => {
    expect(tagStyle()).toBe('rgb(255, 0, 0)')
  })

  it('uses meta.color for "option-meta"', () => {
    expect(tagStyle('option-meta')).toBe('rgb(0, 0, 255)')
  })

  it('applies no color for "none"', () => {
    expect(tagStyle('none')).toBe('')
  })
})
