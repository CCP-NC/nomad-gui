import {act, fireEvent, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {mockCanHover, polyfillPointerEvent} from '../../utils/test.helper'
import AtAGlancePanel, {
  AtAGlanceDetailRow,
  AtAGlanceSectionHeader,
} from './AtAGlancePanel'

function PanelHarness() {
  return (
    <AtAGlancePanel>
      <AtAGlanceSectionHeader
        title='Statistics'
        action={<button type='button'>Edit statistics</button>}
      />
      <AtAGlanceDetailRow label='Entries' value={0} />
    </AtAGlancePanel>
  )
}

describe('AtAGlancePanel', () => {
  it('hides and restores details with shared controls', () => {
    render(<PanelHarness />)

    expect(screen.getByText('At a glance')).toBeInTheDocument()
    expect(screen.getByText('Statistics')).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: 'Edit statistics'}),
    ).toBeInTheDocument()
    expect(screen.getByText('Entries')).toBeInTheDocument()
    expect(screen.getByText('0')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', {name: 'Collapse details'}))
    expect(screen.queryByText('At a glance')).not.toBeInTheDocument()
    expect(screen.queryByText('Statistics')).not.toBeInTheDocument()
    expect(screen.queryByText('Entries')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', {name: 'Expand details'}))
    expect(screen.getByText('At a glance')).toBeInTheDocument()
    expect(screen.getByText('Statistics')).toBeInTheDocument()
    expect(screen.getByText('Entries')).toBeInTheDocument()
  })
})

describe('AtAGlanceDetailRow', () => {
  const originalMatchMedia = window.matchMedia
  let writeText: ReturnType<typeof vi.fn>

  beforeEach(() => {
    mockCanHover(true)
    writeText = vi.fn().mockImplementation(() => Promise.resolve())
    Object.defineProperty(window.navigator, 'clipboard', {
      configurable: true,
      value: {writeText},
    })
  })

  afterEach(() => {
    window.matchMedia = originalMatchMedia
    vi.useRealTimers()
  })

  it('copies the value of copyable rows on click', async () => {
    render(<AtAGlanceDetailRow label='Entry ID' value='abc123' copyable />)
    const value = screen.getByText('abc123')

    await userEvent.hover(value)
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'Click to copy',
    )

    fireEvent.click(value)
    expect(writeText).toHaveBeenCalledWith('abc123')
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Copied!')
  })

  it.each([
    [true, '{Enter}'],
    [true, ' '],
    [false, '{Enter}'],
    [false, ' '],
  ])('copies once with hover=%s and key=%s', async (canHover, key) => {
    mockCanHover(canHover)
    render(<AtAGlanceDetailRow label='Entry ID' value='abc123' copyable />)
    await userEvent.tab()
    expect(screen.getByRole('button', {name: 'Copy Entry ID'})).toHaveFocus()
    await userEvent.keyboard(key)

    expect(writeText).toHaveBeenCalledExactlyOnceWith('abc123')
  })

  it('copies on touch-device click activation and clears the confirmation', async () => {
    mockCanHover(false)
    vi.useFakeTimers()
    render(<AtAGlanceDetailRow label='Entry ID' value='abc123' copyable />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', {name: 'Copy Entry ID'}))
    })

    expect(writeText).toHaveBeenCalledExactlyOnceWith('abc123')
    expect(screen.getByRole('tooltip')).toHaveTextContent('Copied!')

    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    await act(async () => {
      vi.advanceTimersByTime(250)
    })
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('does not copy twice when a touch long press is followed by a click', async () => {
    mockCanHover(false)
    polyfillPointerEvent()
    vi.useFakeTimers()
    render(<AtAGlanceDetailRow label='Entry ID' value='abc123' copyable />)
    const button = screen.getByRole('button', {name: 'Copy Entry ID'})

    fireEvent.pointerDown(button, {pointerType: 'touch'})
    await act(async () => {
      vi.advanceTimersByTime(500)
    })
    fireEvent.pointerUp(button, {pointerType: 'touch'})
    fireEvent.click(button)

    expect(writeText).toHaveBeenCalledExactlyOnceWith('abc123')
  })

  it('renders and copies each value of a list', async () => {
    render(
      <AtAGlanceDetailRow
        label='Co-authors'
        value={['Alice', 'Bob']}
        copyable
      />,
    )

    expect(screen.getByText('Co-authors')).toBeInTheDocument()
    const buttons = screen.getAllByRole('button', {name: 'Copy Co-authors'})
    expect(buttons).toHaveLength(2)

    await userEvent.click(screen.getByText('Bob'))
    expect(writeText).toHaveBeenCalledExactlyOnceWith('Bob')
  })

  it.each([
    [
      'rows that are not copyable',
      <AtAGlanceDetailRow label='Entries' value={3} />,
      '3',
    ],
    [
      'the placeholder of missing values',
      <AtAGlanceDetailRow label='Entry ID' value='—' copyable />,
      '—',
    ],
  ])('does not copy or hint at copying %s', async (_, row, text) => {
    render(row)
    const value = screen.getByText(text)

    // Wait past the tooltip's enter delay.
    await userEvent.hover(value)
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()

    fireEvent.click(value)
    expect(writeText).not.toHaveBeenCalled()
  })
})
