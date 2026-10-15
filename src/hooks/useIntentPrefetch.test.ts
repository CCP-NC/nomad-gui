import {act, renderHook} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import useIntentPrefetch, {INTENT_PREFETCH_DELAY} from './useIntentPrefetch'

describe('useIntentPrefetch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('prefetches once the intent delay has passed', () => {
    const prefetch = vi.fn().mockResolvedValue(undefined)
    const {result} = renderHook(() => useIntentPrefetch(prefetch))

    act(() => result.current.startPrefetch('a'))
    act(() => vi.advanceTimersByTime(INTENT_PREFETCH_DELAY - 1))
    expect(prefetch).not.toHaveBeenCalled()

    act(() => vi.advanceTimersByTime(1))
    expect(prefetch).toHaveBeenCalledExactlyOnceWith('a')
  })

  it('does not schedule the same key twice while pending', () => {
    const prefetch = vi.fn().mockResolvedValue(undefined)
    const {result} = renderHook(() => useIntentPrefetch(prefetch))

    act(() => {
      result.current.startPrefetch('a')
      result.current.startPrefetch('a')
    })
    act(() => vi.advanceTimersByTime(INTENT_PREFETCH_DELAY))

    expect(prefetch).toHaveBeenCalledOnce()
  })

  it('cancels a pending prefetch when intent ends', () => {
    const prefetch = vi.fn().mockResolvedValue(undefined)
    const {result} = renderHook(() => useIntentPrefetch(prefetch))

    act(() => {
      result.current.startPrefetch('a')
      result.current.startPrefetch('b')
      result.current.cancelPrefetch('a')
    })
    act(() => vi.advanceTimersByTime(INTENT_PREFETCH_DELAY))

    expect(prefetch).toHaveBeenCalledExactlyOnceWith('b')
  })

  it('ignores missing keys', () => {
    const prefetch = vi.fn().mockResolvedValue(undefined)
    const {result} = renderHook(() => useIntentPrefetch(prefetch))

    act(() => {
      result.current.startPrefetch(undefined)
      result.current.cancelPrefetch(undefined)
    })
    act(() => vi.advanceTimersByTime(INTENT_PREFETCH_DELAY))

    expect(prefetch).not.toHaveBeenCalled()
  })

  it('drops pending prefetches when the prefetch target changes', () => {
    const first = vi.fn().mockResolvedValue(undefined)
    const second = vi.fn().mockResolvedValue(undefined)
    const {result, rerender} = renderHook(
      ({prefetch}) => useIntentPrefetch(prefetch),
      {initialProps: {prefetch: first}},
    )

    act(() => result.current.startPrefetch('a'))
    rerender({prefetch: second})
    act(() => vi.advanceTimersByTime(INTENT_PREFETCH_DELAY))

    expect(first).not.toHaveBeenCalled()
    expect(second).not.toHaveBeenCalled()
  })

  it('drops pending prefetches on unmount', () => {
    const prefetch = vi.fn().mockResolvedValue(undefined)
    const {result, unmount} = renderHook(() => useIntentPrefetch(prefetch))

    act(() => result.current.startPrefetch('a'))
    unmount()
    act(() => vi.advanceTimersByTime(INTENT_PREFETCH_DELAY))

    expect(prefetch).not.toHaveBeenCalled()
  })

  it('swallows prefetch failures', async () => {
    const prefetch = vi.fn().mockRejectedValue(new Error('offline'))
    const {result} = renderHook(() => useIntentPrefetch(prefetch))

    act(() => result.current.startPrefetch('a'))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(INTENT_PREFETCH_DELAY)
    })

    expect(prefetch).toHaveBeenCalledOnce()
  })
})
