import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {renderHook, waitFor} from '@testing-library/react'
import React from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useActionLogStream} from './useActionLogStream'

const streamMock = vi.fn()

vi.mock('../../api/useApi', () => ({
  __esModule: true,
  default: () => ({
    stream: streamMock,
  }),
}))

function makeStreamingResponse(
  content: string,
  status = 200,
  firstLine = 1,
): Response {
  const encoder = new TextEncoder()
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(content))
      controller.close()
    },
  })
  return new Response(body, {
    status,
    headers: {'X-Log-First-Line': String(firstLine)},
  })
}

describe('useActionLogStream', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    queryClient = new QueryClient()
    streamMock.mockReset()
  })

  it('streams content and sets first line metadata', async () => {
    streamMock.mockResolvedValueOnce(
      makeStreamingResponse('line 1\nline 2\n', 200, 10),
    )
    const onFirstLineChange = vi.fn()

    const wrapper = ({children}: {children: React.ReactNode}) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )

    renderHook(
      () => useActionLogStream('workflow-1', true, onFirstLineChange),
      {wrapper},
    )

    await waitFor(() => {
      expect(streamMock).toHaveBeenCalledTimes(1)
    })
    await waitFor(() => {
      expect(onFirstLineChange).toHaveBeenCalledWith(10)
      expect(
        queryClient.getQueryData<{logs: string; firstLine: number}>([
          'action-instance-logs',
          'workflow-1',
        ]),
      ).toEqual({logs: 'line 1\nline 2\n', firstLine: 10})
    })
  })

  it('does not retry when stream responds 404', async () => {
    streamMock.mockResolvedValueOnce(new Response('', {status: 404}))

    const wrapper = ({children}: {children: React.ReactNode}) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )

    renderHook(() => useActionLogStream('workflow-2', true), {wrapper})

    await waitFor(() => {
      expect(streamMock).toHaveBeenCalledTimes(1)
    })

    expect(
      queryClient.getQueryData(['action-instance-logs', 'workflow-2']),
    ).toBeUndefined()
  })
})
