import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import React from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useApp} from '../../../hooks/useApp'
import QueryEditQuantity from './QueryEditQuantity'

// Mock the hooks and components
vi.mock('../../../hooks/useApp', () => ({
  useApp: vi.fn(),
}))

vi.mock('../../../legacy/components/search/SearchContext', () => ({
  SearchContext: ({children}: React.PropsWithChildren) => (
    <div data-testid='search-context'>{children}</div>
  ),
  useSearchContext: () => ({
    useFilters: () => ({}),
    useApiData: () => ({
      response: {query: {}, pagination: {}, owner: 'visible'},
    }),
    useResults: () => ({data: []}),
    filterData: {},
  }),
}))

vi.mock('../../../legacy/components/search/SearchPage', () => ({
  __esModule: true,
  default: () => <div data-testid='search-page'>Search Page Content</div>,
}))

describe('QueryEditQuantity', () => {
  const mockOnChange = vi.fn()
  const mockAppData = {
    app: {
      resource: 'entries',
      pagination: {},
      columns: [],
      rows: {},
      menu: {},
      search_syntaxes: {},
    },
    searchQuantities: {},
  }

  beforeEach(() => {
    vi.mocked(useApp).mockReturnValue({
      data: mockAppData,
      isLoading: false,
    } as unknown as ReturnType<typeof useApp>)
    mockOnChange.mockClear()
  })

  it('renders correctly with initial tags', () => {
    const value = {
      filters: {
        'results.material.elements': ['Fe', 'O'],
        visibility: 'public',
      },
    }
    render(
      <QueryEditQuantity
        label='Test Query'
        value={value}
        onChange={mockOnChange}
      />,
    )

    expect(screen.getByText('results.material.elements:Fe')).toBeInTheDocument()
    expect(screen.getByText('results.material.elements:O')).toBeInTheDocument()
    expect(screen.getByText('visibility:public')).toBeInTheDocument()
  })

  it('opens search dialog on click', async () => {
    render(<QueryEditQuantity label='Test Query' onChange={mockOnChange} />)

    const searchButton = screen.getByTitle('Search dialog')
    fireEvent.click(searchButton)

    await waitFor(() => {
      expect(screen.getByTestId('search-page')).toBeInTheDocument()
    })
  })

  it('calls onChange with cleared value', () => {
    const value = {filters: {key: 'value'}}
    render(
      <QueryEditQuantity
        label='Test Query'
        value={value}
        onChange={mockOnChange}
      />,
    )

    const clearButton = screen.getByTitle('Clear results')
    fireEvent.click(clearButton)

    expect(mockOnChange).toHaveBeenCalledWith(undefined)
  })
})
