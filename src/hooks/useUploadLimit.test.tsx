import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {renderHook, waitFor} from '@testing-library/react'
import {ReactNode} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useUploadLimit} from './useUploadLimit'

const mocks = vi.hoisted(() => ({
  uploadLimit: undefined as number | undefined,
  count: 0,
  queryFn: vi.fn(),
}))

vi.mock('../config', () => ({
  default: {
    get services() {
      return {upload_limit: mocks.uploadLimit}
    },
  },
}))

vi.mock('../api/useApi', () => ({
  __esModule: true,
  default: () => ({}),
}))

vi.mock('../api/queries', () => ({
  getUnpublishedProjectsCountOptions: () => ({
    queryKey: ['projects', 'unpublished-count'],
    queryFn: mocks.queryFn,
  }),
}))

function wrapper({children}: {children: ReactNode}) {
  const queryClient = new QueryClient({
    defaultOptions: {queries: {retry: false}},
  })
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe('useUploadLimit', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.uploadLimit = undefined
    mocks.count = 0
    mocks.queryFn.mockImplementation(() => Promise.resolve(mocks.count))
  })

  it('does not query and reports not-at-limit when no limit is configured', async () => {
    mocks.uploadLimit = undefined
    mocks.count = 20

    const {result} = renderHook(() => useUploadLimit(), {wrapper})

    expect(result.current.isAtLimit).toBe(false)
    expect(result.current.limit).toBeUndefined()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(mocks.queryFn).not.toHaveBeenCalled()
  })

  it('is not at the limit when the unpublished count is below the limit', async () => {
    mocks.uploadLimit = 10
    mocks.count = 5

    const {result} = renderHook(() => useUploadLimit(), {wrapper})

    await waitFor(() => expect(result.current.unpublishedCount).toBe(5))
    expect(result.current.isAtLimit).toBe(false)
    expect(result.current.limit).toBe(10)
  })

  it('is at the limit when the unpublished count equals the limit', async () => {
    mocks.uploadLimit = 10
    mocks.count = 10

    const {result} = renderHook(() => useUploadLimit(), {wrapper})

    await waitFor(() => expect(result.current.unpublishedCount).toBe(10))
    expect(result.current.isAtLimit).toBe(true)
  })

  it('is at the limit when the unpublished count exceeds the limit', async () => {
    mocks.uploadLimit = 10
    mocks.count = 12

    const {result} = renderHook(() => useUploadLimit(), {wrapper})

    await waitFor(() => expect(result.current.unpublishedCount).toBe(12))
    expect(result.current.isAtLimit).toBe(true)
  })
})
