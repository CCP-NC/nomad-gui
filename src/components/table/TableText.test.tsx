import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import TableText from './TableText'

describe('TableText', () => {
  it('renders a value with a native overflow tooltip', () => {
    render(<TableText value='a long table value' />)

    const text = screen.getByText('a long table value')
    expect(text).toHaveAttribute('title', 'a long table value')
  })

  it('renders null values as an empty cell', () => {
    const {container} = render(<TableText value={null} />)
    const text = container.querySelector('span')

    expect(text).toHaveTextContent('')
    expect(text).not.toHaveAttribute('title')
  })
})
