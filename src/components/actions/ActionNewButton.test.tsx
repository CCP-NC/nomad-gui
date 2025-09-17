import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import ActionNewButton from './ActionNewButton'

const mockNavigate = vi.fn()

vi.mock('../../components/routing/useRoute', () => ({
  default: () => ({
    navigate: mockNavigate,
  }),
}))

describe('ActionNewButton', () => {
  it('should render the button', () => {
    render(<ActionNewButton />)
    expect(
      screen.getByRole('button', {name: /new action/i}),
    ).toBeInTheDocument()
  })

  it('should call navigate when the button is clicked', async () => {
    render(<ActionNewButton />)
    await userEvent.click(screen.getByRole('button', {name: /new action/i}))
    expect(mockNavigate).toHaveBeenCalledWith({path: 'new'})
  })
})
