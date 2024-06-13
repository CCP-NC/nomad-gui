import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import Numeral from './Numeral'

describe('Numeral', () => {
  it.each([
    ['standard', {notation: 'standard'}, '102,103.104'],
    [
      'scientific',
      {notation: 'scientific', maximumSignificantDigits: 6},
      '1.02103E5',
    ],
    ['compact', {notation: 'compact'}, '102K'],
    ['no options', undefined, '102,103.104'],
  ])('renders %s', (description, options, expectedValue) => {
    render(
      <Numeral
        value={102103.104}
        options={options as Intl.DateTimeFormatOptions}
      />,
    )
    expect(screen.getByText(expectedValue)).toBeInTheDocument()
  })
  it('allows to change the value', async () => {
    const handleChange = vi.fn()
    render(<Numeral editable value={12} onChange={handleChange} />)
    const input = screen.getByDisplayValue('12')
    await userEvent.type(input, '3')
    expect(handleChange).toHaveBeenCalledWith(123)
  })
  it('allows to edit invalid and undefined values', async () => {
    const handleChange = vi.fn()
    const handleError = vi.fn()
    render(
      <Numeral
        editable
        value={12}
        onChange={handleChange}
        onError={handleError}
      />,
    )
    const input = screen.getByDisplayValue('12') as HTMLInputElement
    await userEvent.type(input, 'E')
    expect(handleChange).not.toHaveBeenCalled()
    expect(handleError).toHaveBeenCalled()

    await userEvent.type(input, '10')
    expect(handleChange).toHaveBeenCalledWith(12e10)
    expect(handleError).toHaveBeenLastCalledWith(undefined)

    await userEvent.type(
      input,
      '{backspace}{backspace}{backspace}{backspace}{backspace}',
    )
    expect(handleChange).toHaveBeenCalledWith(undefined)
    expect(handleError).toHaveBeenCalledWith(undefined)
  })
  it('allows undefined as value', () => {
    render(<Numeral editable value={undefined} />)
    expect(screen.getByDisplayValue('')).toBeInTheDocument()
  })
})
