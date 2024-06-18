import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {LayoutItem} from '../layout/Layout'
import useDataForRoute from '../routing/useDataForRoute'
import EditorContext, {EntryEditorProps} from './EditorContext'
import EntryDataEditor from './EntryDataEditor'

describe('QuantityEditor', async () => {
  const layout: LayoutItem = {
    type: 'quantity',
    property: 'test_quantity',
    editable: true,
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
    mockData({withLoading: true})
    const {rerender} = render(<Editor />)
    expect(screen.queryByDisplayValue('test_value')).not.toBeInTheDocument()
    rerender(<Editor />)
    expect(screen.getByDisplayValue('test_value')).toBeInTheDocument()
  })

  it('allows to change the value', async () => {
    mockData()
    const handleChange = vi.fn()
    render(<Editor onChange={handleChange} />)
    const value = screen.getByDisplayValue('test_value')
    expect(value).toBeInTheDocument()
    await userEvent.type(value, 'typed{enter}')
    expect(handleChange).toHaveBeenCalledTimes(1)
    expect(handleChange).toHaveBeenCalledWith([
      expect.objectContaining({
        newValue: 'test_valuetyped',
        qualifiedProperty: 'test_quantity',
      }),
    ])
  })

  it('allows to remove the value', async () => {
    mockData()
    const handleChange = vi.fn()
    render(<Editor onChange={handleChange} />)
    const value = screen.getByDisplayValue('test_value')
    expect(value).toBeInTheDocument()
    await userEvent.clear(value)
    await userEvent.type(value, '{enter}')
    expect(handleChange).toHaveBeenCalledTimes(1)
    expect(handleChange).toHaveBeenCalledWith([
      expect.objectContaining({
        newValue: undefined,
        qualifiedProperty: 'test_quantity',
      }),
    ])
  })
})
