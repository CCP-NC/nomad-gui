import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {act, renderHook} from '@testing-library/react'
import {ReactNode} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {Api, ApiContext} from '../api/ApiContext'
import useEntryServerLayoutPrefetch from './useEntryServerLayoutPrefetch'

vi.mock('../config', () => ({
  default: {services: {}, ui: {entry: {server_layouts: true}}},
}))

function createWrapper(api: Api, queryClient: QueryClient) {
  return function Wrapper({children}: {children: ReactNode}) {
    return (
      <ApiContext.Provider value={api}>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </ApiContext.Provider>
    )
  }
}

describe('useEntryServerLayoutPrefetch', () => {
  it('waits for intent and uses the background loading option', async () => {
    vi.useFakeTimers()
    try {
      const api = {
        graph: vi.fn().mockResolvedValue({
          entries: {entryId: {metadata: {}}},
          source: {},
        }),
      } as unknown as Api
      const queryClient = new QueryClient({
        defaultOptions: {queries: {retry: false}},
      })
      const {result} = renderHook(() => useEntryServerLayoutPrefetch(), {
        wrapper: createWrapper(api, queryClient),
      })

      act(() => result.current.prefetchEntry('entryId'))
      expect(api.graph).not.toHaveBeenCalled()

      await act(async () => {
        await vi.advanceTimersByTimeAsync(149)
      })
      expect(api.graph).not.toHaveBeenCalled()

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1)
        await Promise.resolve()
      })
      expect(api.graph).toHaveBeenCalledTimes(1)
      expect(api.graph).toHaveBeenCalledWith(expect.anything(), {
        noLoading: true,
      })
    } finally {
      vi.useRealTimers()
    }
  })

  it('cancels a prefetch when the row loses intent before the delay', async () => {
    vi.useFakeTimers()
    try {
      const api = {graph: vi.fn()} as unknown as Api
      const queryClient = new QueryClient()
      const {result} = renderHook(() => useEntryServerLayoutPrefetch(), {
        wrapper: createWrapper(api, queryClient),
      })

      act(() => {
        result.current.prefetchEntry('entryId')
        result.current.cancelEntryPrefetch('entryId')
      })
      await act(async () => {
        await vi.advanceTimersByTimeAsync(150)
      })

      expect(api.graph).not.toHaveBeenCalled()
    } finally {
      vi.useRealTimers()
    }
  })
})
