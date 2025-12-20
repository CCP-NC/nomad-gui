import {act, fireEvent, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import ProjectsTable, {ProjectsResponse} from './ProjectsTable'

const mockSetPagination = vi.fn()

vi.mock('../../components/routing/usePagination', () => ({
  default: () => [
    {
      page: 1,
      per_page: 5,
      page_size: 50,
      total: 100,
    },
    mockSetPagination,
  ],
}))

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ProjectsTable Component', () => {
  const mockData: ProjectsResponse = {
    data: Array.from({length: 12}, (_, index) => ({
      upload_id: `${index + 1}`,
      upload_name: `Project ${index + 1}`,
    })),
    pagination: {
      page: 1,
      page_size: 50,
      total: 12,
    },
  }

  it('should render the table with data', async () => {
    await renderWithRouter(<ProjectsTable data={mockData} />)
    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()
  })
  it('go to next page should trigger navigation', async () => {
    await renderWithRouter(<ProjectsTable data={mockData} />)

    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()

    const nextPageButton = screen.getByText('Load More')
    act(() => fireEvent.click(nextPageButton))
    expect(mockSetPagination).toHaveBeenCalledWith({page_size: 100})
  })
  it('sorting change should trigger navigation', async () => {
    await renderWithRouter(<ProjectsTable data={mockData} />)

    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()

    const elements = screen.getAllByRole('button', {
      name: 'Sort by Name descending',
    })

    fireEvent.click(elements[0])
    expect(mockSetPagination).toHaveBeenCalledWith({
      order: 'desc',
      order_by: 'upload_name',
    })
  })
})
