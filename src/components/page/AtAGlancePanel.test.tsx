import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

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
