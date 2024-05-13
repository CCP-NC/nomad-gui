import {render} from '@testing-library/react'

import {LayoutItem} from '../layout/Layout'
import SectionEditor from './SectionEditor'

describe('CustomComponentItem', () => {
  it.each([
    ['loading', true],
    ['data', false],
  ])('renders ProcessStatus with %s', (description, loading) => {
    const layout = {
      type: 'custom',
      component: 'ProcessStatus',
    } as LayoutItem
    const data = loading
      ? undefined
      : {
          status: 'success',
        }
    render(<SectionEditor layout={layout} loading={loading} data={data} />)
  })
  it.each([
    ['loading', true],
    ['data', false],
  ])('renders Visibility with %s', (description, loading) => {
    const layout = {
      type: 'custom',
      component: 'Visibility',
    } as LayoutItem
    const data = loading
      ? undefined
      : {
          published: true,
        }
    render(<SectionEditor layout={layout} loading={loading} data={data} />)
  })
})
