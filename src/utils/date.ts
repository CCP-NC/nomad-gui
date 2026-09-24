import {format, isValid, parseISO} from 'date-fns'

export const DATE_FORMAT = 'd MMM yyyy'
export const TIME_FORMAT = 'HH:mm'
export const DATETIME_FORMAT = 'd MMM yyyy, HH:mm'

export type DateVariant = 'date' | 'time' | 'datetime'

export const dateFormats: Record<DateVariant, string> = {
  date: DATE_FORMAT,
  time: TIME_FORMAT,
  datetime: DATETIME_FORMAT,
}

/**
 * Parses a date input (string, number, Date) into a valid Date object.
 * Returns null if value is nil, empty, or cannot be parsed into a valid Date.
 */
export function parseDate(value?: string | number | Date | null): Date | null {
  if (value === undefined || value === null || value === '') {
    return null
  }
  if (value instanceof Date) {
    return isValid(value) ? value : null
  }
  if (typeof value === 'number') {
    const date = new Date(value)
    return isValid(date) ? date : null
  }
  if (typeof value === 'string') {
    const parsed = parseISO(value)
    if (isValid(parsed)) {
      return parsed
    }
    const fallback = new Date(value)
    if (isValid(fallback)) {
      return fallback
    }
  }
  return null
}

/**
 * Formats a date value into the standardized NOMAD date format.
 *
 * Variants:
 * - 'datetime': `d MMM yyyy, HH:mm` (e.g. "1 Jul 2026, 10:00")
 * - 'date': `d MMM yyyy` (e.g. "1 Jul 2026")
 * - 'time': `HH:mm` (e.g. "10:00")
 *
 * Returns fallback (default "—") if value is invalid or null/undefined.
 */
export function formatDate(
  value?: string | number | Date | null,
  variant: DateVariant = 'datetime',
  fallback: string = '—',
): string {
  const date = parseDate(value)
  if (!date) {
    return fallback
  }
  return format(date, dateFormats[variant])
}
