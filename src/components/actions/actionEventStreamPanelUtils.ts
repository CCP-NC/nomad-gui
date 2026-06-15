import {formatDistanceStrict} from 'date-fns'

import type {ActionResponse} from '../../hooks/useActions'
import type {ActionStreamRecord} from './useActionEventStream'

export type DisplayEvent = {
  key: string
  offset?: number
  event: ActionStreamRecord['event']
  message: string
}

export const LIVE_COLOR = '#3AA77C'

export function formatTimeLabel(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function formatDurationLabel(start?: string, end?: string) {
  if (!start || !end) return '0s'

  const startDate = new Date(start)
  const endDate = new Date(end)
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return '0s'
  }

  if (endDate.getTime() <= startDate.getTime()) {
    return '0s'
  }

  return formatDistanceStrict(endDate, startDate)
}

export function getSummaryStatus(
  action: ActionResponse,
  terminalRecord?: ActionStreamRecord,
) {
  const status = terminalRecord?.event.data?.status
  return typeof status === 'string' ? status : action.status
}

export function buildDisplayEvents(records: ActionStreamRecord[]) {
  const visibleRecords = records.filter((record) => !record.event.terminal)
  const displayEvents: DisplayEvent[] = []

  for (const record of visibleRecords) {
    if (record.event.type === 'output_delta') {
      const previous = displayEvents[displayEvents.length - 1]
      const nextMessage = record.event.message ?? ''

      if (
        previous?.event.type === 'output_delta' &&
        outputDeltaMergeKey(previous.event) ===
          outputDeltaMergeKey(record.event)
      ) {
        previous.message += nextMessage
        previous.offset = record.offset ?? previous.offset
        previous.event = {
          ...record.event,
          message: previous.message,
        }
        continue
      }
    }

    if (
      record.event.type === 'message' &&
      record.event.operation_id &&
      typeof record.event.progress === 'number'
    ) {
      const previous = displayEvents[displayEvents.length - 1]

      if (
        previous?.event.type === 'message' &&
        previous.event.operation_id === record.event.operation_id &&
        typeof previous.event.progress === 'number'
      ) {
        displayEvents[displayEvents.length - 1] = {
          ...previous,
          offset: record.offset ?? previous.offset,
          event: record.event,
          message: record.event.message ?? previous.message,
        }
        continue
      }
    }

    displayEvents.push({
      key: `${record.offset ?? 'terminal'}-${displayEvents.length}`,
      offset: record.offset,
      event: record.event,
      message: record.event.message ?? '',
    })
  }

  return displayEvents
}

export function capitalizeFirstLetter(str?: string) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

function outputDeltaMergeKey(event: ActionStreamRecord['event']) {
  return JSON.stringify({
    type: event.type,
    name: event.name ?? null,
    severity: event.severity,
    data: canonicalizeEventData(event.data ?? {}),
  })
}

function canonicalizeEventData(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonicalizeEventData)
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, nestedValue]) => [key, canonicalizeEventData(nestedValue)]),
    )
  }

  return value
}
