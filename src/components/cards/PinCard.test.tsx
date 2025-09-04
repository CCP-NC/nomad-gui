import {Button} from '@mui/material'
import {fireEvent, render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import PinCard, {InfoCardProps} from './PinCard'

describe('PinCard', () => {
  const defaultProps: InfoCardProps = {
    title: 'Test Title',
    description: 'Test Description',
  }

  it('renders with minimal props', () => {
    render(<PinCard {...defaultProps} />)

    expect(screen.getByText('Test Title')).toBeInTheDocument()
    expect(screen.getByText('Test Description')).toBeInTheDocument()
  })

  it('renders with all props provided', () => {
    const avatar = <div data-testid='avatar'>Avatar</div>
    const actions = <Button>Action</Button>
    const onClick = vi.fn()

    render(
      <PinCard
        title='Full Title'
        subheader='Subheader'
        avatar={avatar}
        description='Full Description'
        onClick={onClick}
        height='300px'
        actions={actions}
      />,
    )

    expect(screen.getByText('Full Title')).toBeInTheDocument()
    expect(screen.getByText('Subheader')).toBeInTheDocument()
    expect(screen.getByTestId('avatar')).toBeInTheDocument()
    expect(screen.getByText('Full Description')).toBeInTheDocument()
    expect(screen.getByText('Action')).toBeInTheDocument()
  })

  it('handles click events when onClick is provided', () => {
    const onClick = vi.fn()
    render(<PinCard {...defaultProps} onClick={onClick} />)

    const cardActionArea = screen.getByRole('button')
    fireEvent.click(cardActionArea)

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('disables CardActionArea when no onClick is provided', () => {
    render(<PinCard {...defaultProps} />)

    const cardActionArea = screen.getByRole('button')
    expect(cardActionArea).toBeDisabled()
  })

  it('does not render actions when actions prop is not provided', () => {
    render(<PinCard {...defaultProps} />)

    expect(screen.queryByTestId('card-actions')).not.toBeInTheDocument()
  })

  it('renders multiple actions', () => {
    const actions = [
      <Button key='1'>Action 1</Button>,
      <Button key='2'>Action 2</Button>,
    ]

    render(<PinCard {...defaultProps} actions={actions} />)

    expect(screen.queryByTestId('card-actions')).toBeInTheDocument()
    expect(screen.getByText('Action 1')).toBeInTheDocument()
    expect(screen.getByText('Action 2')).toBeInTheDocument()
  })

  it('applies height prop to CardActionArea', () => {
    render(<PinCard {...defaultProps} height='400px' />)

    const cardActionArea = screen.getByRole('button')
    expect(cardActionArea).toHaveStyle({height: '400px'})
  })

  it('renders without title', () => {
    render(<PinCard description='Only description' />)

    expect(screen.getByText('Only description')).toBeInTheDocument()
    expect(screen.queryByText('Test Title')).not.toBeInTheDocument()
  })

  it('renders without description', () => {
    render(<PinCard title='Only title' />)

    expect(screen.getByText('Only title')).toBeInTheDocument()
    expect(screen.queryByText('Test Description')).not.toBeInTheDocument()
  })
})
