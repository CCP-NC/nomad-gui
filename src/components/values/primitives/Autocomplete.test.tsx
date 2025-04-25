import {act, fireEvent, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import Autocomplete from './Autocomplete'

describe('Autocomplete', () => {
  const suggestions = ['Density', 'Viscosity', 'Thermal Conductivity']

  it('displays the provided value', async () => {
    await act(async () => {
      render(
        <Autocomplete
          values={suggestions}
          value='Density'
          label='Material Property'
          placeholder='Select a property'
          editable={true}
        />,
      )
    })
    expect(screen.getByDisplayValue('Density')).toBeInTheDocument()
  })

  it('displays placeholder when value is undefined', async () => {
    await act(async () => {
      render(
        <Autocomplete
          values={suggestions}
          value={undefined}
          label='Material Property'
          placeholder='Select a property'
          editable={true}
        />,
      )
    })
    expect(screen.getByPlaceholderText('Select a property')).toBeInTheDocument()
  })

  it('calls onChange when a suggestion is selected', async () => {
    const handleChange = vi.fn()
    await act(async () => {
      render(
        <Autocomplete
          values={suggestions}
          value='Density'
          label='Material Property'
          placeholder='Select a property'
          editable={true}
          onChange={handleChange}
        />,
      )
    })
    const input = screen.getByRole('combobox')
    await act(async () => {
      input.focus()
      await userEvent.type(input, 'Vis')
      fireEvent.keyDown(input, {key: 'ArrowDown', code: 'ArrowDown'})
      const options = await screen.findAllByRole('option')
      const viscosityOption = options.find((option) =>
        option.textContent?.toLowerCase().includes('viscosity'),
      )
      if (!viscosityOption) {
        throw new Error('Could not find option for "Viscosity"')
      }
      fireEvent.click(viscosityOption)
    })
    expect(handleChange).toHaveBeenCalledWith('Viscosity')
  })

  it('calls onError when an invalid custom value is entered and allowCustom is false', async () => {
    const handleError = vi.fn()
    const handleChange = vi.fn()
    await act(async () => {
      render(
        <Autocomplete
          values={suggestions}
          value='Density'
          label='Material Property'
          placeholder='Select a property'
          editable={true}
          allowCustom={false}
          onChange={handleChange}
          onError={handleError}
        />,
      )
    })
    const input = screen.getByRole('combobox')
    await act(async () => {
      await userEvent.clear(input)
      await userEvent.type(input, 'Youngs Modulus')
      fireEvent.blur(input)
    })
    await waitFor(() =>
      expect(handleError).toHaveBeenCalledWith('Invalid value: Youngs Modulus'),
    )
  })

  it('accepts a custom value when allowCustom is true', async () => {
    const handleChange = vi.fn()
    await act(async () => {
      render(
        <Autocomplete
          values={suggestions}
          value='Density'
          label='Material Property'
          placeholder='Select a property'
          editable={true}
          allowCustom={true}
          onChange={handleChange}
        />,
      )
    })
    const input = screen.getByRole('combobox')
    await act(async () => {
      await userEvent.clear(input)
      await userEvent.type(input, 'Youngs Modulus')
      fireEvent.keyDown(input, {key: 'Enter', code: 'Enter'})
    })
    expect(handleChange).toHaveBeenCalledWith('Youngs Modulus')
  })
  it('calls onError when initial value is invalid and allowCustom is false', async () => {
    const handleError = vi.fn()
    await act(async () => {
      render(
        <Autocomplete
          values={suggestions}
          value='Invalid Value'
          label='Material Property'
          placeholder='Select a property'
          editable={true}
          allowCustom={false}
          onError={handleError}
        />,
      )
    })
    await waitFor(() =>
      expect(handleError).toHaveBeenCalledWith('Invalid value: Invalid Value'),
    )
  })
})
