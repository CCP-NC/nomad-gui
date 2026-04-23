import {afterEach, describe, expect, it, vi} from 'vitest'

import {
  formatPersonalAccessTokenLifetime,
  formatPersonalAccessTokenRelativeTime,
  getPersonalAccessTokenStatus,
  parsePersonalAccessTokenDate,
} from './utils'

describe('pat utils', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('parses timezone-naive timestamps as utc', () => {
    expect(parsePersonalAccessTokenDate('2026-04-14T13:00:00')?.toISOString()).toBe(
      '2026-04-14T13:00:00.000Z',
    )
  })

  it('formats very recent relative times to minute precision', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-04-14T13:00:00.000Z'))

    expect(
      formatPersonalAccessTokenRelativeTime('2026-04-14T12:59:45'),
    ).toBe('1 minute ago')
    expect(formatPersonalAccessTokenLifetime('2026-04-14T12:59:45')).toBe(
      '1 minute ago',
    )
  })

  it('formats future expirations without the "in" prefix for lifetime', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-04-14T13:00:00.000Z'))

    expect(formatPersonalAccessTokenRelativeTime('2026-04-14T13:30:00')).toBe(
      'in 30 minutes',
    )
    expect(formatPersonalAccessTokenLifetime('2026-04-14T13:30:00')).toBe(
      '30 minutes',
    )
  })

  it('returns status with revoked taking priority over expiration', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-04-14T13:00:00.000Z'))

    expect(
      getPersonalAccessTokenStatus({
        revoked: true,
        expired_at: '2026-04-14T12:00:00',
      } as never),
    ).toBe('Revoked')
    expect(
      getPersonalAccessTokenStatus({
        revoked: false,
        expired_at: '2026-04-14T12:00:00',
      } as never),
    ).toBe('Expired')
  })

  it('returns expiring for non-revoked tokens inside the 30 day window', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-04-14T13:00:00.000Z'))

    expect(
      getPersonalAccessTokenStatus({
        revoked: false,
        expired_at: '2026-04-20T12:00:00',
      } as never),
    ).toBe('Expiring')
    expect(
      getPersonalAccessTokenStatus({
        revoked: false,
        expired_at: '2026-06-20T12:00:00',
      } as never),
    ).toBe('Active')
  })
})
