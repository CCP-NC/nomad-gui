import {act, fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import Boolean from './Boolean'

describe('Boolean', () => {
  it.each([
    [true, 'true'],
    [false, 'false'],
    [undefined, 'placeholder'],
  ])('displays value %s', (testValue, expected) => {
    render(<Boolean value={testValue} placeholder='placeholder' />)
    expect(screen.getByText(expected)).toBeInTheDocument()
  })
  it('displays value editable and edit false', () => {
    render(<Boolean value={true} editable edit={false} />)
    expect(screen.getByText('true')).toBeInTheDocument()
  })
  it('allows to edit invalid and undefined values', async () => {
    const handleChange = vi.fn()
    const handleError = vi.fn()
    render(
      <Boolean
        placeholder='placeholder'
        allowNone
        editable
        value={true}
        onChange={handleChange}
        onError={handleError}
      />,
    )
    const yesButton = screen.getByRole('button', {name: 'Yes'})
    const noButton = screen.getByRole('button', {name: 'No'})
    const clearButton = screen.getByRole('button', {name: 'Clear'})

    expect(yesButton).toHaveAttribute('aria-pressed', 'true')
    expect(noButton).toHaveAttribute('aria-pressed', 'false')

    act(() => fireEvent.click(noButton))
    expect(handleChange).toHaveBeenCalledWith(false)

    act(() => fireEvent.click(clearButton))
    expect(handleChange).toHaveBeenCalledWith(undefined)

    expect(handleError).not.toHaveBeenCalled()
  })
})
