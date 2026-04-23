import {formatDistanceToNowStrict} from 'date-fns'

import {PersonalAccessToken} from '../../models/patModels'

const personalAccessTokenExpiringSoonWindowMs = 30 * 24 * 60 * 60 * 1000

/**
 * Shared formatter for PAT full timestamp labels shown in tables/dialogs.
 * Uses the current browser locale with minute precision.
 */
const personalAccessTokenDateTimeFormatter = new Intl.DateTimeFormat(
  undefined,
  {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  },
)

/**
 * Shared formatter for PAT day-only labels.
 * Uses the current browser locale.
 */
const personalAccessTokenDayFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

/**
 * Parses a PAT datetime string into a Date instance.
 * Timezone-naive backend values are normalized to UTC.
 */
export function parsePersonalAccessTokenDate(
  value?: string | null,
): Date | null {
  if (!value) {
    return null
  }

  const normalized =
    /[zZ]|[+-]\d{2}:\d{2}$/.test(value) || value.endsWith('Z')
      ? value
      : `${value}Z`

  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? null : date
}

/**
 * Formats a PAT datetime into a local date-time label.
 * Returns "Never" for missing/invalid values.
 */
export function formatPersonalAccessTokenTimestamp(
  value?: string | null,
): string {
  const date = parsePersonalAccessTokenDate(value)
  return date ? personalAccessTokenDateTimeFormatter.format(date) : 'Never'
}

/**
 * Formats a PAT datetime as a local day label.
 * Returns "Never" for missing/invalid values.
 */
export function formatPersonalAccessTokenDay(value?: string | null): string {
  const date = parsePersonalAccessTokenDate(value)
  return date ? personalAccessTokenDayFormatter.format(date) : 'Never'
}

/**
 * Converts a concrete date into a relative label such as
 * "in 2 days" or "3 hours ago", clamped to minute precision.
 */
function formatPersonalAccessTokenRelativeDate(date: Date): string {
  const timeDeltaMs = Math.abs(date.getTime() - Date.now())
  const relative =
    timeDeltaMs < 60 * 1000 ? '1 minute' : formatDistanceToNowStrict(date)

  return date.getTime() < Date.now() ? `${relative} ago` : `in ${relative}`
}

/**
 * Formats a PAT datetime as a relative label.
 * Returns "Never" for missing/invalid values.
 */
export function formatPersonalAccessTokenRelativeTime(
  value?: string | null,
): string {
  const date = parsePersonalAccessTokenDate(value)
  return date ? formatPersonalAccessTokenRelativeDate(date) : 'Never'
}

/**
 * Formats the expiration/lifetime field shown in PAT tables.
 * - null -> "No expiration"
 * - invalid -> "Unknown expiration"
 * - future values drop the "in " prefix for compact display
 */
export function formatPersonalAccessTokenLifetime(
  value?: string | null,
): string {
  const date = parsePersonalAccessTokenDate(value)
  if (value == null) {
    return 'No expiration'
  }

  if (!date) {
    return 'Unknown expiration'
  }

  const relative = formatPersonalAccessTokenRelativeDate(date)
  return relative.startsWith('in ') ? relative.slice(3) : relative
}

/**
 * Computes PAT status with explicit precedence:
 * Revoked > Expired > Expiring (<=30 days) > Active.
 */
export function getPersonalAccessTokenStatus(
  token: PersonalAccessToken,
): 'Revoked' | 'Expired' | 'Expiring' | 'Active' {
  if (token.revoked) {
    return 'Revoked'
  }

  const expiredAt = parsePersonalAccessTokenDate(token.expired_at)
  if (expiredAt && expiredAt.getTime() < Date.now()) {
    return 'Expired'
  }

  if (
    expiredAt &&
    expiredAt.getTime() - Date.now() <= personalAccessTokenExpiringSoonWindowMs
  ) {
    return 'Expiring'
  }

  return 'Active'
}

/**
 * Computes the default expiration date used in the create form.
 * If max lifetime >= 30 days, use 30; otherwise use max lifetime.
 * Uses 30 days if max lifetime is not configured.
 */
export function getDefaultExpirationDate(maxLifetimeDays?: number | null) {
  const defaultLifetimeDays =
    maxLifetimeDays == null ? 30 : Math.min(30, Math.max(1, maxLifetimeDays))
  const date = new Date()
  date.setDate(date.getDate() + defaultLifetimeDays)
  date.setHours(0, 0, 0, 0)
  return date
}
