import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it} from 'vitest'

import {render} from '../../utils/test.helper'
import HelpButton from './HelpButton'

describe('HelpButton', () => {
  it('opens markdown text in a dialog', async () => {
    render(<HelpButton text='Hello **world**' />)

    await userEvent.click(screen.getByRole('button'))

    expect(screen.getByRole('dialog', {name: 'Help'})).toBeInTheDocument()
    expect(screen.getByText('world')).toBeInTheDocument()
  })

  it('renders content and ignores text when both are set', async () => {
    render(
      <HelpButton
        text='Markdown that should be ignored'
        content={<p>Custom content</p>}
      />,
    )

    await userEvent.click(screen.getByRole('button'))

    expect(screen.getByText('Custom content')).toBeInTheDocument()
    expect(
      screen.queryByText('Markdown that should be ignored'),
    ).not.toBeInTheDocument()
  })

  it('uses the default heading Help', async () => {
    render(<HelpButton text='Body' />)

    await userEvent.click(screen.getByRole('button'))

    expect(screen.getByRole('dialog', {name: 'Help'})).toBeInTheDocument()
  })

  it('uses a custom heading', async () => {
    render(<HelpButton heading='Search bar help' text='Body' />)

    await userEvent.click(screen.getByRole('button'))

    expect(
      screen.getByRole('dialog', {name: 'Search bar help'}),
    ).toBeInTheDocument()
  })
})
