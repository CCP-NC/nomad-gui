import {useEffect, useMemo, useRef, useState} from 'react'

import useApi from '../../api/useApi'

const RECONNECT_DELAY_MS = 1000

export type ActionEventStreamStatus =
  | 'idle'
  | 'connecting'
  | 'live'
  | 'reconnecting'
  | 'completed'
  | 'error'

export type ActionStreamEventType = 'state' | 'message' | 'output_delta'
export type ActionStreamEventSeverity = 'info' | 'success' | 'warning' | 'error'

export type ActionStreamEvent = {
  type: ActionStreamEventType
  name?: string | null
  operation_id?: string | null
  message?: string | null
  progress?: number | null
  data?: Record<string, unknown>
  severity: ActionStreamEventSeverity
  terminal: boolean
  timestamp: string
}

export type ActionStreamRecord = {
  id?: string
  offset?: number
  event: ActionStreamEvent
}

type ActionStreamSseMessage = {
  id?: string
  event?: string
  data: string
}

function normalizeActionStreamEvent(value: unknown): ActionStreamEvent | null {
  if (!value || typeof value !== 'object') return null

  const event = value as Record<string, unknown>
  const type = event.type
  const severity = event.severity
  const timestamp = event.timestamp

  if (
    (type !== 'state' && type !== 'message' && type !== 'output_delta') ||
    (severity !== 'info' &&
      severity !== 'success' &&
      severity !== 'warning' &&
      severity !== 'error') ||
    typeof timestamp !== 'string'
  ) {
    return null
  }

  return {
    type,
    severity,
    timestamp,
    name: typeof event.name === 'string' ? event.name : null,
    operation_id:
      typeof event.operation_id === 'string' && event.operation_id.trim()
        ? event.operation_id
        : null,
    message: typeof event.message === 'string' ? event.message : null,
    progress:
      typeof event.progress === 'number' && Number.isFinite(event.progress)
        ? event.progress
        : null,
    data:
      event.data && typeof event.data === 'object' && !Array.isArray(event.data)
        ? (event.data as Record<string, unknown>)
        : {},
    terminal: Boolean(event.terminal),
  }
}

function parseSseEvent(block: string): ActionStreamSseMessage | null {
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
      continue
    }
    if (field === 'event') {
      event = value
      continue
    }
    if (field === 'data') {
      dataLines.push(value)
    }
  }

  return dataLines.length > 0 ? {id, event, data: dataLines.join('\n')} : null
}

async function consumeEventStream(
  body: ReadableStream<Uint8Array>,
  onMessage: (message: ActionStreamSseMessage) => void,
) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const {done, value} = await reader.read()
    buffer += decoder.decode(value ?? new Uint8Array(), {stream: !done})
    const normalized = buffer.replace(/\r\n/g, '\n')
    const chunks = normalized.split('\n\n')

    buffer = chunks.pop() ?? ''

    for (const chunk of chunks) {
      const message = parseSseEvent(chunk)
      if (message) {
        onMessage(message)
      }
    }

    if (done) {
      if (buffer.trim()) {
        const message = parseSseEvent(buffer)
        if (message) {
          onMessage(message)
        }
      }
      break
    }
  }
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export function useActionEventStream(instanceId: string, enabled: boolean) {
  const api = useApi()
  const [events, setEvents] = useState<ActionStreamRecord[]>([])
  const [status, setStatus] = useState<ActionEventStreamStatus>(
    enabled ? 'connecting' : 'idle',
  )
  const [error, setError] = useState<string | null>(null)
  const [firstOffset, setFirstOffset] = useState<number | null>(null)
  const lastEventIdRef = useRef<string | null>(null)
  const seenOffsetsRef = useRef<Set<number>>(new Set())
  const terminalSeenRef = useRef(false)

  useEffect(() => {
    setEvents([])
    setError(null)
    setFirstOffset(null)
    lastEventIdRef.current = null
    seenOffsetsRef.current = new Set()
    terminalSeenRef.current = false

    if (!enabled || !instanceId) {
      setStatus('idle')
      return
    }

    let cancelled = false
    const controller = new AbortController()

    const run = async () => {
      setStatus('connecting')

      while (!cancelled && !terminalSeenRef.current) {
        const headers = new Headers({Accept: 'text/event-stream'})
        if (lastEventIdRef.current) {
          headers.set('Last-Event-ID', lastEventIdRef.current)
        }

        let response: Response | undefined

        try {
          response = await api.stream(
            `actions/${encodeURIComponent(instanceId)}/events`,
            {
              signal: controller.signal,
              headers,
            },
          )

          if (cancelled) break

          if (response.status === 409) {
            setStatus('error')
            setError('This workflow does not expose live events.')
            break
          }

          if (!response.ok || !response.body) {
            throw new Error(`Failed to open event stream (${response.status})`)
          }

          const firstOffsetHeader =
            response.headers.get('X-Workflow-Event-First-Offset') ??
            response.headers.get('X-Action-Event-First-Offset')
          const parsedFirstOffset = firstOffsetHeader
            ? Number.parseInt(firstOffsetHeader, 10)
            : NaN

          if (Number.isFinite(parsedFirstOffset) && parsedFirstOffset >= 0) {
            setFirstOffset(parsedFirstOffset)
          }

          setStatus('live')
          setError(null)

          await consumeEventStream(response.body, (message) => {
            if (cancelled) return

            const event = normalizeActionStreamEvent(JSON.parse(message.data))
            if (!event) return

            const offset = message.id ? Number.parseInt(message.id, 10) : NaN
            if (Number.isFinite(offset)) {
              if (seenOffsetsRef.current.has(offset)) {
                return
              }
              seenOffsetsRef.current.add(offset)
              lastEventIdRef.current = String(offset)
            }

            setEvents((current) => [
              ...current,
              {
                id: message.id,
                offset: Number.isFinite(offset) ? offset : undefined,
                event,
              },
            ])

            if (event.terminal) {
              terminalSeenRef.current = true
            }
          })
        } catch (caughtError) {
          if (cancelled || controller.signal.aborted) {
            break
          }

          const message =
            caughtError instanceof Error
              ? caughtError.message
              : 'The event stream disconnected.'
          setStatus('reconnecting')
          setError(message)
        } finally {
          await response?.body?.cancel?.().catch(() => {})
        }

        if (cancelled || terminalSeenRef.current) {
          break
        }

        setStatus('reconnecting')
        await wait(RECONNECT_DELAY_MS)
      }

      if (!cancelled && terminalSeenRef.current) {
        setStatus('completed')
        setError(null)
      }
    }

    run().catch((caughtError) => {
      if (cancelled) return

      const message =
        caughtError instanceof Error
          ? caughtError.message
          : 'The event stream disconnected.'
      setStatus('error')
      setError(message)
    })

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [api, enabled, instanceId])

  const lastOffset = useMemo(() => {
    for (let index = events.length - 1; index >= 0; index -= 1) {
      const offset = events[index]?.offset
      if (typeof offset === 'number') {
        return offset
      }
    }
    return null
  }, [events])

  return {
    error,
    events,
    firstOffset,
    lastOffset,
    status,
  }
}
