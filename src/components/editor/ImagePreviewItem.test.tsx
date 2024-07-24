import {render, screen} from '@testing-library/react'

import {
  addDefinitions,
  mockArchive,
  mockDataForRoute,
} from '../archive/archive.helper'
import {LayoutItem} from '../layout/Layout'
import EntryDataEditor from './EntryDataEditor'

describe('ImagePreview', async () => {
  const layout: LayoutItem = {
    type: 'imagePreview',
    property: 'test_quantity',
  }

  function mockData(withLoading: boolean = false) {
    const data = {
      archive: addDefinitions({
        test_quantity: 'http://some.url/image.jpg',
      }),
    }
    mockDataForRoute(data, withLoading)
    return mockArchive()
  }

  it('initially renders with loading indicator', async () => {
    mockData(true)
    render(<EntryDataEditor layout={layout} />)
    const image = screen.getByAltText('test_quantity')
    expect(image).not.toHaveAttribute('src')
  })

  it('renders the image', async () => {
    mockData()
    render(<EntryDataEditor layout={layout} />)
    const image = screen.getByAltText('test_quantity')
    expect(image).toHaveAttribute('src', 'http://some.url/image.jpg')
  })
})
