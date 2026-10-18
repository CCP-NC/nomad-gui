import {QueryClient} from '@tanstack/react-query'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {queryKeys} from '../../api/queryKeys'
import type {RouterContext} from '../../routes/__root'
import {loadArchiveRoute} from './archiveRouteLoader'

const fetchArchive = vi.fn<(path: string | undefined) => Promise<unknown>>()

vi.mock('../../api/queries', () => ({
  getArchiveOptions: (_api: unknown, entryId: string, path?: string) => ({
    queryKey: queryKeys.archive.detail(entryId, path || ''),
    queryFn: () => fetchArchive(path),
  }),
}))

function deferred() {
  let resolve: () => void = () => {}
  const promise = new Promise<void>((done) => {
    resolve = done
  })
  return {promise, resolve}
}

describe('loadArchiveRoute', () => {
  let queryClient: QueryClient
  let context: RouterContext

  beforeEach(() => {
    fetchArchive.mockReset()
    queryClient = new QueryClient()
    context = {queryClient, api: {}} as unknown as RouterContext
  })

  it('awaits the first load of the archive of an entry', async () => {
    const response = deferred()
    fetchArchive.mockReturnValue(response.promise.then(() => ({})))
    let loaded = false
    const load = loadArchiveRoute(context, 'entry', 'data').then(() => {
      loaded = true
    })
    await Promise.resolve()
    expect(loaded).toBe(false)
    response.resolve()
    await load
    expect(loaded).toBe(true)
  })

  it('does not await later loads, so the tree is not replaced', async () => {
    fetchArchive.mockResolvedValue({})
    await loadArchiveRoute(context, 'entry', '')

    const response = deferred()
    fetchArchive.mockReturnValue(response.promise.then(() => ({})))
    await loadArchiveRoute(context, 'entry', 'data')
    expect(fetchArchive).toHaveBeenLastCalledWith('data')
    expect(
      queryClient.getQueryState(queryKeys.archive.detail('entry', 'data'))
        ?.fetchStatus,
    ).toBe('fetching')
    response.resolve()
  })

  it('does not report errors of later loads', async () => {
    fetchArchive.mockResolvedValue({})
    await loadArchiveRoute(context, 'entry', '')
    fetchArchive.mockRejectedValue(new Error('failed'))
    await expect(loadArchiveRoute(context, 'entry', 'data')).resolves.toBe(null)
  })
})
