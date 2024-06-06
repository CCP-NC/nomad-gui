import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {LayoutItem} from '../layout/Layout'
import useDataForRoute from '../routing/useDataForRoute'
import EditorContext, {EntryEditorProps} from './EditorContext'
import EntryDataEditor from './EntryDataEditor'
import {SubSection} from './SubSectionEditor'

describe('SubSectionEditor', async () => {
  const createLayout = (args?: {repeats?: boolean}) => {
    const {repeats = false} = args || {}
    return {
      type: 'subSection',
      property: 'test_subsection',
      repeats,
      layout: {
        type: 'card',
        children: [
          {
            type: 'quantity',
            property: 'test_quantity',
          },
        ],
      },
    } as SubSection
  }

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

  function mockData(args?: {
    repeats?: boolean
    withLoading?: boolean
    empty?: boolean
  }) {
    const {repeats = false, withLoading = false, empty = false} = args || {}
    let subSectionData
    if (repeats) {
      if (empty) {
        subSectionData = []
      } else {
        subSectionData = [
          {
            test_quantity: 'test_value',
          },
        ]
      }
    } else {
      if (empty) {
        subSectionData = undefined
      } else {
        subSectionData = {
          test_quantity: 'test_value',
        }
      }
    }
    vi.mocked(useDataForRoute).mockReturnValue({
      loading: false,
      data: {
        archive: {
          data: {
            ...(subSectionData
              ? {
                  test_subsection: subSectionData,
                }
              : {}),
          },
        },
      },
      fetch: vi.fn(),
    })

    if (withLoading)
      vi.mocked(useDataForRoute).mockReturnValueOnce({
        loading: true,
        fetch: vi.fn(),
      })
  }

  it('initially renders with loading indicator', async () => {
    mockData({withLoading: true})
    const layout = createLayout()
    const handleChange = vi.fn()
    const {rerender} = render(
      <Editor layout={layout} onChange={handleChange} />,
    )
    expect(screen.queryByText('test_value')).not.toBeInTheDocument()
    rerender(<Editor layout={layout} onChange={handleChange} />)
    expect(screen.getByText('test_value')).toBeInTheDocument()
  })

  it('allows to remove non repeating sub section', async () => {
    mockData()
    const layout = createLayout()
    const handleChange = vi.fn()
    render(<Editor layout={layout} onChange={handleChange} />)
    expect(screen.getByText('test_value')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button'))
    expect(handleChange).toHaveBeenCalledTimes(1)
    expect(handleChange).toHaveBeenCalledWith([
      expect.objectContaining({
        newValue: undefined,
        qualifiedProperty: 'test_subsection',
      }),
    ])
  })

  it('allows to add non repeating sub section', async () => {
    mockData({empty: true})
    const layout = createLayout()
    const handleChange = vi.fn()
    render(<Editor layout={layout} onChange={handleChange} />)
    const addButton = screen.getByRole('button')
    expect(addButton).toBeInTheDocument()
    await userEvent.click(addButton)
    expect(handleChange).toHaveBeenCalledTimes(1)
    expect(handleChange).toHaveBeenCalledWith([
      expect.objectContaining({
        newValue: expect.objectContaining({}),
        qualifiedProperty: 'test_subsection',
      }),
    ])
  })

  it('allows to remove repeating sub section', async () => {
    mockData({repeats: true})
    const layout = createLayout({repeats: true})
    const handleChange = vi.fn()
    render(<Editor layout={layout} onChange={handleChange} />)
    expect(screen.getByText('test_value')).toBeInTheDocument()
    await userEvent.click(screen.getByTestId('DeleteIcon'))
    expect(handleChange).toHaveBeenCalledTimes(1)
    expect(handleChange).toHaveBeenCalledWith([
      expect.objectContaining({
        newValue: [],
        qualifiedProperty: 'test_subsection',
      }),
    ])
  })

  it('allows to add repeating sub section', async () => {
    mockData({empty: true, repeats: true})
    const layout = createLayout({repeats: true})
    const handleChange = vi.fn()
    render(<Editor layout={layout} onChange={handleChange} />)
    const addButton = screen.getByRole('button')
    expect(addButton).toBeInTheDocument()
    await userEvent.click(addButton)
    expect(handleChange).toHaveBeenCalledTimes(1)
    expect(handleChange).toHaveBeenCalledWith([
      expect.objectContaining({
        newValue: [expect.objectContaining({})],
        qualifiedProperty: 'test_subsection',
      }),
    ])
  })
})
