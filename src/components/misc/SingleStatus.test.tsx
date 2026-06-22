import {screen} from '@testing-library/react'

import {render} from '../../utils/test.helper'
import SingleStatus from './SingleStatus'
import {PublicIcon} from './icons'

describe('SingleStatus', () => {
  it('renders with label', () => {
    render(<SingleStatus label='test' icon={<PublicIcon />} />)
    expect(screen.getByText('test')).toBeInTheDocument()
  })
  it('renders without label', () => {
    render(<SingleStatus variant='icon' label='test' icon={<PublicIcon />} />)
    expect(screen.queryByText('test')).not.toBeInTheDocument()
  })
})
