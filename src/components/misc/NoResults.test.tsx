import {screen} from '@testing-library/react'

import {render} from '../../utils/test.helper'
import {NoResults} from './NoResults'

describe('NoResults', () => {
  it('renders a string placeholder', () => {
    render(<NoResults placeholder='No results found' />)
    expect(screen.getByText('No results found')).toBeInTheDocument()
  })

  it('renders a ReactNode placeholder', () => {
    render(<NoResults placeholder={<span>Nothing here</span>} />)
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
  })

  it('renders without a placeholder', () => {
    const {container} = render(<NoResults />)
    expect(container.firstChild).toBeInTheDocument()
  })

  it('applies custom sx styles', () => {
    const {container} = render(
      <NoResults placeholder='No results' sx={{color: 'rgb(255, 0, 0)'}} />,
    )
    expect(container.firstChild).toHaveStyle({color: 'rgb(255, 0, 0)'})
  })
})
