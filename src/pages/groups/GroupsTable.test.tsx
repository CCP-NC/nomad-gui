import {screen, within} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import GroupsTable from './GroupsTable'

const setPaginate = vi.fn()

vi.mock('../../components/routing/usePagination', () => ({
  default: () => [
    {
      page: 1,
      per_page: 10,
      page_size: 12,
      total: 100,
    },
    setPaginate,
  ],
}))

const defaultProps = {
  data: {
    data: Array.from({length: 12}, (_, index) => ({
      group_id: `group${index}`,
      group_name: `Group ${index}`,
      owner: {user_id: `owner${index}`, name: `Owner ${index}`},
      members: [
        {user_id: `owner${index}`, name: `Owner ${index}`},
        {user_id: `member${index}`, name: `Member ${index}`},
      ],
    })),
    pagination: {
      page: 1,
      page_size: 10,
      total: 10,
    },
  },
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('GroupsTable Component', () => {
  it('should render data, sort by name, request more data', async () => {
    await renderWithRouter(<GroupsTable {...defaultProps} />)

    const table = screen.getByRole('table')
    expect(table).toBeVisible()

    const rows = within(table).getAllByRole('row')
    expect(rows).toHaveLength(13)

    const sortNameButton = screen.getByRole('button', {
      name: 'Sort by Name descending',
    })
    await sortNameButton.click()

    expect(setPaginate).toHaveBeenCalledWith({
      order: 'desc',
      order_by: 'group_name',
    })

    const nextPageButton = screen.getByText('Load More')
    await nextPageButton.click()
    expect(setPaginate).toHaveBeenCalledWith({page_size: 12 + 50})
  })
})
