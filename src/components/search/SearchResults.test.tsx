import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {Provider} from 'jotai'
import {beforeEach, describe, expect, test, vi} from 'vitest'

import useApi from '../../api/useApi'
import {NorthToolsProvider} from '../../hooks/NorthToolsProvider'
import useAuth from '../../hooks/useAuth'
import {useTools} from '../../hooks/useTools'
import {Filter} from '../../legacy/components/search/Filter'
import {DType} from '../../legacy/utils'
import {mockTools, mockWindowOpen, northApiMock} from '../north/northTestUtils'
import UnitProvider from '../units/UnitProvider'
import {SearchContext} from './SearchContext'
import {SearchResults, SearchResultsProps} from './SearchResults'

vi.mock('../routing/useRoute', () => ({
  default: () => ({
    navigate: vi.fn(),
  }),
}))

const mockNavigate = vi.fn()
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-router')>()),
  useNavigate: () => mockNavigate,
}))

vi.mock('../../hooks/useTools', () => ({
  useTools: vi.fn(),
}))

vi.mock('../../hooks/useAuth', () => ({
  default: vi.fn(() => ({})),
}))

vi.mock('../../api/useApi', () => {
  const api = {get: vi.fn(), post: vi.fn(), delete: vi.fn()}
  return {default: vi.fn(() => api)}
})

const mockUseTools = vi.mocked(useTools)
const mockUseAuth = vi.mocked(useAuth)
const mockedUseApi = vi.mocked(useApi)

vi.mock('./SearchContext', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...(actual as object),
    useSearchContext: () => ({
      ...(actual as {useSearchContext: () => object}).useSearchContext(),
      useResults: vi.fn(() => ({
        data: [
          {
            entry_id: 'entry-1',
            my_boolean: true,
            my_float: 1.2345678,
            my_float_array: [1.2345, 2.3456],
            repeated_section: [{my_float: 1.2345}, {my_float: 2.3456}],
            repeated_section_outer: [
              {
                repeated_section_inner: [
                  {my_float: 1.2345},
                  {my_float: 2.3456},
                ],
              },
              {
                repeated_section_inner: [{my_float: 3.456}],
              },
            ],
            my_url: 'https://example.com',
            upload_id: 'test_upload_id',
            data: {
              my_float: 1.2345678,
              notebook_file: 'test.ipynb',
            },
          },
        ],
        pagination: {total: 1},
        setPagination: () => {},
      })),
    }),
  }
})

const initialSearchQuantities = {
  my_float: new Filter(
    undefined,
    {
      quantity: 'my_float',
      dtype: DType.Float,
    },
    undefined,
  ),
  my_boolean: new Filter(
    undefined,
    {
      quantity: 'my_boolean',
      dtype: DType.Boolean,
    },
    undefined,
  ),
  my_float_array: new Filter(
    undefined,
    {
      quantity: 'my_float_array',
      dtype: DType.Float,
      shape: '*',
    },
    undefined,
  ),
  'repeated_section.my_float': new Filter(
    undefined,
    {
      quantity: 'repeated_section.my_float',
      dtype: DType.Float,
    },
    undefined,
  ),
  'repeated_section_outer.repeated_section_inner.my_float': new Filter(
    undefined,
    {
      quantity: 'repeated_section_outer.repeated_section_inner.my_float',
      dtype: DType.Float,
    },
    undefined,
  ),
  'data.my_float#my_plugin.schema_packages.my_schema.MySchema.my_float':
    new Filter(
      undefined,
      {
        quantity:
          'data.my_float#my_plugin.schema_packages.my_schema.MySchema.my_float',
        dtype: DType.Float,
      },
      undefined,
    ),
}

interface ColumnConfig {
  search_quantity: string
  selected: boolean
  title?: string
  format?: {decimals: number}
}

