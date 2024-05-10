import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {LayoutItem} from '../layout/Item'
import useDataForRoute from '../routing/useDataForRoute'
import EntryEditor from './EntryEditor'

describe('QuantityEditor', async () => {
  const layout: LayoutItem = {
    type: 'quantity',
    quantity: 'test_quantity',
    props: {editable: true},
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
    mockData({withLoading: true})
    const {rerender} = render(<EntryEditor layout={layout} />)
    expect(screen.queryByDisplayValue('test_value')).not.toBeInTheDocument()
    rerender(<EntryEditor layout={layout} />)
    expect(screen.getByDisplayValue('test_value')).toBeInTheDocument()
  })

  it('allows to change the value', async () => {
    mockData()
    const handleChange = vi.fn()
    render(<EntryEditor layout={layout} onChange={handleChange} />)
    const value = screen.getByDisplayValue('test_value')
    expect(value).toBeInTheDocument()
    await userEvent.type(value, 'typed')
    expect(handleChange).toHaveBeenCalledTimes('typed'.length)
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
    render(<EntryEditor layout={layout} onChange={handleChange} />)
    const value = screen.getByDisplayValue('test_value')
    expect(value).toBeInTheDocument()
    await userEvent.clear(value)
    expect(handleChange).toHaveBeenCalledTimes(1)
    expect(handleChange).toHaveBeenCalledWith([
      expect.objectContaining({
        newValue: undefined,
        qualifiedProperty: 'test_quantity',
      }),
    ])
  })
})
