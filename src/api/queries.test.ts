import {describe, expect, it, vi} from 'vitest'

import {mockArchive} from '../components/archive/archive.helper'
import {Filter} from '../legacy/components/search/Filter'
import {
  checkActionEventStreamAvailability,
  fetchArchive,
  getActionsOptions,
  getPersonalAccessTokensOptions,
  getProjectsOptions,
  getSearchEntriesOptions,
  getSearchQuantityDefinitionOptions,
} from './queries'
import {queryKeys} from './queryKeys'

describe('fetchArchive', () => {
  it('uses local unsaved subsection data instead of refetching missing indexed paths', async () => {
    const archive = mockArchive({
      data: {
        m_def: {
          name: 'EntryArchive',
          all_properties: {},
        },
        data: {
          m_def: {
            name: 'Data',
            all_properties: {},
          },
          components: [
            {
              m_def: {
                name: 'Component',
                all_properties: {},
              },
            },
          ],
        },
      },
      changes: [
        {
          action: 'upsert',
          path: 'data/components/0',
          new_value: {
            m_def: {
              name: 'Component',
              all_properties: {},
            },
          },
        },
      ],
    })
    const api = {
      graph: vi.fn(),
    }

    const result = await fetchArchive(
      api as never,
      'entryId',
      'data/components/0',
    )

    expect(api.graph).not.toHaveBeenCalled()
    expect(result).toEqual({
      entries: {
        entryId: {
          archive: archive.getValue(''),
        },
      },
    })
  })
})

describe('getActionsOptions', () => {
  it('builds a query key with page_size and upload_id', () => {
    const api = {get: vi.fn()}
    const query = getActionsOptions(api as never, {
      page_size: 5,
      upload_id: 'upload-123',
    })

    expect(query.queryKey).toEqual(
      queryKeys.actions.list({page_size: 5, upload_id: 'upload-123'}),
    )
  })

  it('passes cursor and upload_id as query params', async () => {
    const api = {
      get: vi.fn().mockResolvedValue({items: [], next_cursor: null, total: 0}),
    }
    const query = getActionsOptions(api as never, {
      page_size: 7,
      upload_id: 'upload-xyz',
    })

    await query.queryFn!({pageParam: 'cursor-token'} as never)

    expect(api.get).toHaveBeenCalledWith('actions', {
      params: {
        page_size: '7',
        cursor: 'cursor-token',
        upload_id: 'upload-xyz',
      },
    })
  })
})

describe('getPersonalAccessTokensOptions', () => {
  it.each([
    {
      summaryFilter: 'all',
      expected: {
        state: null,
        revoked: null,
        hasExpiresBefore: false,
        hasExpiresAfter: false,
      },
    },
    {
      summaryFilter: 'active',
      expected: {
        state: 'active',
        revoked: null,
        hasExpiresBefore: false,
        hasExpiresAfter: false,
      },
    },
    {
      summaryFilter: 'revoked',
      expected: {
        state: null,
        revoked: 'true',
        hasExpiresBefore: false,
        hasExpiresAfter: false,
      },
    },
    {
      summaryFilter: 'expired',
      expected: {
        state: null,
        revoked: 'false',
        hasExpiresBefore: true,
        hasExpiresAfter: false,
      },
    },
    {
      summaryFilter: 'expiringSoon',
      expected: {
        state: 'active',
        revoked: null,
        hasExpiresBefore: true,
        hasExpiresAfter: true,
      },
    },
  ])(
    'maps summaryFilter=$summaryFilter to the expected query params',
    async ({summaryFilter, expected}) => {
      vi.useFakeTimers()
      try {
        vi.setSystemTime(new Date('2026-04-20T10:00:00.000Z'))

        const api = {
          get: vi.fn().mockResolvedValue({}),
        }

        await getPersonalAccessTokensOptions(api as never, {
          page: 1,
          page_size: 15,
          summaryFilter: summaryFilter as
            | 'all'
            | 'active'
            | 'revoked'
            | 'expired'
            | 'expiringSoon',
        }).queryFn!(undefined as never)

        const calledUrl = api.get.mock.calls[0][0] as string
        const params = new URLSearchParams(calledUrl.split('?')[1] ?? '')

        expect(params.get('state')).toBe(expected.state)
        expect(params.get('revoked')).toBe(expected.revoked)
        expect(params.has('expires_before')).toBe(expected.hasExpiresBefore)
        expect(params.has('expires_after')).toBe(expected.hasExpiresAfter)
      } finally {
        vi.useRealTimers()
      }
    },
  )

  it('builds the PAT list request from route search state', async () => {
    const api = {
      get: vi.fn().mockResolvedValue({}),
    }

    await getPersonalAccessTokensOptions(api as never, {
      page: 2,
      page_size: 15,
      order_by: 'name',
      order: 'asc',
      search: 'demo token',
      summaryFilter: 'expired',
    }).queryFn!(undefined as never)

    expect(api.get).toHaveBeenCalledWith(
      expect.stringContaining(
        'auth/pats?page=2&page_size=15&order_by=name_asc&search=demo+token',
      ),
    )
    expect(api.get).toHaveBeenCalledWith(
      expect.stringContaining('revoked=false'),
    )
    expect(api.get).toHaveBeenCalledWith(
      expect.stringContaining('expires_before='),
    )
  })
})

