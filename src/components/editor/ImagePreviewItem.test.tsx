import {render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import {LayoutItem} from '../layout/Layout'
import useDataForRoute from '../routing/useDataForRoute'
import EditorContext, {EntryEditorProps} from './EditorContext'
import EntryDataEditor from './EntryDataEditor'

describe('ImagePreview', async () => {
  const layout: LayoutItem = {
    type: 'imagePreview',
    property: 'test_quantity',
  }

  vi.mock('../routing/useDataForRoute', () => ({
    default: vi.fn(),
  }))

  function Editor(props: EntryEditorProps) {
    return (
      <EditorContext {...props}>
        <EntryDataEditor layout={layout} />
      </EditorContext>
    )
  }

  function mockData(args?: {withLoading?: boolean}) {
    const {withLoading = false} = args || {}
    vi.mocked(useDataForRoute).mockReturnValue({
      loading: false,
      data: {
        archive: {
          data: {
            test_quantity: 'http://some.url/image.jpg',
          },
        },
      },
      fetch: vi.fn(),
    })
    if (withLoading) {
      vi.mocked(useDataForRoute).mockReturnValueOnce({
        loading: true,
        fetch: vi.fn(),
      })
    }
  }

  it('initially renders with loading indicator', async () => {
    mockData({withLoading: true})
    const {rerender} = render(<Editor />)
    let image = screen.getByAltText('test_quantity')
    expect(image).not.toHaveAttribute('src')
    rerender(<Editor />)
    image = screen.getByAltText('test_quantity')
    expect(image).toHaveAttribute('src', 'http://some.url/image.jpg')
  })
})
