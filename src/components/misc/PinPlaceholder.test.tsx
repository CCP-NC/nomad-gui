import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import PinPlaceholder from './PinPlaceholder'

describe('PinPlaceholder', () => {
  it('renders with a title', () => {
    render(<PinPlaceholder title='Test Title' />)
    expect(screen.getByText('Test Title')).toBeInTheDocument()
  })

  it('applies the height prop', () => {
    render(<PinPlaceholder height={123} title='Height Test' />)
    const box = screen.getByText('Height Test').parentElement
    const style = window.getComputedStyle(box as Element)
    expect(style.height).toBe('123px')
  })
})
