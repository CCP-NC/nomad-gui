import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import TableText from './TableText'

describe('TableText', () => {
  it('renders a value with a native overflow tooltip', () => {
    render(<TableText value='a long table value' />)

    const text = screen.getByText('a long table value')
    expect(text).toHaveAttribute('title', 'a long table value')
  })

  it.each(['PLACEHOLDER TEXT', '', undefined])(
    'renders null values with placeholder',
    (placeholder) => {
      const {container} = render(
        <TableText value={null} placeholder={placeholder} />,
      )
      const text = container.querySelector('span')

      expect(text).toHaveTextContent(placeholder || '')
      expect(text).not.toHaveAttribute('title')
    },
  )
})
