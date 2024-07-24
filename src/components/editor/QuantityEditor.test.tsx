import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  addDefinitions,
  mockArchive,
  mockDataForRoute,
} from '../archive/archive.helper'
import {LayoutItem} from '../layout/Layout'
import EntryDataEditor from './EntryDataEditor'

describe('QuantityEditor', async () => {
  const layout: LayoutItem = {
    type: 'quantity',
    property: 'test_quantity',
    editable: true,
  }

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
    mockData(true)
    render(<EntryDataEditor layout={layout} />)
    expect(screen.queryByDisplayValue('test_value')).not.toBeInTheDocument()
  })

  it('allows to change the value', async () => {
    const archive = mockData()
    render(<EntryDataEditor layout={layout} />)
    const value = screen.getByDisplayValue('test_value')
    expect(value).toBeInTheDocument()
    await userEvent.type(value, 'typed{enter}')
    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      newValue: 'test_valuetyped',
      path: 'test_quantity',
    })
  })

  it('allows to remove the value', async () => {
    const archive = mockData()
    render(<EntryDataEditor layout={layout} />)
    const value = screen.getByDisplayValue('test_value')
    expect(value).toBeInTheDocument()
    await userEvent.clear(value)
    await userEvent.type(value, '{enter}')
    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      newValue: undefined,
      path: 'test_quantity',
    })
  })
})
