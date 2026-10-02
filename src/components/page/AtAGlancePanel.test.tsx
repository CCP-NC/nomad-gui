import {fireEvent, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {mockCanHover} from '../../utils/test.helper'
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
    Object.assign(window.navigator, {clipboard: {writeText}})
  })

  afterEach(() => {
    window.matchMedia = originalMatchMedia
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
