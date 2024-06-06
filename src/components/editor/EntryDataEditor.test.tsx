import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {LayoutItem} from '../layout/Layout'
import useDataForRoute from '../routing/useDataForRoute'
import EditorContext, {EntryEditorProps} from './EditorContext'
import EntryDataEditor from './EntryDataEditor'

describe('EntryDataEditor', async () => {
  const layout: LayoutItem = {
    type: 'container',
    children: [
      {
        type: 'quantity',
        property: 'test_quantity1',
        props: {editable: true},
      },
      {
        type: 'quantity',
        property: 'nested.test_quantity2',
        props: {editable: true},
      },
    ],
  }

  function Editor(props: EntryEditorProps) {
    return (
      <EditorContext {...props}>
        <EntryDataEditor layout={layout} />
      </EditorContext>
    )
  }

  vi.mock('../routing/useDataForRoute', () => ({
    default: vi.fn().mockReturnValue({
      loading: false,
      data: {
        archive: {
          data: {
            test_quantity1: 'test_value1',
            nested: {
              test_quantity2: 'test_value2',
            },
          },
        },
      },
    }),
  }))

  beforeEach(() => {
    vi.mocked(useDataForRoute).mockClear()
  })

  it('initially renders the editor with loading indicator', async () => {
    vi.mocked(useDataForRoute).mockReturnValueOnce({
      loading: true,
      fetch: vi.fn(),
    })

    const {rerender} = render(<Editor />)
    expect(screen.queryByDisplayValue('test_value1')).not.toBeInTheDocument()
    expect(screen.queryByDisplayValue('test_value2')).not.toBeInTheDocument()
    expect(useDataForRoute).toHaveBeenCalledTimes(1)

    rerender(<Editor />)
    expect(screen.getByDisplayValue('test_value1')).toBeInTheDocument()
    expect(screen.getByDisplayValue('test_value2')).toBeInTheDocument()
    expect(useDataForRoute).toHaveBeenCalledTimes(2)
  })

  it('accepts changes to one quantity', async () => {
    const handleChange = vi.fn()
    render(<Editor onChange={handleChange} />)
    const value = screen.getByDisplayValue('test_value1')
    expect(value).toBeInTheDocument()
    await userEvent.type(value, 'typed')
    expect(handleChange).toHaveBeenCalledTimes('typed'.length)
    expect(handleChange).toHaveBeenCalledWith([
      {
        qualifiedProperty: 'test_quantity1',
        originalValue: 'test_value1',
        lastValue: 'test_value1type',
        newValue: 'test_value1typed',
      },
    ])
  })
  it('accepts changes to multiple quantities', async () => {
    const handleChange = vi.fn()
    render(<Editor onChange={handleChange} />)
    const value1 = screen.getByDisplayValue('test_value1')
    const value2 = screen.getByDisplayValue('test_value2')
    expect(value1).toBeInTheDocument()
    expect(value2).toBeInTheDocument()

    await userEvent.type(value1, 'a')
    await userEvent.type(value2, 'b')
    await userEvent.type(value1, 'cd')
    expect(handleChange).toHaveBeenCalledTimes('abcd'.length)
    expect(handleChange).toHaveBeenCalledWith([
      expect.objectContaining({newValue: 'test_value1a'}),
      expect.objectContaining({newValue: 'test_value2b'}),
      expect.objectContaining({newValue: 'test_value1acd'}),
    ])
  })
})
