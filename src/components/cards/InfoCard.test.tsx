import {Button} from '@mui/material'
import {fireEvent, render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import InfoCard, {InfoCardProps} from './InfoCard'

describe('InfoCard', () => {
  const defaultProps: InfoCardProps = {
    title: 'Test Title',
    description: 'Test Description',
  }

  it('renders with minimal props', () => {
    render(<InfoCard {...defaultProps} />)

    expect(screen.getByText('Test Title')).toBeInTheDocument()
    expect(screen.getByText('Test Description')).toBeInTheDocument()
  })

  it('renders with all props provided', () => {
    const avatar = <div data-testid='avatar'>Avatar</div>
    const actions = <Button>Action</Button>
    const onClick = vi.fn()

    render(
      <InfoCard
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
    render(<InfoCard {...defaultProps} onClick={onClick} />)

    const cardActionArea = screen.getByRole('button')
    fireEvent.click(cardActionArea)

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('disables CardActionArea when no onClick is provided', () => {
    render(<InfoCard {...defaultProps} />)

    const cardActionArea = screen.getByRole('button')
    expect(cardActionArea).toBeDisabled()
  })

  it('applies height prop to CardActionArea', () => {
    render(<InfoCard {...defaultProps} height='400px' />)

    const cardActionArea = screen.getByRole('button')
    expect(cardActionArea).toHaveStyle({height: '400px'})
  })

  it('renders without title', () => {
    render(<InfoCard description='Only description' />)

    expect(screen.getByText('Only description')).toBeInTheDocument()
    expect(screen.queryByText('Test Title')).not.toBeInTheDocument()
  })

  it('renders without description', () => {
    render(<InfoCard title='Only title' />)

    expect(screen.getByText('Only title')).toBeInTheDocument()
    expect(screen.queryByText('Test Description')).not.toBeInTheDocument()
  })

  describe('Size prop functionality', () => {
    it('defaults to large size when size prop is not provided', () => {
      render(<InfoCard {...defaultProps} />)

      expect(screen.getByText('Test Description')).toBeInTheDocument()
    })

    it('renders in large size with description visible', () => {
      render(<InfoCard {...defaultProps} size='lg' />)

      expect(screen.getByText('Test Description')).toBeInTheDocument()
    })

    it('renders in small size with no description', () => {
      render(<InfoCard {...defaultProps} size='sm' />)

      expect(screen.getByText('Test Title')).toBeInTheDocument()
      expect(screen.queryByText('Test Description')).not.toBeInTheDocument()
    })

    it('does not show actions menu button in small size when no actions provided', () => {
      render(<InfoCard {...defaultProps} size='sm' />)

      expect(screen.queryByTestId('card-action')).not.toBeInTheDocument()
    })

    it('shows actions menu button in small size when actions are provided', () => {
      const actions = <Button>Action</Button>
      render(<InfoCard {...defaultProps} size='sm' actions={actions} />)

      expect(screen.getByTestId('card-action')).toBeInTheDocument()
      expect(screen.queryByTestId('card-actions')).not.toBeInTheDocument()
    })

    it('shows card-actions in large size when actions are provided', () => {
      const actions = <Button>Action</Button>
      render(<InfoCard {...defaultProps} size='lg' actions={actions} />)

      expect(screen.getByTestId('card-actions')).toBeInTheDocument()
      expect(screen.queryByTestId('card-action')).not.toBeInTheDocument()
    })
  })

  describe('Action menu functionality', () => {
    it('does not render actions when actions prop is not provided', () => {
      render(<InfoCard {...defaultProps} />)

      expect(screen.queryByTestId('card-actions')).not.toBeInTheDocument()
    })

    it('renders multiple actions', () => {
      const actions = [
        <Button key='1'>Action 1</Button>,
        <Button key='2'>Action 2</Button>,
      ]

      render(<InfoCard {...defaultProps} actions={actions} />)

      expect(screen.queryByTestId('card-actions')).toBeInTheDocument()
      expect(screen.getByText('Action 1')).toBeInTheDocument()
      expect(screen.getByText('Action 2')).toBeInTheDocument()
    })

    it('renders more button in menu for small size', () => {
      const actions = [
        <Button key='1'>Action 1</Button>,
        <Button key='2'>Action 2</Button>,
      ]
      render(<InfoCard {...defaultProps} size='sm' actions={actions} />)

      const moreButton = screen.getByTestId('card-action')
      fireEvent.click(moreButton)

      expect(screen.getByText('Action 1')).toBeInTheDocument()
      expect(screen.getByText('Action 2')).toBeInTheDocument()
    })

    it('do not call InfoCard onClick when menu button is clicked', () => {
      const onClick = vi.fn()
      const actions = <Button>Action 1</Button>
      render(
        <InfoCard
          {...defaultProps}
          size='sm'
          actions={actions}
          onClick={onClick}
        />,
      )

      const moreButton = screen.getByTestId('card-action')
      fireEvent.click(moreButton)

      expect(onClick).not.toHaveBeenCalled()
    })

    it('call item onClick when menu item is clicked', () => {
      const onClick = vi.fn()
      const actions = <Button onClick={onClick}>Action 1</Button>
      render(<InfoCard {...defaultProps} size='sm' actions={actions} />)

      const moreButton = screen.getByTestId('card-action')
      fireEvent.click(moreButton)

      const menuItem = screen.getByText('Action 1')
      fireEvent.click(menuItem)

      expect(onClick).toHaveBeenCalled()
    })
  })
})
