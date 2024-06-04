import {render, screen} from '@testing-library/react'

import Markdown from './Markdown'

describe('Markdown', () => {
  it('renders simple md', () => {
    render(<Markdown content='# Hello, world!' />)
    expect(
      screen.getByRole('heading', {name: /hello, world!/i}),
    ).toBeInTheDocument()
  })
})
