import {act, renderHook} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import useDelayedLoading from './useDelayedLoading'

describe('useDelayedLoading', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('initially returns false when loading is false', () => {
    const {result} = renderHook(() => useDelayedLoading(false))
    expect(result.current).toBe(false)
  })

  it('does not show indicator for fast requests (<100ms)', () => {
    const {result, rerender} = renderHook(
      ({loading}) => useDelayedLoading(loading, {delayMs: 100}),
      {initialProps: {loading: false}},
    )

    // Request begins
    rerender({loading: true})
    expect(result.current).toBe(false)

    // Advance 60ms (< 100ms delay)
    act(() => {
      vi.advanceTimersByTime(60)
    })
    expect(result.current).toBe(false)

    // Request completes before 100ms
    rerender({loading: false})
    expect(result.current).toBe(false)

    // Advance past original delay
    act(() => {
      vi.advanceTimersByTime(200)
    })
    expect(result.current).toBe(false)
  })

  it('shows indicator after delayMs for slower requests', () => {
    const {result, rerender} = renderHook(
      ({loading}) => useDelayedLoading(loading, {delayMs: 100}),
      {initialProps: {loading: false}},
    )

    rerender({loading: true})

    // At 99ms, still not visible
    act(() => {
      vi.advanceTimersByTime(99)
    })
    expect(result.current).toBe(false)

    // At 100ms, becomes visible
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe(true)
  })

  it('respects minimum display duration once shown', () => {
    const {result, rerender} = renderHook(
      ({loading}) =>
        useDelayedLoading(loading, {delayMs: 100, minDurationMs: 300}),
      {initialProps: {loading: false}},
    )

    rerender({loading: true})

    // Advance 100ms -> indicator appears
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(result.current).toBe(true)

    // Advance another 20ms (total 120ms), request finishes
    act(() => {
      vi.advanceTimersByTime(20)
    })
    rerender({loading: false})

    // Should STILL be visible because minimum display duration is 300ms (280ms remaining)
    expect(result.current).toBe(true)

    // Advance 279ms (total 299ms since shown)
    act(() => {
      vi.advanceTimersByTime(279)
    })
    expect(result.current).toBe(true)

    // Advance 1ms more (total 300ms since shown)
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe(false)
  })

  it('hides immediately if visible for longer than minimum display duration', () => {
    const {result, rerender} = renderHook(
      ({loading}) =>
        useDelayedLoading(loading, {delayMs: 100, minDurationMs: 300}),
      {initialProps: {loading: false}},
    )

    rerender({loading: true})

    // 100ms delay + 500ms active load (total 600ms)
    act(() => {
      vi.advanceTimersByTime(600)
    })
    expect(result.current).toBe(true)

    // Request finishes; since elapsed (500ms) >= minDuration (300ms), hide immediately
    rerender({loading: false})
    expect(result.current).toBe(false)
  })

  it('stays visible if a new request begins during minimum duration countdown', () => {
    const {result, rerender} = renderHook(
      ({loading}) =>
        useDelayedLoading(loading, {delayMs: 100, minDurationMs: 300}),
      {initialProps: {loading: false}},
    )

    rerender({loading: true})
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(result.current).toBe(true)

    // Request 1 finishes at 150ms (visible for 50ms)
    act(() => {
      vi.advanceTimersByTime(50)
    })
    rerender({loading: false})
    expect(result.current).toBe(true)

    // Request 2 starts at 200ms (during minDuration countdown)
    act(() => {
      vi.advanceTimersByTime(50)
    })
    rerender({loading: true})
    expect(result.current).toBe(true)

    // Advance past what would have been the first hide time (400ms)
    act(() => {
      vi.advanceTimersByTime(250)
    })
    // Should still be visible because request 2 is active
    expect(result.current).toBe(true)

    // Request 2 finishes
    rerender({loading: false})
    expect(result.current).toBe(false)
  })

  it('renders immediately when delayMs is 0', () => {
    const {result, rerender} = renderHook(
      ({loading}) => useDelayedLoading(loading, {delayMs: 0}),
      {initialProps: {loading: false}},
    )

    rerender({loading: true})
    expect(result.current).toBe(true)
  })
})
