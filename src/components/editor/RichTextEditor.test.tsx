import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {LayoutItem} from '../layout/Layout'
import {RichTextEditorProps} from '../richText/RichTextEditor'
import useDataForRoute from '../routing/useDataForRoute'
import EditorContext, {EntryEditorProps} from './EditorContext'
import EntryDataEditor from './EntryDataEditor'

describe('RichTextEditor', async () => {
  const createLayout = (props?: RichTextEditorProps) =>
    ({
      type: 'richText',
      property: 'test_quantity',
      props,
    } as LayoutItem)

  function Editor({
    layout,
    ...entryEditorProps
  }: {layout: LayoutItem} & EntryEditorProps) {
    return (
      <EditorContext {...entryEditorProps}>
        <EntryDataEditor layout={layout} />
      </EditorContext>
    )
  }

  vi.mock('../routing/useDataForRoute', () => ({
    default: vi.fn(),
  }))

  function mockData(args?: {withLoading?: boolean}) {
    const {withLoading = false} = args || {}
    vi.mocked(useDataForRoute).mockReturnValue({
      loading: false,
      data: {
        archive: {
          data: {
            test_quantity: 'test_value',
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
    const handleChange = vi.fn()
    const layout = createLayout()
    mockData({withLoading: true})
    const {rerender} = render(
      <Editor layout={layout} onChange={handleChange} />,
    )
    expect(screen.queryByText('test_value')).not.toBeInTheDocument()
    rerender(<Editor layout={layout} onChange={handleChange} />)
    await waitFor(() =>
      expect(screen.getByText('test_value')).toBeInTheDocument(),
    )
  })

  it('can be changed', async () => {
    const handleChange = vi.fn()
    const layout = createLayout({onChangeDebounce: 0})
    mockData()
    render(<Editor layout={layout} onChange={handleChange} />)
    await waitFor(() =>
      expect(screen.getByText('test_value')).toBeInTheDocument(),
    )
    await userEvent.type(screen.getByRole('textbox'), 'typed')
    await waitFor(() =>
      expect(handleChange).toHaveBeenCalledWith([
        expect.objectContaining({
          newValue: expect.stringContaining('test_valuetyped'),
          qualifiedProperty: 'test_quantity',
        }),
      ]),
    )
  })
})
