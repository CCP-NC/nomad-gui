import {act, renderHook} from '@testing-library/react'

import {useDismissableTooltip} from './useDismissableTooltip'

describe('useDismissableTooltip', () => {
  it('opens and closes with the tooltip callbacks', () => {
    const {result} = renderHook(() => useDismissableTooltip())

    expect(result.current.tooltipProps.open).toBe(false)
    act(() => result.current.tooltipProps.onOpen())
    expect(result.current.tooltipProps.open).toBe(true)
    act(() => result.current.tooltipProps.onClose())
    expect(result.current.tooltipProps.open).toBe(false)
  })

  it('closes on a pointer press, without an exit transition', () => {
    const {result} = renderHook(() => useDismissableTooltip())

    act(() => result.current.tooltipProps.onOpen())
    expect(result.current.tooltipProps.slotProps.popper.transition).toBe(true)

    act(() => result.current.anchorProps.onPointerDown())
    expect(result.current.tooltipProps.open).toBe(false)
    // The popper has to go in the same commit: an exit transition would
    // outlive the navigation that the press triggers.
    expect(result.current.tooltipProps.slotProps.popper.transition).toBe(false)
  })

  it('keeps the exit transition when the pointer merely leaves', () => {
    const {result} = renderHook(() => useDismissableTooltip())

    act(() => result.current.tooltipProps.onOpen())
    act(() => result.current.tooltipProps.onClose())
    expect(result.current.tooltipProps.open).toBe(false)
    expect(result.current.tooltipProps.slotProps.popper.transition).toBe(true)
  })

  it('ignores an open that arrives after a pointer press', () => {
    const {result} = renderHook(() => useDismissableTooltip())

    act(() => result.current.anchorProps.onPointerDown())
    // A still-pending enterDelay timer firing after the press.
    act(() => result.current.tooltipProps.onOpen())
    expect(result.current.tooltipProps.open).toBe(false)
  })

  it('opens again once the pointer re-enters the anchor', () => {
    const {result} = renderHook(() => useDismissableTooltip())

    act(() => result.current.anchorProps.onPointerDown())
    act(() => result.current.anchorProps.onPointerEnter())
    act(() => result.current.tooltipProps.onOpen())
    expect(result.current.tooltipProps.open).toBe(true)
    // Never open without the transition props the popper needs to show.
    expect(result.current.tooltipProps.slotProps.popper.transition).toBe(true)
  })
})
