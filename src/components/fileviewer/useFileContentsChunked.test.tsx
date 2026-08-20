import {act, renderHook, waitFor} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {ApiError} from '../../api/ApiProvider'
import {useFileContentsChunked} from './useFileContentsChunked'

const getMock = vi.fn()

const apiMockInstance = {
  get: getMock,
}

const mockUseApi = vi.fn(() => apiMockInstance)

vi.mock('../../api/useApi', () => ({
  __esModule: true,
  default: () => mockUseApi(),
}))

function makeBlob(data: string) {
  const size = new TextEncoder().encode(data).length
  return {
    size,
    text: () => Promise.resolve(data),
  } as unknown as Blob
}

describe('useFileContentsChunked', () => {
  const FILE_URL = 'http://example.com/file.txt'

  beforeEach(() => {
    getMock.mockReset()
    mockUseApi.mockReturnValue(apiMockInstance)
  })

  it('handles undefined api gracefully without throwing or making requests', async () => {
    mockUseApi.mockReturnValueOnce(
      undefined as unknown as typeof apiMockInstance,
    )

    const {result} = renderHook(() => useFileContentsChunked(FILE_URL, 8))

    expect(result.current.text).toBe('')
    expect(result.current.loading).toBe(false)
    expect(result.current.hasMore).toBe(true)
    expect(result.current.error).toBeNull()
    expect(getMock).not.toHaveBeenCalled()
  })

  it('streams chunks, advances offset, sets hasMore correctly', async () => {
    const chunkSize = 5

    getMock
      .mockResolvedValueOnce(makeBlob('Hello'))
      .mockResolvedValueOnce(makeBlob('!!!'))

    const {result} = renderHook(() =>
      useFileContentsChunked(FILE_URL, chunkSize),
    )
    await waitFor(() => {
      expect(result.current.text).toBe('Hello')
    })

    expect(result.current.loading).toBe(false)
    expect(result.current.hasMore).toBe(true)
    expect(result.current.error).toBeNull()

    {
      const [calledUrl1, axiosCfg1, opts1] = getMock.mock.calls[0]

      const u1 = new URL(calledUrl1 as string)
      expect(u1.origin + u1.pathname).toBe(FILE_URL)
      expect(u1.searchParams.get('offset')).toBe('0')
      expect(u1.searchParams.get('length')).toBe(String(chunkSize))
      expect(u1.searchParams.get('decompress')).toBe('true')
      expect(u1.searchParams.get('ignore_mime_type')).toBe('true')

      expect(axiosCfg1?.responseType).toBe('blob')
      expect(axiosCfg1?.signal).toBeDefined()

      expect(opts1?.noLoading).toBe(true)
    }

    await act(async () => {
      await result.current.loadMore()
    })

    await waitFor(() => {
      expect(result.current.text).toBe('Hello!!!')
    })

    expect(result.current.hasMore).toBe(false)
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()

    {
      const [calledUrl2 /*, axiosCfg2, opts2*/] = getMock.mock.calls[1]
      const u2 = new URL(calledUrl2 as string)
      expect(u2.searchParams.get('offset')).toBe('5')
      expect(u2.searchParams.get('length')).toBe(String(chunkSize))
    }
  })

  it('handles error: sets error string, keeps the content clean, stops pagination', async () => {
    getMock.mockRejectedValueOnce(new Error('HTTP 404 Not Found'))

    const {result} = renderHook(() => useFileContentsChunked(FILE_URL, 8))

    await waitFor(() => {
      expect(result.current.error).toBe('HTTP 404 Not Found')
    })

    expect(result.current.loading).toBe(false)
    // The error is reported through `error`, never mixed into the file content.
    expect(result.current.text).toBe('')
    expect(result.current.hasMore).toBe(false)
  })

  it('explains a missing file instead of showing the bare status code', async () => {
    getMock.mockRejectedValueOnce(
      new ApiError('API request failed with status: 404', 404),
    )

    const {result} = renderHook(() => useFileContentsChunked(FILE_URL, 8))

    await waitFor(() => {
      expect(result.current.error).toBe(
        'This file does not exist. It may have been moved, renamed or deleted.',
      )
    })
    expect(result.current.text).toBe('')
  })

  it('explains a missing permission', async () => {
    getMock.mockRejectedValueOnce(
      new ApiError('API request failed with status: 403', 403),
    )

    const {result} = renderHook(() => useFileContentsChunked(FILE_URL, 8))

    await waitFor(() => {
      expect(result.current.error).toBe('You do not have access to this file.')
    })
  })

  it('aborts in-flight request on unmount', async () => {
    getMock.mockResolvedValueOnce(makeBlob('ignore me'))

    const abortSpy = vi.spyOn(AbortController.prototype, 'abort')

    const {unmount} = renderHook(() => useFileContentsChunked(FILE_URL, 16))
    await waitFor(() => {
      expect(getMock).toHaveBeenCalledTimes(1)
    })

    unmount()

    expect(abortSpy).toHaveBeenCalledTimes(1)
  })

  it('reset() clears state, then loadMore() restarts from offset=0', async () => {
    const chunkSize = 4
    getMock.mockResolvedValueOnce(makeBlob('ABCD'))
    const {result} = renderHook(() =>
      useFileContentsChunked(FILE_URL, chunkSize),
    )
    await waitFor(() => {
      expect(result.current.text).toBe('ABCD')
    })
    expect(result.current.hasMore).toBe(true)
    getMock.mockResolvedValueOnce(makeBlob('WXYZ'))
    act(() => {
      result.current.reset()
    })
    expect(result.current.text).toBe('')
    expect(result.current.hasMore).toBe(true)
    expect(result.current.error).toBeNull()

    await act(async () => {
      await result.current.loadMore()
    })

    await waitFor(() => {
      expect(result.current.text).toBe('WXYZ')
    })
    const [lastUrl] = getMock.mock.calls.at(-1)!
    const u = new URL(lastUrl as string)
    expect(u.searchParams.get('offset')).toBe('0')
    expect(u.searchParams.get('length')).toBe(String(chunkSize))
  })
})
