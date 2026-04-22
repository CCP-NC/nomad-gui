import {render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import ActionNewButton from './ActionNewButton'

vi.mock('./CreateActionButton', () => ({
  default: ({buttonLabel}: {buttonLabel?: string}) => (
    <button type='button'>{buttonLabel}</button>
  ),
}))

describe('ActionNewButton', () => {
  it('should render the button', () => {
    render(<ActionNewButton />)
    expect(
      screen.getByRole('button', {name: /run action/i}),
    ).toBeInTheDocument()
  })
})
