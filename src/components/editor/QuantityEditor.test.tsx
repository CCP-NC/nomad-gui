import {render, renderHook, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {Api, ApiContext} from '../../api/ApiContext'
import * as useEntry from '../../pages/entry/EntryContext'
import {
  Quantity,
  Section,
  quantityMDef,
} from '../../utils/metainfo'
import {addDefinitions, mockArchive} from '../archive/archive.helper'
import {useArchiveProperty} from '../archive/useArchive'
import {Layout, LayoutItem} from '../layout/Layout'

const mockShowError = vi.fn()
const mockRefetchQueries = vi.fn().mockResolvedValue({})
vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showError: mockShowError,
  }),
}))
vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({
    refetchQueries: mockRefetchQueries,
  }),
}))

describe('QuantityEditor', async () => {
  const layout: LayoutItem = {
    type: 'quantity',
    property: 'test_quantity',
    editable: true,
  }

  function mockData(withLoading: boolean = false) {
    const data = addDefinitions({
      test_quantity: 'test_value',
    })
    return mockArchive({
      data: withLoading ? undefined : data,
    })
  }

  it('initially renders with loading indicator', async () => {
    mockData(true)
    render(<Layout layout={layout} />)
    expect(screen.queryByDisplayValue('test_value')).not.toBeInTheDocument()
  })

  it('allows to change the value', async () => {
    const archive = mockData()
    expect(archive.archive.test_quantity).toBe('test_value')
    const {result} = renderHook(() => useArchiveProperty('test_quantity'))
    expect(result.current.value).toBe('test_value')
    render(<Layout layout={layout} />)
    const value = screen.getByDisplayValue('test_value')
    expect(value).toBeInTheDocument()
    await userEvent.type(value, 'typed{enter}')
    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      new_value: 'test_valuetyped',
      path: 'test_quantity',
    })
  })

  it('allows to remove the value', async () => {
    const archive = mockData()
    render(<Layout layout={layout} />)
    const value = screen.getByDisplayValue('test_value')
    expect(value).toBeInTheDocument()
    await userEvent.clear(value)
    await userEvent.type(value, '{enter}')
    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      new_value: undefined,
      path: 'test_quantity',
    })
  })

  it('renders variadic full-storage quantities as read-only named values', () => {
    const data = addDefinitions({
      axes: {
        cycle0_scan0__field: {
          m_value: 210.29864575908766,
        },
        energy__field: {
          m_value: 350.25,
          m_unit: 'electron_volt',
          m_original_unit: 'electron_volt',
        },
      },
    })
    const sectionDef = data.m_def as Section
    const axesDefinition = {
      m_def: quantityMDef,
      m_type: 'quantity',
      name: 'axes',
      type: {type_kind: 'python', type_data: 'float'},
      shape: [],
      variable: true,
      flexible_unit: true,
    } satisfies Quantity
    sectionDef.all_properties.axes = axesDefinition
    sectionDef.all_quantities.axes = axesDefinition
    delete sectionDef.all_sub_sections.axes
    const archive = mockArchive({data})

    render(
      <Layout
        layout={{type: 'quantity', property: 'axes', editable: true}}
      />,
    )

    expect(screen.getByText('210.29864575908766')).toBeInTheDocument()
    expect(screen.getByText('350.25')).toBeInTheDocument()
    expect(screen.getByText(/cycle0 scan0/i)).toBeInTheDocument()
    expect(screen.getByText(/energy/i)).toBeInTheDocument()
    expect(
      screen.queryByDisplayValue('210.29864575908766'),
    ).not.toBeInTheDocument()
    expect(screen.queryByDisplayValue('350.25')).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(archive.changeStack).toHaveLength(0)
  })

  it('immediately submits ActionEditQuantity changes to the API', async () => {
    const data = addDefinitions({
      test_quantity: false,
    })
    const archive = mockArchive({data})
    vi.spyOn(useEntry, 'default').mockReturnValue({
      index: {
        entry_id: 'entryId',
        upload_id: 'uploadId',
        mainfile: 'sample.archive.json',
      },
    } as unknown as useEntry.EntryContextProps)
    const quantityDef = archive.getDefinition('test_quantity')?.[1] as {
      m_annotations?: {eln?: Array<Record<string, unknown>>}
    }
    quantityDef.m_annotations = {
      eln: [{component: 'ActionEditQuantity'}],
    }

    const put = vi.fn().mockResolvedValue({})
    const mockApi = {put} as unknown as Api

    render(
      <ApiContext.Provider value={mockApi}>
        <Layout layout={layout} />
      </ApiContext.Provider>,
    )

    await userEvent.click(screen.getByRole('button', {name: 'Run Action'}))
    expect(put).toHaveBeenCalledWith(
      'uploads/uploadId/raw/?file_name=sample.archive.json&wait_for_processing=true',
      expect.objectContaining({
        m_def: 'some-ref',
        test_quantity: true,
      }),
    )
    expect(mockRefetchQueries).toHaveBeenCalledWith({
      queryKey: ['archive', 'entryId'],
    })
    expect(archive.changeStack.length).toBe(0)
  })

  it('does not submit ActionEditQuantity without upload/mainfile context', async () => {
    const data = addDefinitions({
      test_quantity: false,
    })
    const archive = mockArchive({data})
    const quantityDef = archive.getDefinition('test_quantity')?.[1] as {
      m_annotations?: {eln?: Array<Record<string, unknown>>}
    }
    quantityDef.m_annotations = {
      eln: [{component: 'ActionEditQuantity'}],
    }

    const put = vi.fn().mockResolvedValue({})
    const mockApi = {put} as unknown as Api

    render(
      <ApiContext.Provider value={mockApi}>
        <Layout layout={layout} />
      </ApiContext.Provider>,
    )

    await userEvent.click(screen.getByRole('button', {name: 'Run Action'}))
    expect(put).not.toHaveBeenCalled()
    expect(mockRefetchQueries).not.toHaveBeenCalled()
    expect(archive.changeStack.length).toBe(0)
    expect(archive.archive.test_quantity).toBe(true)
  })
})
