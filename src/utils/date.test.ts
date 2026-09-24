import {describe, expect, it} from 'vitest'

import {formatDate, parseDate} from './date'

describe('date utils', () => {
  describe('parseDate', () => {
    it('returns null for undefined, null, or empty string', () => {
      expect(parseDate(undefined)).toBeNull()
      expect(parseDate(null)).toBeNull()
      expect(parseDate('')).toBeNull()
    })

    it('returns Date directly when valid Date is provided', () => {
      const date = new Date(2026, 6, 1, 10, 0)
      expect(parseDate(date)).toEqual(date)
    })

    it('returns null for invalid Date instance', () => {
      expect(parseDate(new Date('invalid'))).toBeNull()
    })

    it('parses numeric epoch timestamp', () => {
      const timestamp = 1782892800000
      expect(parseDate(timestamp)?.getTime()).toEqual(timestamp)
    })

    it('parses ISO string', () => {
      const date = parseDate('2026-07-01T10:00:00Z')
      expect(date).toBeInstanceOf(Date)
      expect(date?.toISOString()).toEqual('2026-07-01T10:00:00.000Z')
    })

    it('parses date-only ISO string', () => {
      const date = parseDate('2026-07-01')
      expect(date).toBeInstanceOf(Date)
    })

    it('returns null for invalid date strings', () => {
      expect(parseDate('not-a-date')).toBeNull()
    })
  })

  describe('formatDate', () => {
    it('formats ISO string as datetime by default', () => {
      // 2026-07-01 10:00:00 in local time
      const date = new Date(2026, 6, 1, 10, 0, 0)
      expect(formatDate(date)).toEqual('1 Jul 2026, 10:00')
    })

    it('formats date variant', () => {
      const date = new Date(2026, 6, 1, 10, 0, 0)
      expect(formatDate(date, 'date')).toEqual('1 Jul 2026')
    })

    it('formats time variant', () => {
      const date = new Date(2026, 6, 1, 10, 0, 0)
      expect(formatDate(date, 'time')).toEqual('10:00')
    })

    it('returns fallback for null, undefined, or invalid inputs', () => {
      expect(formatDate(undefined)).toEqual('—')
      expect(formatDate(null)).toEqual('—')
      expect(formatDate('invalid-date')).toEqual('—')
      expect(formatDate(undefined, 'datetime', 'N/A')).toEqual('N/A')
    })

    it('formats ISO string without timezone as local time', () => {
      expect(formatDate('2026-07-01T10:00:00')).toEqual('1 Jul 2026, 10:00')
    })
  })
})
