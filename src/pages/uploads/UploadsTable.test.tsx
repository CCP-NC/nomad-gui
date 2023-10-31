import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import UploadsTable from './UploadsTable'

// Mock the useRoute and useTable custom hooks
const mockRelativePath = vi.fn()
mockRelativePath.mockReturnValue('/mocked-path')
vi.mock('../../hooks/useRoute', () => ({
  useRoute: () => ({location: '/', relativePath: mockRelativePath}),
  useQuery: () => ({}),
}))

vi.mock('../../hooks/useSearch.tsx', () => ({
  default: vi.fn().mockReturnValue({}),
}))

const mockGetPaginationChangeURL = vi.fn()
const mockGetSortingChangeURL = vi.fn()
vi.mock('../../components/table/useTableNavigation', () => ({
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

describe('UploadsTable Component', () => {
  it('should render the table with data', () => {
    render(
      <UploadsTable
        title='test title'
        subtitle='test subtitle'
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
      <UploadsTable
        title='test title'
        subtitle='test subtitle'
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
      <UploadsTable
        title='test title'
        subtitle='test subtitle'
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
})
