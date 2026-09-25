import {fireEvent, render, screen} from '@testing-library/react'
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {polyfillPointerEvent} from '../utils/test.helper'
import useLongPress from './useLongPress'

function Pressable({
  onLongPress,
  onClick,
}: {
  onLongPress: () => void
  onClick?: () => void
}) {
  const handlers = useLongPress(onLongPress)
  return (
    <button {...handlers} onClick={onClick}>
      press
    </button>
  )
}

describe('useLongPress', () => {
  beforeAll(() => {
    polyfillPointerEvent()
  })

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('fires after the press was held', () => {
    const onLongPress = vi.fn()
    render(<Pressable onLongPress={onLongPress} />)
    const button = screen.getByText('press')
    fireEvent.pointerDown(button, {pointerType: 'touch'})
    vi.advanceTimersByTime(400)
    expect(onLongPress).not.toHaveBeenCalled()
    vi.advanceTimersByTime(100)
    expect(onLongPress).toHaveBeenCalledTimes(1)
  })

  it('cancels when released early', () => {
    const onLongPress = vi.fn()
    render(<Pressable onLongPress={onLongPress} />)
    const button = screen.getByText('press')
    fireEvent.pointerDown(button, {pointerType: 'touch'})
    vi.advanceTimersByTime(300)
    fireEvent.pointerUp(button, {pointerType: 'touch'})
    vi.advanceTimersByTime(500)
    expect(onLongPress).not.toHaveBeenCalled()
  })

  it('cancels when the pointer moves, e.g. to scroll', () => {
    const onLongPress = vi.fn()
    render(<Pressable onLongPress={onLongPress} />)
    const button = screen.getByText('press')
    fireEvent.pointerDown(button, {
      pointerType: 'touch',
      clientX: 0,
      clientY: 0,
    })
    fireEvent.pointerMove(button, {
      pointerType: 'touch',
      clientX: 0,
      clientY: 5,
    })
    vi.advanceTimersByTime(200)
    fireEvent.pointerMove(button, {
      pointerType: 'touch',
      clientX: 0,
      clientY: 20,
    })
    vi.advanceTimersByTime(500)
    expect(onLongPress).not.toHaveBeenCalled()
  })

  it('ignores mouse input', () => {
    const onLongPress = vi.fn()
    render(<Pressable onLongPress={onLongPress} />)
    fireEvent.pointerDown(screen.getByText('press'), {pointerType: 'mouse'})
    vi.advanceTimersByTime(1000)
    expect(onLongPress).not.toHaveBeenCalled()
  })

  it('suppresses the click and context menu that follow a long press', () => {
    const onLongPress = vi.fn()
    const onClick = vi.fn()
    render(<Pressable onLongPress={onLongPress} onClick={onClick} />)
    const button = screen.getByText('press')
    fireEvent.pointerDown(button, {pointerType: 'touch'})
    vi.advanceTimersByTime(500)
    expect(fireEvent.contextMenu(button)).toBe(false)
    fireEvent.pointerUp(button, {pointerType: 'touch'})
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()

    // A following short tap clicks as usual.
    fireEvent.pointerDown(button, {pointerType: 'touch'})
    fireEvent.pointerUp(button, {pointerType: 'touch'})
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
