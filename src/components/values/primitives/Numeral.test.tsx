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
  ])('displays %s', (description, options, expectedValue) => {
    render(
      <Numeral
        value={102103.104}
        options={options as Intl.NumberFormatOptions}
      />,
    )
    expect(screen.getByText(expectedValue)).toBeInTheDocument()
  })
  it.each([
    ['only unit', 'm', undefined, '1'],
    ['display unit equals unit', 'm', 'm', '1'],
    ['different display unit', 'm', 'cm', '100'],
  ])('displays with %s', (description, unit, displayUnit, result) => {
    render(<Numeral value={1} unit={unit} displayUnit={displayUnit} />)
    expect(screen.getByText(result)).toBeInTheDocument()
  })
  it('allows to change the value', async () => {
    const handleChange = vi.fn()
    render(<Numeral editable value={12} onChange={handleChange} />)
    const input = screen.getByDisplayValue('12')
    await userEvent.type(input, '3{enter}')
    expect(handleChange).toHaveBeenCalledWith(123)
  })
  it.each([
    ['standard', 1e6, '1000000'],
    ['scientifc', 1e13, '1E13'],
  ])('it formats edtiable value', (description, value, result) => {
    render(<Numeral editable value={value} />)
    expect(screen.getByDisplayValue(result)).toBeInTheDocument()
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
    await userEvent.type(input, 'E{enter}')
    expect(handleChange).not.toHaveBeenCalled()
    expect(handleError).toHaveBeenCalled()

    await userEvent.type(input, '10{enter}')
    expect(handleChange).toHaveBeenCalledWith(12e10)
    expect(handleError).toHaveBeenLastCalledWith(undefined)

    await userEvent.type(
      input,
      '{backspace}{backspace}{backspace}{backspace}{backspace}{enter}',
    )
    expect(handleChange).toHaveBeenCalledWith(undefined)
    expect(handleError).toHaveBeenCalledWith(undefined)
  })
  it('allows undefined as value', () => {
    render(<Numeral editable value={undefined} />)
    expect(screen.getByDisplayValue('')).toBeInTheDocument()
  })
  it('allows to edit to undefined value', async () => {
    const handleChange = vi.fn()
    render(<Numeral editable value={1} onChange={handleChange} />)
    const input = screen.getByDisplayValue('1') as HTMLInputElement
    await userEvent.type(input, '{backspace}{enter}')
    expect(handleChange).toHaveBeenCalledWith(undefined)
  })
  it.each([
    ['no unit', '', true, 1],
    ['same unit locked', 'm', true, 1],
    ['other unit locked', 'cm', true, 0.01],
    ['same unit unlocked', 'm', false, 1],
    ['other unit unlocked', 'cm', false, 0.01],
    ['wrong unit', 'xx', true, 'error'],
  ])(
    'allows to enter a value with %s',
    async (description, input, displayUnitLocked, result) => {
      const handleChange = vi.fn()
      const handleError = vi.fn()
      const handleDisplayUnitChange = vi.fn()
      render(
        <Numeral
          editable
          onDisplayUnitChange={handleDisplayUnitChange}
          displayUnitLocked={displayUnitLocked}
          onError={handleError}
          value={1}
          unit='m'
          onChange={handleChange}
        />,
      )
      const inputElement = screen.getByDisplayValue(1) as HTMLInputElement
      await userEvent.type(inputElement, `${input}{enter}`)
      if (result !== 'error') {
        expect(screen.getByDisplayValue('1')).toBeInTheDocument()
      }
      if (result === 'error') {
        expect(handleError).toHaveBeenCalledWith('Unit "xx" not found.')
        expect(handleChange).not.toHaveBeenCalled()
      } else if (input !== '') {
        expect(handleError).toHaveBeenCalledWith(undefined)
        expect(handleChange).toHaveBeenCalledWith(result)
      }
      if (displayUnitLocked) {
        expect(handleDisplayUnitChange).not.toHaveBeenCalled()
      } else {
        expect(handleDisplayUnitChange).toHaveBeenCalledWith(input)
      }
    },
  )
})
