import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import ConfirmDialogTitle from './ConfirmDialogTitle'

describe('ConfirmDialogTitle', () => {
  it('renders the title', () => {
    render(
      <ConfirmDialogTitle
        title='My Title'
        subtitle='My Subtitle'
        step={1}
        nSteps={3}
      />,
    )
    expect(screen.getByText('My Title')).toBeInTheDocument()
  })

  it('renders the subtitle', () => {
    render(
      <ConfirmDialogTitle
        title='My Title'
        subtitle='My Subtitle'
        step={1}
        nSteps={3}
      />,
    )
    expect(screen.getByText('My Subtitle')).toBeInTheDocument()
  })

  it('renders the step progress indicator', () => {
    render(
      <ConfirmDialogTitle
        title='My Title'
        subtitle='My Subtitle'
        step={2}
        nSteps={5}
      />,
    )
    expect(screen.getByText('Step 2 of 5')).toBeInTheDocument()
  })

  it('updates when step changes', () => {
    const {rerender} = render(
      <ConfirmDialogTitle
        title='My Title'
        subtitle='My Subtitle'
        step={1}
        nSteps={3}
      />,
    )
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument()

    rerender(
      <ConfirmDialogTitle
        title='My Title'
        subtitle='My Subtitle'
        step={2}
        nSteps={3}
      />,
    )
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument()
  })

  it('does not render step indicator when step and nSteps are omitted', () => {
    render(
      <ConfirmDialogTitle title='My Title' subtitle='My Subtitle' />,
    )
    expect(screen.queryByText(/Step/)).not.toBeInTheDocument()
  })
})
