import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import ValueControl from './ValueControl'

describe('ValueControl Components', () => {
  it('Default', () => {
    render(<ValueControl value={'test value'} />)
    const value = screen.getByText('test value')
    expect(value).toBeInTheDocument()
  })
})
