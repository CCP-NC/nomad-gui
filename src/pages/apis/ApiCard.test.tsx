import {renderWithRouter, screen} from '../../utils/test.helper'
import ApiCard, {ApiCardProps} from './ApiCard'

const defaultProps: ApiCardProps = {
  api: {
    name: 'Test app',
    description: 'Test app description',
    prefix: 'test-app-path',
    id_url_safe: 'test-app-id',
  },
  pinned: false,
}

describe('ApiCard', () => {
  it('renders name and description', async () => {
    await renderWithRouter(<ApiCard {...defaultProps} />)
    expect(screen.getByText('Test app')).toBeInTheDocument()
    expect(screen.getByText('Test app description')).toBeInTheDocument()
  })

  it('renders all action buttons', async () => {
    await renderWithRouter(<ApiCard {...defaultProps} />)
    expect(screen.getByRole('button', {name: /pin/i})).toBeInTheDocument()
    expect(screen.getByRole('button', {name: /config/i})).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: /open in new tab/i}),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', {name: /view/i})).toBeInTheDocument()
  })
})
