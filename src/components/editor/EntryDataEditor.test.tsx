import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  addDefinitions,
  mockArchive,
  mockDataForRoute,
} from '../archive/archive.helper'
import {LayoutItem} from '../layout/Layout'
import useDataForRoute from '../routing/useDataForRoute'
import EntryDataEditor from './EntryDataEditor'

describe('EntryDataEditor', async () => {
  const layout: LayoutItem = {
    type: 'container',
    children: [
      {
        type: 'quantity',
        property: 'test_quantity1',
        editable: true,
      },
      {
        type: 'subSection',
        property: 'nested',
        layout: {
          type: 'container',
          children: [
            {
              type: 'quantity',
              property: 'test_quantity2',
              editable: true,
            },
          ],
        },
      },
    ],
  }

  function mockData(withLoading: boolean = false) {
    const data = {
      archive: addDefinitions({
        test_quantity1: 'test_value1',
        nested: {
          test_quantity2: 'test_value2',
        },
      }),
    }
    mockDataForRoute(data, withLoading)
    return mockArchive()
  }

  it('initially renders the editor with loading indicator', async () => {
    mockData(true)
    render(<EntryDataEditor layout={layout} />)
    expect(screen.queryByDisplayValue('test_value1')).not.toBeInTheDocument()
    expect(screen.queryByDisplayValue('test_value2')).not.toBeInTheDocument()
    expect(useDataForRoute).toHaveBeenCalledTimes(1)
  })

  it('accepts changes to one quantity', async () => {
    const archive = mockData()
    render(<EntryDataEditor layout={layout} />)
    const value = screen.getByDisplayValue('test_value1')
    expect(value).toBeInTheDocument()
    await userEvent.type(value, 'typed{enter}')
    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      path: 'test_quantity1',
      originalValue: 'test_value1',
      lastValue: 'test_value1',
      newValue: 'test_value1typed',
    })
  })

  it('accepts changes to multiple quantities', async () => {
    const archive = mockData()
    render(<EntryDataEditor layout={layout} />)
    const value1 = screen.getByDisplayValue('test_value1')
    const value2 = screen.getByDisplayValue('test_value2')
    expect(value1).toBeInTheDocument()
    expect(value2).toBeInTheDocument()

    await userEvent.type(value1, 'a')
    await userEvent.type(value2, 'b')
    await userEvent.type(value1, 'cd{enter}')
    expect(archive.changeStack.length).toBe(3)
    expect(archive.changeStack[0]).toMatchObject({
      newValue: 'test_value1a',
    })
    expect(archive.changeStack[1]).toMatchObject({
      newValue: 'test_value2b',
    })
    expect(archive.changeStack[2]).toMatchObject({
      newValue: 'test_value1acd',
    })
  })
})
