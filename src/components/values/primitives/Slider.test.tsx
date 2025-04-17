import {act, fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import Slider from './Slider'

describe('Slider', () => {
  it('renders with the correct initial value (without unit)', () => {
    render(<Slider min={0} max={100} value={50} editable step={1} />)
    const slider = screen.getByRole('slider')
    expect(slider).toHaveAttribute('aria-valuenow', '50')
  })

  it('calls onChange with new value when changed (without unit)', () => {
    const handleChange = vi.fn()
    const {container} = render(
      <Slider
        min={0}
        max={100}
        value={50}
        editable
        step={1}
        onChange={handleChange}
      />,
    )
    const input = container.querySelector('input')
    act(() => {
      fireEvent.change(input!, {target: {value: '51'}})
    })
    expect(handleChange).toHaveBeenCalledWith(51)
  })
  // MUI handles the values out of the range of the Slider, meaning if a value is above or below,
  // it will internally reset the value to min/max values. The Validation function is
  // tested separately in the utils.

  it('converts unit values correctly', () => {
    const handleChange = vi.fn()
    const {container} = render(
      <Slider
        min={0}
        max={5}
        value={1}
        editable
        unit='m'
        displayUnit='cm'
        step={1}
        onChange={handleChange}
      />,
    )
    const slider = screen.getByRole('slider')
    expect(slider).toHaveAttribute('aria-valuenow', '100')
    const input = container.querySelector('input')
    act(() => {
      fireEvent.change(input!, {target: {value: '110'}})
    })
    expect(handleChange).toHaveBeenCalledWith(1.1)
  })

  it('updates slider value when value prop changes externally (without unit)', () => {
    const {rerender} = render(
      <Slider min={0} max={100} value={50} editable step={1} />,
    )
    const slider = screen.getByRole('slider')
    expect(slider).toHaveAttribute('aria-valuenow', '50')

    rerender(<Slider min={0} max={100} value={75} editable step={1} />)
    expect(slider).toHaveAttribute('aria-valuenow', '75')
  })
  it('updates display and callback when displayUnit changes externally', () => {
    const handleChange = vi.fn()
    const {rerender, container} = render(
      <Slider
        min={0}
        max={5}
        value={1}
        editable
        unit='m'
        displayUnit='cm'
        step={1}
        onChange={handleChange}
      />,
    )
    const slider = screen.getByRole('slider')
    expect(slider).toHaveAttribute('aria-valuenow', '100')

    rerender(
      <Slider
        min={0}
        max={5}
        value={1}
        editable
        unit='m'
        displayUnit='mm'
        step={1}
        onChange={handleChange}
      />,
    )
    expect(slider).toHaveAttribute('aria-valuenow', '1000')

    const input = container.querySelector('input')
    act(() => {
      fireEvent.change(input!, {target: {value: '1100'}})
    })
    expect(handleChange).toHaveBeenCalledWith(1.1)
  })

  it('renders the Unit component when unit prop is provided', () => {
    render(
      <Slider
        min={0}
        max={100}
        value={50}
        editable
        step={1}
        unit='m'
        displayUnit='cm'
      />,
    )
    expect(screen.getByText(/cm/)).toBeInTheDocument()
  })
  it('calls onError when value prop is out of range and clamps it', () => {
    const handleError = vi.fn()
    render(
      <Slider
        min={0}
        max={100}
        value={-1}
        editable
        step={1}
        onError={handleError}
      />,
    )
    expect(handleError).toHaveBeenCalledWith(
      'Value is out of range and will be clamped into the slider range.',
    )
    const slider = screen.getByRole('slider')
    expect(slider).toHaveAttribute('aria-valuenow', '0')
  })
})
