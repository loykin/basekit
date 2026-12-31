import { useCallback, useEffect, useState } from 'react'
import type { FilterInputProps, FilterOption } from './types'

const EMPTY_OPTIONS: never[] = []

function hasRemoteSource<TMeta>(config: FilterInputProps<TMeta>['config']) {
  return config.dataSource?.type === 'remote' && !!config.dataSource.fetch
}

export function useOptions<TMeta>({
  config,
  value,
  filters,
  query,
}: Pick<FilterInputProps<TMeta>, 'config' | 'value' | 'filters'> & { query: string }) {
  const staticOptions = config.options ?? EMPTY_OPTIONS
  const [remoteOptions, setRemoteOptions] = useState<FilterOption<TMeta>[]>(EMPTY_OPTIONS)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fetcher = config.dataSource?.fetch
  const remote = hasRemoteSource(config)
  const debounceMs = config.behavior?.debounceMs ?? 200
  const minSearchLength = config.behavior?.minSearchLength ?? 0
  const isLazy = config.dataSource?.trigger === 'open'
  const [activated, setActivated] = useState(!isLazy)
  const [reloadKey, setReloadKey] = useState(0)
  const activate = useCallback(() => setActivated(true), [])
  const reload = useCallback(() => {
    setActivated(true)
    setReloadKey((k) => k + 1)
  }, [])

  useEffect(() => {
    if (!remote || !fetcher || !activated || query.length < minSearchLength) {
      setRemoteOptions(EMPTY_OPTIONS)
      setLoading(false)
      setError(null)
      return
    }

    const controller = new AbortController()
    const { signal } = controller
    const timer = window.setTimeout(async () => {
      setLoading(true)
      setError(null)
      try {
        const items = await fetcher({ query, value, filters, signal })
        if (!signal.aborted) setRemoteOptions(items)
      } catch (err) {
        if (signal.aborted) return
        setRemoteOptions(EMPTY_OPTIONS)
        setError(err instanceof Error ? err.message : 'Failed to load options')
      } finally {
        if (!signal.aborted) setLoading(false)
      }
    }, debounceMs)

    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [activated, debounceMs, fetcher, filters, minSearchLength, query, reloadKey, remote, value])

  return {
    remote,
    options: remote ? remoteOptions : staticOptions,
    loading,
    error,
    activate,
    reload,
  }
}
