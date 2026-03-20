import {describe, expect, it, vi} from 'vitest'

import {Api} from '../api/ApiContext'
import {getActionsInfiniteQuery} from './useActions'

describe('getActionsInfiniteQuery', () => {
  it('builds a query key with page_size and upload_id', () => {
    const api = {get: vi.fn()} as unknown as Api
    const query = getActionsInfiniteQuery(api, {
      page_size: 5,
      upload_id: 'upload-123',
    })

    expect(query.queryKey).toEqual([
      'action-response',
      {page_size: 5, upload_id: 'upload-123'},
    ])
  })

  it('passes cursor and upload_id as query params', async () => {
    const api = {
      get: vi.fn().mockResolvedValue({items: [], next_cursor: null, total: 0}),
    } as unknown as Api
    const query = getActionsInfiniteQuery(api, {
      page_size: 7,
      upload_id: 'upload-xyz',
    })

    await query.queryFn({pageParam: 'cursor-token'})

    expect(api.get).toHaveBeenCalledWith('actions', {
      params: {
        page_size: '7',
        cursor: 'cursor-token',
        upload_id: 'upload-xyz',
      },
    })
  })
})
