import {act, fireEvent, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {useEffect} from 'react'
import {vi} from 'vitest'

import Numeral from '../primitives/Numeral'
import PrimitiveProps from '../primitives/PrimitiveProps'
import Text from '../primitives/Text'
import Unit from '../utils/Unit'
import useProps from '../utils/useProps'
import Value from './Value'
import {TestContainer, TestError} from './testComponents.helper'

describe('Value', () => {
  it('renders non editable', () => {
    render(
      <Value value={'value'}>
        <Text />
      </Value>,
    )
    expect(screen.getByText('value')).toBeInTheDocument()
  })
  it('renders placeholder without value', () => {
    render(
      <Value placeholder='placeholder'>
        <Text />
      </Value>,
    )
    expect(screen.getByText('placeholder')).toBeInTheDocument()
  })
  it('renders not placeholder with value', () => {
    render(
      <Value value='value' placeholder='placeholder'>
        <Text />
      </Value>,
    )
    expect(screen.queryByText('placeholder')).not.toBeInTheDocument()
  })
  it('renders all control elements', () => {
    render(
      <Value label='Label' helperText='Helper text' error value='value'>
        <Text />
      </Value>,
    )

    expect(screen.getByText('value'))
    expect(screen.getByText('Label')).toHaveClass('Mui-error')
    expect(screen.getByText('Helper text')).toHaveClass('Mui-error')
  })
  it('allows to change the value', async () => {
    const handleChange = vi.fn()
    render(
      <Value
        value='value'
        onChange={handleChange}
        editable
        placeholder='placeholder'
      >
        <Text />
      </Value>,
    )
    const input = screen.getByDisplayValue('value')
    await userEvent.type(input, '+{enter}')
    expect(handleChange).toHaveBeenCalledWith('value+')
  })
  it('it shows error from internal validation', async () => {
    function RaisesError(props: PrimitiveProps<string>) {
      const {onError, value} = useProps(props)
      useEffect(() => {
        onError('error')
      })
      return value
    }
    render(
      <Value label='Label' value='value'>
        <RaisesError />
      </Value>,
    )
    expect(screen.getByText('Label')).toHaveClass('Mui-error')
    expect(screen.getByText('error')).toHaveClass('Mui-error')
  })
  it.each([
    ['same unit locked', 'm', true, '1', 1],
    ['other unit locked', 'cm', true, '0.01', 0.01],
    ['same unit unlocked', 'm', false, '1', 1],
    ['other unit unlocked', 'cm', false, '1', 0.01],
    ['same unit no locked state', 'm', undefined, '1', 1],
    ['other unit no locked state', 'cm', undefined, '0.01', 0.01],
  ])(
    'manages display unit from Numeral with %s',
    async (description, input, displayUnitLocked, output, result) => {
      const handleChange = vi.fn()
      const handleError = vi.fn()
      const handleDisplayUnitChange = vi.fn()

      render(
        <TestContainer value={1} onChange={handleChange}>
          <Value
            editable
            onDisplayUnitChange={handleDisplayUnitChange}
            displayUnitLocked={displayUnitLocked}
            onError={handleError}
            unit='m'
          >
            <Numeral />
          </Value>
        </TestContainer>,
      )

      const inputElement = screen.getByDisplayValue(1) as HTMLInputElement
      await userEvent.type(inputElement, `${input}{enter}`)
      expect(screen.getByDisplayValue(output)).toBeInTheDocument()
      expect(handleError).not.toHaveBeenCalled()
      if (result !== 1) {
        expect(handleChange).toHaveBeenCalledWith(result)
      } else {
        expect(handleChange).not.toHaveBeenCalled()
      }
      if (displayUnitLocked) {
        expect(handleDisplayUnitChange).not.toHaveBeenCalled()
      } else {
        if (input === 'm' || displayUnitLocked === undefined) {
          expect(handleDisplayUnitChange).not.toHaveBeenCalled()
        } else {
          expect(handleDisplayUnitChange).toHaveBeenCalledWith(input)
        }
      }
    },
  )
  it.each([
    ['unit locked', true],
    ['unit unlocked', false],
    ['unit no locked state', undefined],
  ])(
    'manages display unit from Unit with %s',
    async (description, displayUnitLocked) => {
      const handleChange = vi.fn()
      const handleError = vi.fn()
      const handleDisplayUnitChange = vi.fn()

      render(
        <TestContainer value={1} onChange={handleChange}>
          <Value
            editable
            onDisplayUnitChange={handleDisplayUnitChange}
            displayUnitLocked={displayUnitLocked}
            onError={handleError}
            unit='m'
          >
            <Unit />
          </Value>
        </TestContainer>,
      )
      const inputElement = screen.getByDisplayValue('m') as HTMLInputElement
      await userEvent.type(inputElement, `{backspace}cm{enter}`)
      expect(handleError).not.toHaveBeenCalled()
      if (displayUnitLocked === false) {
        expect(handleChange).toHaveBeenCalledWith(0.01)
      } else {
        expect(handleChange).not.toHaveBeenCalled()
      }

      expect(handleDisplayUnitChange).toHaveBeenCalledWith('cm')
    },
  )
  it('manages displayUnitLocked from Unit', async () => {
    const handleDisplayUnitLockedChange = vi.fn()

    render(
      <Value
        editable
        onDisplayUnitLockedChange={handleDisplayUnitLockedChange}
        displayUnitLocked={false}
        value={1}
        unit='m'
      >
        <Unit />
      </Value>,
    )

    const button = screen.getByRole('button')
    await userEvent.click(button)
    expect(handleDisplayUnitLockedChange).toHaveBeenCalledWith(true)
  })
  it('shows errors', async () => {
    render(<Value editable renderValue={() => <TestError />} label='Label' />)
    expect(screen.getByText('Label')).toHaveClass('Mui-error')
    expect(screen.getByText('error')).toHaveClass('Mui-error')
  })
  it('shows focus with label color', async () => {
    render(
      <Value
        editable
        value={1}
        unit={'m'}
        renderValue={() => (
          <>
            <Numeral />
            <Unit />
          </>
        )}
        label='Label'
      />,
    )
    const label = screen.getByText('Label')
    const numeral = screen.getByDisplayValue(1)
    const unit = screen.getByDisplayValue('m')
    expect(label).not.toHaveClass('Mui-focused')
    act(() => fireEvent.focus(numeral))
    expect(label).toHaveClass('Mui-focused')
    act(() => fireEvent.blur(numeral))
    expect(label).not.toHaveClass('Mui-focused')
    act(() => fireEvent.focus(unit))
    expect(label).toHaveClass('Mui-focused')
    act(() => fireEvent.blur(unit))
    expect(label).not.toHaveClass('Mui-focused')
  })
})
