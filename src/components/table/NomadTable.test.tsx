import {render, screen, fireEvent} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'
import NomadTable from './NomadTable'
import {MRT_ColumnDef} from 'material-react-table'

// Mock the useRoute and useTable custom hooks
const mockRelativePath = vi.fn()
mockRelativePath.mockReturnValue('/mocked-path')
vi.mock('../../hooks/useRoute', () => ({
  useRoute: () => ({location: '/', relativePath: mockRelativePath}),
  useQuery: () => ({}),
}))

const mockGetPaginationChangeURL = vi.fn()
const mockGetSortingChangeURL = vi.fn()
vi.mock('../../hooks/useTableNavigation', () => ({
  useTableNavigation: () => ({
    getPaginationChangeURL: mockGetPaginationChangeURL,
    getSortingChangeURL: mockGetSortingChangeURL,
  }),
}))

const mockedNavigate = vi.fn()

vi.mock('wouter', () => ({
  useLocation: () => [null, mockedNavigate],
  Link: 'a',
}))

// Define mock data
const mockData = Array.from({length: 12}, (_, index) => ({
  upload_id: `${index + 1}`,
  upload_name: `Upload ${index + 1}`,
}))

const columns: MRT_ColumnDef[] = [
  {
    accessorKey: 'upload_id',
    header: 'ID',
    size: 150,
  },
  {
    accessorKey: 'upload_name',
    header: 'Name',
    size: 150,
  },
]

describe('NomadTable Component', () => {
  it('should render the table with data', () => {
    render(
      <NomadTable
        title='test table'
        columns={columns}
        paginationType='page'
        data={mockData.slice(0, 5)}
        rowCount={mockData.length}
        pageIndex={0}
        pageSize={5}
      />,
    )

    // Test whether the table renders correctly with data
    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()
  })
  it('go to next page should trigger navigation', () => {
    render(
      <NomadTable
        title='test table'
        columns={columns}
        paginationType='page'
        data={mockData.slice(0, 5)}
        rowCount={mockData.length}
        pageIndex={0}
        pageSize={5}
      />,
    )

    // Test whether the table renders correctly with data
    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()

    // we test all of the buttons more extensively in the TablePaginationActions component
    const nextPageButton = screen.getByTitle('Go to next page')

    fireEvent.click(nextPageButton)
    expect(mockGetPaginationChangeURL).toHaveBeenCalled()
  })
  it('sorting change should trigger navigation', () => {
    render(
      <NomadTable
        title='test table'
        columns={columns}
        paginationType='page'
        data={mockData.slice(0, 5)}
        rowCount={mockData.length}
        pageIndex={0}
        pageSize={5}
      />,
    )

    // Test whether the table renders correctly with data
    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()

    const elements = screen.getAllByRole('button', {
      name: 'Unsorted',
    })

    fireEvent.click(elements[0])
    expect(mockGetSortingChangeURL).toHaveBeenCalled()
  })
  it('pagination should be disabled', () => {
    render(
      <NomadTable
        title='test table'
        columns={columns}
        paginationType='none'
        data={mockData.slice(0, 5)}
        rowCount={mockData.length}
        pageIndex={0}
        pageSize={5}
      />,
    )

    // Test whether the table renders correctly with data
    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()
    const nextPageElement = screen.queryByTitle('Go to next page')
    expect(nextPageElement).toBeNull()
    const rowsPerPageElement = screen.queryByText('Rows per page')
    expect(rowsPerPageElement).toBeNull()
  })
})