describe('test search columns', () => {
  test.each([
    [
      'boolean scalar',
      {search_quantity: 'my_boolean', selected: true} as ColumnConfig,
      'My boolean',
      'True',
      true,
    ],
    [
      'float scalar',
      {
        search_quantity: 'my_float',
        selected: true,
        format: {decimals: 2},
      } as ColumnConfig,
      'My float',
      '1.23',
      true,
    ],
    [
      'float from repeating section',
      {
        search_quantity: 'repeated_section[*].my_float',
        selected: true,
        format: {decimals: 2},
      } as ColumnConfig,
      'My float',
      '1.23, 2.35',
      false,
    ],
    [
      'float from nested repeating section',
      {
        search_quantity:
          'repeated_section_outer[*].repeated_section_inner[*].my_float',
        selected: true,
        format: {decimals: 2},
      } as ColumnConfig,
      'My float',
      '1.23, 2.35, 3.46',
      false,
    ],
    [
      'float from array',
      {
        search_quantity: 'my_float_array',
        selected: true,
        format: {decimals: 2},
      } as ColumnConfig,
      'My float array',
      '1.23, 2.35',
      false,
    ],
    [
      'custom title',
      {
        search_quantity: 'my_float',
        title: 'Custom',
        selected: true,
        format: {decimals: 2},
      } as ColumnConfig,
      'Custom',
      '1.23',
      true,
    ],
    [
      'custom quantity',
      {
        search_quantity:
          'data.my_float#my_plugin.schema_packages.my_schema.MySchema.my_float',
        selected: true,
        format: {decimals: 2},
      } as ColumnConfig,
      'My float',
      '1.23',
      true,
    ],
  ])(
    '%s',
    async (
      name: string,
      column: ColumnConfig,
      expected_title: string,
      expected_value: string,
      sortable: boolean,
    ) => {
      const queryClient = new QueryClient()
      render(
        <QueryClientProvider client={queryClient}>
          <Provider>
            <UnitProvider>
              <SearchContext
                id='entries'
                initialSearchQuantities={initialSearchQuantities}
                initialColumns={[column]}
              >
                <SearchResults />
              </SearchContext>
            </UnitProvider>
          </Provider>
        </QueryClientProvider>,
      )

      screen.getByText(expected_title)
      const valueElement = screen.getByText(expected_value)
      expect(valueElement).toHaveAttribute('title', expected_value)

      const pattern = new RegExp(`Sort by ${expected_title} descending`, 'i')
      const sortButton = screen.queryByRole('button', {
        name: pattern,
      })

      if (sortable) {
        expect(sortButton).not.toBeNull()
      } else {
        expect(sortButton).toBeNull()
      }
    },
  )

  test('exposes a keyboard-accessible entry navigation target for each result', () => {
    const queryClient = new QueryClient()
    render(
      <QueryClientProvider client={queryClient}>
        <Provider>
          <UnitProvider>
            <SearchContext
              id='entries'
              initialSearchQuantities={initialSearchQuantities}
              initialColumns={[{search_quantity: 'my_boolean', selected: true}]}
            >
              <SearchResults />
            </SearchContext>
          </UnitProvider>
        </Provider>
      </QueryClientProvider>,
    )

    const entryRow = screen.getByRole('row', {
      name: 'Open entry entry-1',
    })
    expect(entryRow).toHaveAttribute('tabindex', '0')
  })
})

