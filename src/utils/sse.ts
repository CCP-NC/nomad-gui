export type SseMessage = {
  id?: string
  event?: string
  data: string
}

export function parseSseEvent(block: string): SseMessage | null {
  if (!block.trim()) return null

  let id: string | undefined
  let event: string | undefined
  const dataLines: string[] = []

  for (const rawLine of block.split('\n')) {
    if (!rawLine || rawLine.startsWith(':')) continue

    const separatorIndex = rawLine.indexOf(':')
    const field =
      separatorIndex === -1 ? rawLine : rawLine.slice(0, separatorIndex)
    const rawValue =
      separatorIndex === -1 ? '' : rawLine.slice(separatorIndex + 1)
    const value = rawValue.startsWith(' ') ? rawValue.slice(1) : rawValue

    if (field === 'id') {
      id = value
    } else if (field === 'event') {
      event = value
    } else if (field === 'data') {
      dataLines.push(value)
    }
  }

  return dataLines.length > 0 ? {id, event, data: dataLines.join('\n')} : null
}

export function parseSseStreamChunk(buffer: string, chunk: string) {
  const blocks = `${buffer}${chunk}`.replace(/\r\n/g, '\n').split('\n\n')
  const bufferAfterChunk = blocks.pop() ?? ''
  const messages = blocks
    .map(parseSseEvent)
    .filter((message): message is SseMessage => message !== null)

  return {buffer: bufferAfterChunk, messages}
}

export async function consumeSseEventStream(
  body: ReadableStream<Uint8Array>,
  onMessage: (message: SseMessage) => void,
) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const {done, value} = await reader.read()
      const chunk = decoder.decode(value ?? new Uint8Array(), {stream: !done})
      const parsed = parseSseStreamChunk(buffer, chunk)
      buffer = parsed.buffer
      parsed.messages.forEach(onMessage)

      if (done) {
        const message = parseSseEvent(buffer)
        if (message) onMessage(message)
        return
      }
    }
  } finally {
    reader.releaseLock()
  }
}
