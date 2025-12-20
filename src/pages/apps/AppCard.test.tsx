import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {
  createMatchMedia,
  render,
  renderWithRouter,
  screen,
} from '../../utils/test.helper'
import AppCard, {AppCardProps} from './AppCard'

const defaultProps: AppCardProps = {
  app: {
    label: 'Test app',
    description: 'Test app description',
    readme: 'This is a readme.',
    path: 'test-app-path',
    category: 'Theory',
  },
  pinned: false,
}

describe('AppCard', async () => {
  it('renders all information correctly', async () => {
    await renderWithRouter(<AppCard {...defaultProps} />)
    screen.getByText('Test app')
    screen.getByText('Test app description')
  })
  it('disables about button if readme not available', async () => {
    render(
      <AppCard
        {...{...defaultProps, app: {...defaultProps.app, readme: undefined}}}
      />,
    )
    expect(screen.getByRole('button', {name: /about/i})).toBeDisabled()
  })
  it('opens/closes readme correctly', async () => {
    await renderWithRouter(<AppCard {...defaultProps} />)
    screen.getByText('Test app')
    const text = 'This is a readme.'
    await userEvent.click(screen.getByRole('button', {name: /about/i}))
    expect(screen.getByText(text)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', {name: /close/i}))
    expect(screen.queryByText(text)).not.toBeInTheDocument()
  })
  it('opens/close config correctly', async () => {
    await renderWithRouter(<AppCard {...defaultProps} />)
    screen.getByText('Test app')
    window.matchMedia = vi.fn(createMatchMedia(500))
    const text = '"test-app-path"'
    await userEvent.click(screen.getByRole('button', {name: /config/i}))
    expect(screen.getByText(text)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', {name: /close/i}))
    expect(screen.queryByText(text)).not.toBeInTheDocument()
  })
  it.each([
    [true, 'Unpin app'],
    [false, 'Pin app'],
  ])('handles pinning correctly', async (pinned, tooltip) => {
    const onPin = vi.fn()
    await renderWithRouter(
      <AppCard {...defaultProps} pinned={pinned} onPin={onPin} />,
    )
    screen.getByText('Test app')
    await userEvent.hover(screen.getByRole('button', {name: /pin/i}))
    const tip = await screen.findByRole('tooltip')
    expect(tip.textContent).toBe(tooltip)
    await userEvent.click(screen.getByRole('button', {name: /pin/i}))
    expect(onPin).toHaveBeenCalled()
  })
})
