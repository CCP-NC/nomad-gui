import {describe, expect, it, vi} from 'vitest'

import {mockArchive} from '../components/archive/archive.helper'
import {
  getArchiveQuery,
  getPersonalAccessTokensQuery,
  getProjectsQuery,
} from './queries'

describe('getArchiveQuery', () => {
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

    const result = await getArchiveQuery(
      api as never,
      'entryId',
      'data/components/0',
    ).queryFn()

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

describe('getPersonalAccessTokensQuery', () => {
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

        await getPersonalAccessTokensQuery(api as never, {
          page: 1,
          page_size: 15,
          summaryFilter: summaryFilter as
            | 'all'
            | 'active'
            | 'revoked'
            | 'expired'
            | 'expiringSoon',
        }).queryFn()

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

    await getPersonalAccessTokensQuery(api as never, {
      page: 2,
      page_size: 15,
      order_by: 'name',
      order: 'asc',
      search: 'demo token',
      summaryFilter: 'expired',
    }).queryFn()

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

describe('getProjectsQuery', () => {
  it('uses plain upload_name query when fuzzy switch is disabled', async () => {
    const api = {
      get: vi.fn().mockResolvedValue({}),
    }

    await getProjectsQuery(api as never, {
      upload_name: 'alpha beta',
      page: 1,
      page_size: 20,
    }).queryFn()

    const calledUrl = api.get.mock.calls[0][0] as string
    const params = new URLSearchParams(calledUrl.split('?')[1] ?? '')
    const uploadNameQuery = params.get('upload_name')

    expect(uploadNameQuery).toBe('alpha beta')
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

      await getProjectsQuery(api as never, search).queryFn()

      const calledUrl = api.get.mock.calls[0][0] as string
      const params = new URLSearchParams(calledUrl.split('?')[1] ?? '')
      expect(params.has('is_owned')).toBe(expected.is_owned)
      expect(params.has('owned')).toBe(false)
    },
  )
})
