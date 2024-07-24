import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  addDefinitions,
  mockArchive,
  mockDataForRoute,
} from '../archive/archive.helper'
import {LayoutItem} from '../layout/Layout'
import {RichTextEditorProps} from '../richText/RichTextEditor'
import EntryDataEditor from './EntryDataEditor'

describe('RichTextEditor', async () => {
  const createLayout = (props?: RichTextEditorProps) =>
    ({
      type: 'richText',
      property: 'test_quantity',
      props,
    } as LayoutItem)

  function mockData(withLoading: boolean = false) {
    const data = {
      archive: addDefinitions({
        test_quantity: 'test_value',
      }),
    }
    mockDataForRoute(data, withLoading)
    return mockArchive()
  }

  it('initially renders with loading indicator', async () => {
    const layout = createLayout()
    mockData(true)
    render(<EntryDataEditor layout={layout} />)
    expect(screen.queryByText('test_value')).not.toBeInTheDocument()
  })

  it('can be changed', async () => {
    const layout = createLayout({onChangeDebounce: 0})
    const archive = mockData()
    render(<EntryDataEditor layout={layout} />)
    await waitFor(() =>
      expect(screen.getByText('test_value')).toBeInTheDocument(),
    )
    await userEvent.type(screen.getByRole('textbox'), 'typed')
    await waitFor(() => {
      expect(archive.changeStack.length).toBe(1)
      expect(archive.changeStack[0]).toMatchObject({
        newValue: expect.stringContaining('test_valuetyped'),
        path: 'test_quantity',
      })
    })
  })
})
