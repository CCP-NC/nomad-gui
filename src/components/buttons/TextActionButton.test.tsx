import {fireEvent, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {render} from '../../utils/test.helper'
import TextActionButton from './TextActionButton'

describe('TextActionButton', () => {
  it('should render its children as a button', () => {
    render(<TextActionButton>Clear all</TextActionButton>)

    expect(screen.getByRole('button', {name: 'Clear all'})).toBeInTheDocument()
  })

  it('should call onClick when clicked', async () => {
    const onClick = vi.fn()
    render(<TextActionButton onClick={onClick}>Clear all</TextActionButton>)

    await userEvent.click(screen.getByRole('button', {name: 'Clear all'}))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('should not call onClick while disabled', () => {
    const onClick = vi.fn()
    render(
      <TextActionButton disabled onClick={onClick}>
        Clear all
      </TextActionButton>,
    )

    const button = screen.getByRole('button', {name: 'Clear all'})
    expect(button).toBeDisabled()

    // `userEvent` refuses to click a disabled button, so the event is
    // dispatched directly to check that the handler stays silent.
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('should use the given aria-label as the accessible name', () => {
    render(
      <TextActionButton aria-label='Clear all pinned items'>
        Clear all
      </TextActionButton>,
    )

    expect(
      screen.getByRole('button', {name: 'Clear all pinned items'}),
    ).toBeInTheDocument()
  })

  it('should apply custom sx styles', () => {
    render(
      <TextActionButton sx={{marginTop: '8px'}}>Clear all</TextActionButton>,
    )

    expect(screen.getByRole('button', {name: 'Clear all'})).toHaveStyle({
      marginTop: '8px',
    })
  })
})