describe('getProjectsOptions', () => {
  it('uses plain upload_name query when fuzzy switch is disabled', async () => {
    const api = {
      get: vi.fn().mockResolvedValue({}),
    }

    await getProjectsOptions(api as never, {
      upload_name: 'alpha beta',
      page: 1,
      page_size: 20,
    }).queryFn!(undefined as never)

    const calledUrl = api.get.mock.calls[0][0] as string
    const params = new URLSearchParams(calledUrl.split('?')[1] ?? '')
    const uploadNameQuery = params.get('upload_name')

    expect(uploadNameQuery).toBe('alpha beta')
  })
})

describe('getSearchEntriesOptions', () => {
  it('calls api.query with the search body and returnRequest:true', async () => {
    const expectedResponse = {response: {data: []}}
    const api = {
      query: vi.fn().mockResolvedValue(expectedResponse),
    }
    const search = {
      owner: 'visible',
      query: {entry_type: 'Sample'},
      pagination: {page: 1, page_size: 10},
    }

    const result = await getSearchEntriesOptions(api as never, search as never)
      .queryFn!(undefined as never)

    expect(api.query).toHaveBeenCalledWith(search, {returnRequest: true})
    expect(result).toBe(expectedResponse)
  })

  it('uses a cache key that includes the search body', () => {
    const api = {query: vi.fn()}
    const search = {query: {entry_type: 'Sample'}}

    const query = getSearchEntriesOptions(api as never, search as never)

    expect(query.queryKey).toEqual(queryKeys.searchEntries(search as never))
  })
})

describe('getSearchQuantityDefinitionOptions', () => {
  it('returns a Filter instance when the API returns a matching quantity', async () => {
    const api = {
      searchQuantities: vi
        .fn()
        .mockResolvedValue([{quantity: 'entry_type', name: 'entry_type'}]),
    }

    const result = await getSearchQuantityDefinitionOptions(
      api as never,
      'entry_type',
    ).queryFn!(undefined as never)

    expect(api.searchQuantities).toHaveBeenCalledWith({
      query: {input: 'entry_type'},
      pagination: {page_size: 1, page: 1},
    })
    expect(result).toBeInstanceOf(Filter)
  })

  it('throws when the API returns no result', async () => {
    const api = {
      searchQuantities: vi.fn().mockResolvedValue([]),
    }

    await expect(
      getSearchQuantityDefinitionOptions(api as never, 'missing').queryFn!(
        undefined as never,
      ),
    ).rejects.toThrow(/Could not fetch search quantity definition for missing/)
  })

  it('throws when the API returns a different quantity', async () => {
    const api = {
      searchQuantities: vi
        .fn()
        .mockResolvedValue([
          {quantity: 'something_else', name: 'something_else'},
        ]),
    }

    await expect(
      getSearchQuantityDefinitionOptions(api as never, 'entry_type').queryFn!(
        undefined as never,
      ),
    ).rejects.toThrow(
      /Could not fetch search quantity definition for entry_type/,
    )
  })
})

describe('getProjectsQueryOwned', () => {
  it.each([
    {search: {owned: false}, params: {is_owned: false}},
    {search: {owned: true}, params: {is_owned: true}},
  ])(
    'maps owned=$search.owned to is_owned=$params.is_owned in the request URL',
    async ({search, params: expected}) => {
      const api = {
        get: vi.fn().mockResolvedValue({}),
      }

      await getProjectsOptions(api as never, search).queryFn!(
        undefined as never,
      )

      const calledUrl = api.get.mock.calls[0][0] as string
      const params = new URLSearchParams(calledUrl.split('?')[1] ?? '')
      expect(params.has('is_owned')).toBe(expected.is_owned)
      expect(params.has('owned')).toBe(false)
    },
  )
})

describe('checkActionEventStreamAvailability', () => {
  it('returns false when the backend reports streaming is unavailable', async () => {
    const api = {
      stream: vi.fn().mockResolvedValue(new Response('', {status: 409})),
    }

    await expect(
      checkActionEventStreamAvailability(api as never, 'instance-1'),
    ).resolves.toBe(false)
  })

  it('returns true when the SSE endpoint opens successfully', async () => {
    const api = {
      stream: vi.fn().mockResolvedValue(
        new Response('data: {}\n\n', {
          status: 200,
          headers: {'Content-Type': 'text/event-stream'},
        }),
      ),
    }

    await expect(
      checkActionEventStreamAvailability(api as never, 'instance-2'),
    ).resolves.toBe(true)

    expect(api.stream).toHaveBeenCalledWith(
      'actions/instance-2/events',
      expect.objectContaining({
        headers: {Accept: 'text/event-stream'},
      }),
    )
  })

  it('returns false when the endpoint is missing on older backends', async () => {
    const api = {
      stream: vi.fn().mockResolvedValue(new Response('', {status: 404})),
    }

    await expect(
      checkActionEventStreamAvailability(api as never, 'instance-3'),
    ).resolves.toBe(false)
  })

  it('returns false when opening the event stream aborts or times out', async () => {
    const abortError = new DOMException(
      'The operation was aborted.',
      'AbortError',
    )
    const api = {
      stream: vi.fn().mockRejectedValue(abortError),
    }

    await expect(
      checkActionEventStreamAvailability(api as never, 'instance-4'),
    ).resolves.toBe(false)
  })
})
