import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {render, waitFor} from '@testing-library/react'
import {StrictMode} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {Api, ApiContext} from '../../api/ApiContext'
import {getStructureArchiveOptions} from '../../api/queries'
import {fetchStructureArchive} from './Structure'
import StructureArchivePrefetch from './StructureArchivePrefetch'

function renderPrefetch(api: Api, atomsRef = '#/run/0/system/165/atoms') {
  const queryClient = new QueryClient({
    defaultOptions: {queries: {retry: false}},
  })
  render(
    <StrictMode>
      <ApiContext.Provider value={api}>
        <QueryClientProvider client={queryClient}>
          <StructureArchivePrefetch
            atomsRef={atomsRef}
            sourceEntryId='source-entry'
          />
        </QueryClientProvider>
      </ApiContext.Provider>
    </StrictMode>,
  )
  return queryClient
}

describe('StructureArchivePrefetch', () => {
  it('shares one query with the Structure consumer in StrictMode', async () => {
    const api = {
      post: vi.fn().mockResolvedValue({
        data: {archive: {run: [{system: [{atoms: {positions: []}}]}]}},
      }),
    } as unknown as Api
    const queryClient = renderPrefetch(api)

    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(1))
    await fetchStructureArchive(
      queryClient,
      api,
      'source-entry',
      '#/run/0/system/165/atoms',
    )

    expect(api.post).toHaveBeenCalledTimes(1)
    expect(
      queryClient.getQueryState(
        getStructureArchiveOptions(
          api,
          'source-entry',
          '#/run/0/system/165/atoms',
        ).queryKey,
      ),
    ).toBeDefined()
  })

  it('keeps prefetch failures non-fatal until the consumer requests data', async () => {
    const api = {
      post: vi.fn().mockRejectedValue(new Error('archive unavailable')),
    } as unknown as Api
    const queryClient = renderPrefetch(api)

    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(1))
    await expect(
      fetchStructureArchive(
        queryClient,
        api,
        'source-entry',
        '#/run/0/system/165/atoms',
      ),
    ).rejects.toThrow('archive unavailable')
  })
})