describe('test row actions', () => {
  const projectId = 'test-id'
  const column = {
    search_quantity: 'my_float',
    selected: true,
    format: {decimals: 2},
  } as ColumnConfig

  beforeEach(() => {
    vi.clearAllMocks()
    mockUseTools.mockReturnValue({
      data: mockTools,
    } as unknown as ReturnType<typeof useTools>)
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
    } as unknown as ReturnType<typeof useAuth>)
    mockedUseApi.mockReturnValue(
      northApiMock('stopped', `uploads/${projectId}`),
    )
  })

  const renderWithActions = (actions: Record<string, unknown>) => {
    const queryClient = new QueryClient()
    render(
      <QueryClientProvider client={queryClient}>
        <Provider>
          <UnitProvider>
            <NorthToolsProvider>
              <SearchContext
                id='entries'
                initialSearchQuantities={initialSearchQuantities}
                initialColumns={[column]}
                initialRows={{actions: {enabled: true, ...actions}}}
              >
                <SearchResults />
              </SearchContext>
            </NorthToolsProvider>
          </UnitProvider>
        </Provider>
      </QueryClientProvider>,
    )
  }

  test('north action launches the tool at the resolved file path', async () => {
    renderWithActions({
      options: {
        launch: {
          type: 'north',
          tool_name: 'jupyter',
          filepath: 'data.notebook_file#X',
        },
      },
    })

    const button = screen.getByRole('button', {name: /open in jupyter/i})
    await userEvent.click(button)

    await waitFor(() => {
      expect(mockWindowOpen).toHaveBeenCalledWith(
        'https://north-base.com/user/test/jupyter/lab/tree/uploads/test-id?file-browser-path=/uploads/test-id/test.ipynb',
        'jupyter',
      )
    })
  })

  test('url action renders a link to the resolved href', async () => {
    renderWithActions({
      options: {open: {type: 'url', path: 'my_url'}},
    })
    screen.getByText('Actions')
    const link = screen.getByRole('link')
    expect(link.getAttribute('href')).toBe('https://example.com')
  })

  test('actions given as items are rendered', async () => {
    renderWithActions({
      items: [{type: 'url', path: 'my_url'}],
    })
    screen.getByText('Actions')
    const link = screen.getByRole('link')
    expect(link.getAttribute('href')).toBe('https://example.com')
  })

  describe('voila', () => {
    const voilaAction = {
      items: [
        {
          type: 'north',
          tool_name: 'voila',
          filepath: 'data.notebook_file#X',
        },
      ],
    }

    beforeEach(() => {
      mockUseTools.mockReturnValue({
        data: {
          ...mockTools,
          voila: {
            ...mockTools.jupyter,
            name: 'voila',
            title: 'voila',
            path_prefix: 'voila/render',
          },
        },
      } as unknown as ReturnType<typeof useTools>)
    })

    test('appends the file path to the tool URL', async () => {
      mockedUseApi.mockReturnValue(
        northApiMock('stopped', `uploads/${projectId}`, 'voila'),
      )
      renderWithActions(voilaAction)

      await userEvent.click(
        screen.getByRole('button', {name: /open in voila/i}),
      )

      await waitFor(() => {
        expect(mockWindowOpen).toHaveBeenCalledWith(
          'https://north-base.com/user/test/voila/voila/render/uploads/test-id/test.ipynb',
          'voila',
        )
      })
    })

    test('shows the configured icon', () => {
      mockedUseApi.mockReturnValue(
        northApiMock('stopped', `uploads/${projectId}`, 'voila'),
      )
      renderWithActions({
        items: [{...voilaAction.items[0], icon: 'rocket_launch'}],
      })

      const button = screen.getByRole('button', {name: /open in voila/i})
      expect(
        button.querySelector('[data-testid="RocketLaunchIcon"]'),
      ).not.toBeNull()
    })

    test('opens a tool that was started elsewhere', async () => {
      const api = northApiMock('running', `uploads/${projectId}`, 'voila')
      mockedUseApi.mockReturnValue(api)
      renderWithActions(voilaAction)

      await userEvent.click(
        screen.getByRole('button', {name: /open in voila/i}),
      )
      await userEvent.click(
        await screen.findByRole('button', {name: /open voila/i}),
      )

      await waitFor(() => {
        expect(mockWindowOpen).toHaveBeenCalledWith(
          'https://north-base.com/user/test/voila/voila/render/uploads/test-id/test.ipynb',
          'voila',
        )
      })
      expect(api.post).toHaveBeenCalledWith(
        'north/voila?upload_id=test_upload_id',
      )
    })
  })
})

describe('test row links', () => {
  const processingMessage = 'This project is still processing.'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  const renderResults = (props: SearchResultsProps = {}) => {
    const queryClient = new QueryClient()
    const ui = (props: SearchResultsProps) => (
      <QueryClientProvider client={queryClient}>
        <Provider>
          <UnitProvider>
            <SearchContext
              id='entries'
              initialSearchQuantities={initialSearchQuantities}
              initialColumns={[{search_quantity: 'my_boolean', selected: true}]}
            >
              <SearchResults {...props} />
            </SearchContext>
          </UnitProvider>
        </Provider>
      </QueryClientProvider>
    )
    const {rerender} = render(ui(props))
    return {rerender: (props: SearchResultsProps) => rerender(ui(props))}
  }

  test('links rows relatively by default', async () => {
    renderResults()
    await userEvent.click(screen.getByText('True'))
    expect(mockNavigate).toHaveBeenCalledWith({to: 'entry-1'})
  })

  test('uses the row link override', async () => {
    renderResults({
      getRowLink: (row) => ({to: `/apps/entries/${row.entry_id}`}),
    })
    await userEvent.click(screen.getByText('True'))
    expect(mockNavigate).toHaveBeenCalledWith({to: '/apps/entries/entry-1'})
  })

  test('does not show a tooltip for enabled rows', async () => {
    renderResults({getRowDisabledReason: () => undefined})
    const row = screen.getByRole('row', {name: 'Open entry entry-1'})
    await userEvent.hover(row)
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  test('disables rows with a reason and shows it when hovering the row', async () => {
    const {rerender} = renderResults({
      getRowDisabledReason: () => processingMessage,
    })

    expect(screen.queryByRole('row', {name: 'Open entry entry-1'})).toBeNull()
    await userEvent.click(screen.getByText('True'))
    expect(mockNavigate).not.toHaveBeenCalled()

    await userEvent.hover(screen.getByText('True'))
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      processingMessage,
    )

    await userEvent.unhover(screen.getByText('True'))
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())

    // The tooltip closes by itself once the hovered row is no longer disabled
    await userEvent.hover(screen.getByText('True'))
    await screen.findByRole('tooltip')
    rerender({getRowDisabledReason: () => undefined})
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
    expect(screen.getByRole('row', {name: 'Open entry entry-1'})).toBeVisible()
  })
})
