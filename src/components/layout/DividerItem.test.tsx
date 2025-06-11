import {render, screen} from '@testing-library/react'

import {Divider} from './DividerItem'
import {Layout} from './Layout'

describe('DividerItem', () => {
  it('renders a layout with DividerItem', () => {
    render(
      <Layout
        layout={
          {
            type: 'divider',
            'data-testid': 'divider',
          } as Divider
        }
      />,
    )
    expect(screen.getByTestId('divider')).toBeInTheDocument()
  })
})
