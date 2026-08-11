import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {render} from '../../utils/test.helper'
import ShowMoreButton from './ShowMoreButton'

describe('ShowMoreButton', () => {
  it('should show the default collapsed label', () => {
    render(<ShowMoreButton expanded={false} onToggle={vi.fn()} />)

    expect(screen.getByRole('button', {name: 'Show more'})).toBeInTheDocument()
  })

  it('should show the default expanded label', () => {
    render(<ShowMoreButton expanded onToggle={vi.fn()} />)

    expect(screen.getByRole('button', {name: 'Show less'})).toBeInTheDocument()
  })

  it.each([
    [false, 'View all'],
    [true, 'View less'],
  ])('should show custom labels when expanded is %s', (expanded, label) => {
    render(
      <ShowMoreButton
        expanded={expanded}
        expandedLabel='View less'
        label='View all'
        onToggle={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', {name: label})).toBeInTheDocument()
  })

  it.each([
    [false, true],
    [true, false],
  ])(
    'should call onToggle with the negated state when expanded is %s',
    async (expanded, next) => {
      const onToggle = vi.fn()
      render(<ShowMoreButton expanded={expanded} onToggle={onToggle} />)

      await userEvent.click(screen.getByRole('button'))

      expect(onToggle).toHaveBeenCalledTimes(1)
      expect(onToggle).toHaveBeenCalledWith(next)
    },
  )

  it('should apply custom sx styles', () => {
    render(
      <ShowMoreButton
        expanded={false}
        onToggle={vi.fn()}
        sx={{marginTop: '8px'}}
      />,
    )

    expect(screen.getByRole('button', {name: 'Show more'})).toHaveStyle({
      marginTop: '8px',
    })
  })
})
