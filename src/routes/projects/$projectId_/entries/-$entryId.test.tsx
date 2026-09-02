import {afterEach, describe, expect, it, vi} from 'vitest'

import {
  getEntryOptions,
  getEntryWithServerLayoutOptions,
} from '../../../../api/queries'
import {isServerLayoutModeEnabled} from '../../../../hooks/useLayout'
import {Route} from './$entryId'

vi.mock('../../../../api/queries', () => ({
  getEntryOptions: vi.fn(() => ({queryKey: ['entry']})),
  getEntryWithServerLayoutOptions: vi.fn(() => ({queryKey: ['entry-server']})),
}))

vi.mock('../../../../hooks/useLayout', () => ({
  isServerLayoutModeEnabled: vi.fn(),
}))

vi.mock('../../../../pages/entry/EntryPage', () => ({
  default: () => null,
  ENTRY_PAGE_PENDING_MIN_MS: 250,
  ENTRY_PAGE_PENDING_MS: 300,
  EntryPageLoading: () => null,
}))

afterEach(() => {
  vi.clearAllMocks()
})

describe('project entry route', () => {
  it('prefetches entry data before the route settles', async () => {
    const prefetchQuery = vi.fn().mockResolvedValue(undefined)
    const loader = Route.options.loader as (context: {
      context: unknown
      params: {entryId: string}
    }) => unknown
    const context = {api: {}, queryClient: {prefetchQuery}}

    vi.mocked(isServerLayoutModeEnabled).mockReturnValue(false)

    await expect(
      loader({
        context,
        params: {entryId: 'entry-id'},
      }),
    ).resolves.toBeNull()
    expect(prefetchQuery).toHaveBeenCalledWith(
      vi.mocked(getEntryOptions).mock.results[0]?.value,
    )
    expect(getEntryWithServerLayoutOptions).not.toHaveBeenCalled()
  })

  it('remounts the route component when the entry changes', () => {
    expect(
      Route.options.remountDeps?.({params: {entryId: 'first'}} as never),
    ).toBe('first')
    expect(Route.options.pendingMs).toBe(300)
    expect(Route.options.pendingMinMs).toBe(250)
  })
})
