import {render, screen, fireEvent} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import TablePaginationActions from './TablePaginationActions'

const mockGetPaginationChangeURL = vi.fn()

vi.mock('../../hooks/useTableNavigation', () => ({
  useTableNavigation: () => ({
    getPaginationChangeURL: mockGetPaginationChangeURL,
  }),
}))

vi.mock('wouter', () => ({
  Link: 'a',
}))

describe('TablePaginationActions', () => {
  it('clicking pagination buttons triggers the expected actions', () => {
    const props = {
      count: 100,
      page: 2,
      rowsPerPage: 10,
      onPageChange: vi.fn(),
    }

    render(<TablePaginationActions {...props} />)

    fireEvent.click(screen.getByLabelText('first page'))
    expect(mockGetPaginationChangeURL).toHaveBeenNthCalledWith(1, {
      pageIndex: 0,
      pageSize: 10,
    })
    fireEvent.click(screen.getByLabelText('previous page'))
    expect(mockGetPaginationChangeURL).toHaveBeenNthCalledWith(2, {
      pageIndex: 1,
      pageSize: 10,
    })
    fireEvent.click(screen.getByLabelText('next page'))
    expect(mockGetPaginationChangeURL).toHaveBeenNthCalledWith(3, {
      pageIndex: 3,
      pageSize: 10,
    })
    fireEvent.click(screen.getByLabelText('last page'))
    expect(mockGetPaginationChangeURL).toHaveBeenNthCalledWith(4, {
      pageIndex: 9,
      pageSize: 10,
    })
  })
  it('next buttons are enabled and prev buttons are disabled on first page', () => {
    const props = {
      count: 100,
      page: 0,
      rowsPerPage: 10,
      onPageChange: vi.fn(),
    }

    render(<TablePaginationActions {...props} />)

    const firstPageButton = screen.getByLabelText('first page')
    const previousPageButton = screen.getByLabelText('previous page')
    const nextPageButton = screen.getByLabelText('next page')
    const lastPageButton = screen.getByLabelText('last page')
    expect(firstPageButton.getAttribute('aria-disabled')).toEqual('true')
    expect(previousPageButton.getAttribute('aria-disabled')).toEqual('true')
    expect(nextPageButton.getAttribute('aria-disabled')).toEqual(null)
    expect(lastPageButton.getAttribute('aria-disabled')).toEqual(null)
  })
  it('next buttons are disabled and prev buttons are enabled on last page', () => {
    const props = {
      count: 10,
      page: 1,
      rowsPerPage: 5,
      onPageChange: vi.fn(),
    }

    render(<TablePaginationActions {...props} />)

    const firstPageButton = screen.getByLabelText('first page')
    const previousPageButton = screen.getByLabelText('previous page')
    const nextPageButton = screen.getByLabelText('next page')
    const lastPageButton = screen.getByLabelText('last page')
    expect(firstPageButton.getAttribute('aria-disabled')).toEqual(null)
    expect(previousPageButton.getAttribute('aria-disabled')).toEqual(null)
    expect(nextPageButton.getAttribute('aria-disabled')).toEqual('true')
    expect(lastPageButton.getAttribute('aria-disabled')).toEqual('true')
  })
})
