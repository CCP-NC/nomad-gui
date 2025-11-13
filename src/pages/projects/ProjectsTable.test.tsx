import {act, fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import ProjectsTable from './ProjectsTable'
import projectsRoute from './projectsRoute'

const setPaginate = vi.fn()
const navigate = vi.fn()

vi.mock('../../components/routing/usePagination', () => ({
  validatePaginationSearch: () => {},
  default: () => [
    {
      page: 1,
      per_page: 10,
      page_size: 50,
      total: 100,
    },
    setPaginate,
  ],
}))

vi.mock('../../components/routing/useRoute', () => ({
  default: () => ({
    navigate,
    search: {},
    url: () => '/',
    route: projectsRoute,
    response: Array.from({length: 12}, (_, index) => ({
      upload_id: `${index + 1}`,
      upload_name: `Project ${index + 1}`,
    })),
  }),
}))

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ProjectsTable Component', () => {
  it('should render the table with data', () => {
    render(<ProjectsTable />)

    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()
  })
  it('go to next page should trigger navigation', () => {
    render(<ProjectsTable />)

    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()

    const nextPageButton = screen.getByText('Load More')
    act(() => fireEvent.click(nextPageButton))
    expect(setPaginate).toHaveBeenCalledWith({page_size: 100})
  })
  it('sorting change should trigger navigation', () => {
    render(<ProjectsTable />)

    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()

    const elements = screen.getAllByRole('button', {
      name: 'Sort by Name descending',
    })

    fireEvent.click(elements[0])
    expect(setPaginate).toHaveBeenCalledWith({
      order: 'desc',
      order_by: 'upload_name',
    })
  })
})
