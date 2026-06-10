import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {act} from 'react'
import {vi} from 'vitest'

import * as useEditDebounce from '../../../hooks/useEditDebounce'
import {Quantity} from '../../../utils/metainfo'
import {createNumberValidate} from '../utils/dynamicComponents'
import Numeral from './Numeral'
import useDebounce from '../../../hooks/useDebounce'

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
function combinedValidate(
  value: number | undefined,
):
  | {error: string; value?: number | undefined; values?: string[]}
  | {error?: string; value: number | undefined; values?: string[]}
function combinedValidate(
  value: string | undefined,
):
  | {error: string; value?: string | undefined; values?: string[]}
  | {error?: string; value: string | undefined; values?: string[]}
function combinedValidate(value: number | string | undefined) {
  const validationNumberQuantity = {
    m_annotations: {
      eln: [
        {
          minValue: 5,
          maxValue: 20,
        },
      ],
    },
  } as unknown as Quantity
  if (value === undefined) {
    return createNumberValidate<number>(validationNumberQuantity)(
      undefined as unknown as number,
    )
  }
  if (typeof value === 'string') {
    const numValue = Number(value)
    const result = createNumberValidate<number>(validationNumberQuantity)(
      numValue,
    )
    if (result.error) {
      return result
    }
    return {value: String(result.value)}
  }
  return createNumberValidate<number>(validationNumberQuantity)(value)
}

describe('Numeral', () => {
  it.each([
    ['zero', 0, '0'],
    ['trailing zeroes', -123.0, '-123'],
    ['integer', 123, '123'],
    ['float', -123.2123, '-123.2123'],
    ['large number', 123456789, '123456789'],
  ])('displays value correctly %s', (description, value, expectedValue) => {
    render(<Numeral value={value} />)
    expect(screen.getByText(expectedValue)).toBeInTheDocument()
  })
  it('allows to change the value', async () => {
    const handleChange = vi.fn()
    render(<Numeral editable value={12} onChange={handleChange} />)
    const input = screen.getByDisplayValue('12')
    await userEvent.type(input, '3{enter}')
    expect(handleChange).toHaveBeenLastCalledWith(123)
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
    expect(handleError).toHaveBeenCalledTimes(2)
    expect(handleError).toHaveBeenLastCalledWith('Unit "E" not found.')

    await userEvent.type(input, '10{enter}')
    expect(handleChange).toHaveBeenLastCalledWith(12e10)
    expect(handleError).toHaveBeenCalledTimes(3)
    expect(handleError).toHaveBeenLastCalledWith(undefined)

    handleChange.mockClear()
    await userEvent.type(
      input,
      '{backspace}{backspace}{backspace}{backspace}{backspace}{enter}',
    )
    expect(handleChange).toHaveBeenLastCalledWith(undefined)
    expect(handleError).toHaveBeenCalledTimes(4)
    expect(handleError).toHaveBeenLastCalledWith(undefined)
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
    expect(handleChange).toHaveBeenLastCalledWith(undefined)
  })
  it('does not fire onChange if value did not change', async () => {
    const handleChange = vi.fn()
    render(<Numeral editable value={1} onChange={handleChange} />)
    const input = screen.getByDisplayValue('1')
    act(() => fireEvent.blur(input))
    await userEvent.type(input, '{enter}')
    expect(handleChange).not.toHaveBeenCalled()
  })
  it('handles pure whitespace correctly', async () => {
    const handleChange = vi.fn()
    render(<Numeral editable value={1} onChange={handleChange} />)
    const input = screen.getByDisplayValue('1')
    await userEvent.type(input, '{backspace}{space}{enter}')
    expect(handleChange).toHaveBeenLastCalledWith(undefined)
  })
  // TODO: Skipped for now as this behaviour does not create the best UX
  it.skip('calls onChange after debounce', async () => {
    vi.spyOn(useEditDebounce, 'default').mockImplementation((fn, deps) => {
      useDebounce(fn, 0, deps)
    })
    const handleChange = vi.fn()
    render(<Numeral editable value={1} onChange={handleChange} />)
    const input = screen.getByDisplayValue('1') as HTMLInputElement
    await userEvent.type(input, '2')
    await waitFor(() => expect(handleChange).toHaveBeenCalled())
  })
  it.each(['1', '1 ', 'NaN'])(
    'does not call onChange after debounce for invalid or unchange value "%s"',
    async (edit) => {
      vi.spyOn(useEditDebounce, 'default').mockImplementation((fn, deps) => {
        useDebounce(fn, 0, deps)
      })
      const handleChange = vi.fn()
      render(<Numeral editable value={1} onChange={handleChange} />)
      const input = screen.getByDisplayValue('1') as HTMLInputElement
      await userEvent.clear(input)
      await userEvent.type(input, edit)
      await expect(
        waitFor(() => expect(handleChange).toHaveBeenCalled(), {
          timeout: 1,
        }),
      ).rejects.toThrow()
    },
  )
  it('calls customValidate and rejects invalid numbers', async () => {
    vi.spyOn(useEditDebounce, 'default').mockImplementation((fn, deps) => {
      useDebounce(fn, 0, deps)
    })

    const handleChange = vi.fn()
    const handleError = vi.fn()

    render(
      <Numeral
        editable
        value={10}
        onChange={handleChange}
        onError={handleError}
        validate={combinedValidate}
      />,
    )

    const input = screen.getByDisplayValue('10') as HTMLInputElement

    await userEvent.clear(input)
    await userEvent.type(input, '2')
    await userEvent.tab()

    await waitFor(() => {
      expect(handleError).toHaveBeenCalledWith('Value must be at least 5')
      expect(handleChange).not.toHaveBeenCalled()
    })
  })

  it('calls customValidate and allows valid numbers', async () => {
    vi.spyOn(useEditDebounce, 'default').mockImplementation((fn, deps) => {
      useDebounce(fn, 0, deps)
    })

    const handleChange = vi.fn()
    render(
      <Numeral
        editable
        value={10}
        onChange={handleChange}
        validate={combinedValidate}
      />,
    )

    const input = screen.getByDisplayValue('10') as HTMLInputElement

    await userEvent.clear(input)
    await userEvent.type(input, '15{enter}')

    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith(15)
    })
  })
})
