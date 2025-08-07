import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {SearchField} from './SearchField'

describe('SearchField', () => {
  it('renders with initial search text', () => {
    const value = 'Initial search'
    render(<SearchField value={value} />)

    const textField = screen.getByDisplayValue(value)

    expect(textField).toBeInTheDocument()
  })

  it('calls onClear when clear button is clicked', () => {
    const onClearMock = vi.fn()
    render(<SearchField onClear={onClearMock} />)

    const clearButton = screen.getByRole('button')
    fireEvent.click(clearButton)

    expect(onClearMock).toHaveBeenCalledTimes(1)
  })

  it('does not throw error when onClear is not provided and clear button is clicked', () => {
    render(<SearchField />)

    const clearButton = screen.getByRole('button')
    expect(() => fireEvent.click(clearButton)).not.toThrow()
  })

  it('handles onChange prop', () => {
    const onChangeMock = vi.fn()
    render(<SearchField onChange={onChangeMock} />)

    const textField = screen.getByRole('textbox')
    fireEvent.change(textField, {target: {value: 'new value'}})

    expect(onChangeMock).toHaveBeenCalledTimes(1)
  })
})
