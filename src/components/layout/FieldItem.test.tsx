import {render, screen} from '@testing-library/react'

import {Layout} from './Layout'

describe('FieldItem', () => {
  it('renders a layout with FieldItem', () => {
    render(<Layout layout={{type: 'field', value: 'test_content'}} />)
    expect(screen.getByText('test_content')).toBeInTheDocument()
  })
})
