import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import Value from './Value'

describe('Value Components', () => {
  it('Default', () => {
    render(<Value value={'test value'} />)
    const value = screen.getByText('test value')
    expect(value).toBeInTheDocument()
  })
})
