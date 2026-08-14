import {act, renderHook} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import useCopyToClipboard from './useCopyToClipboard'

function mockClipboard(writeText: ReturnType<typeof vi.fn>) {
  Object.assign(window.navigator, {
    clipboard: {writeText},
  })
}

describe('useCopyToClipboard', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('sets copied and calls writeText on success', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    mockClipboard(writeText)

    const {result} = renderHook(() => useCopyToClipboard())

    let success = false
    await act(async () => {
      success = await result.current.copy('hello')
    })

    expect(success).toBe(true)
    expect(writeText).toHaveBeenCalledWith('hello')
    expect(result.current.copied).toBe(true)
  })

  it('leaves copied false when writeText is rejected', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    mockClipboard(writeText)

    const {result} = renderHook(() => useCopyToClipboard())

    let success = true
    await act(async () => {
      success = await result.current.copy('hello')
    })

    expect(success).toBe(false)
    expect(result.current.copied).toBe(false)
  })

  it('does not clear copied early when a second copy happens before the first timeout', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    mockClipboard(writeText)

    const {result} = renderHook(() => useCopyToClipboard({resetDelayMs: 1000}))

    await act(async () => {
      await result.current.copy('one')
    })
    expect(result.current.copied).toBe(true)

    await act(async () => {
      vi.advanceTimersByTime(600)
    })
    expect(result.current.copied).toBe(true)

    await act(async () => {
      await result.current.copy('two')
    })
    expect(result.current.copied).toBe(true)

    await act(async () => {
      vi.advanceTimersByTime(600)
    })
    expect(result.current.copied).toBe(true)

    await act(async () => {
      vi.advanceTimersByTime(400)
    })
    expect(result.current.copied).toBe(false)
  })

  it('does not update state after unmount', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    mockClipboard(writeText)

    const {result, unmount} = renderHook(() =>
      useCopyToClipboard({resetDelayMs: 1000}),
    )

    await act(async () => {
      await result.current.copy('hello')
    })
    expect(result.current.copied).toBe(true)

    unmount()

    await act(async () => {
      vi.runAllTimers()
    })
  })
})
