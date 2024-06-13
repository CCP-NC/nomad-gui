import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import Text from './Text'

describe('Text', () => {
  it('renders', () => {
    render(<Text value='value' />)
    expect(screen.getByText('value')).toBeInTheDocument()
  })
  it('renders with error', async () => {
    render(<Text value='value' error />)
    expect(screen.getByText('value')).toHaveStyle('color: rgb(211, 47, 47)')
  })
  it('allows to change the value', async () => {
    const handleChange = vi.fn()
    render(<Text editable value='value' onChange={handleChange} />)
    const input = screen.getByDisplayValue('value')
    await userEvent.type(input, '+')
    expect(handleChange).toHaveBeenCalledWith('value+')
  })
})
