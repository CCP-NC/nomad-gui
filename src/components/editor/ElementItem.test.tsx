import {Typography} from '@mui/material'
import {render, screen} from '@testing-library/react'

import {LayoutItem} from '../layout/Layout'
import SectionEditor from './SectionEditor'

describe('ElementItem', () => {
  it('renders', () => {
    const layout = {
      type: 'element',
      element: <Typography>test</Typography>,
    } as LayoutItem
    render(<SectionEditor layout={layout} loading={false} data={{}} />)
    expect(screen.getByText('test')).toBeInTheDocument()
  })
})
