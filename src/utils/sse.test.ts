import {describe, expect, it} from 'vitest'

import {parseSseStreamChunk} from './sse'

describe('parseSseStreamChunk', () => {
  it('parses SSE fields and retains incomplete events', () => {
    const first = parseSseStreamChunk(
      '',
      'id: 1\r\nevent: notification\r\ndata: {"notifications":',
    )

    expect(first).toEqual({
      buffer: 'id: 1\nevent: notification\ndata: {"notifications":',
      messages: [],
    })

    expect(
      parseSseStreamChunk(first.buffer, ' [{"id":"1","source":"system"}]}\n\n'),
    ).toEqual({
      buffer: '',
      messages: [
        {
          id: '1',
          event: 'notification',
          data: '{"notifications": [{"id":"1","source":"system"}]}',
        },
      ],
    })
  })
})
