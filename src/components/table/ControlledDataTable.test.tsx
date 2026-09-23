import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import ControlledDataTable, {ColumnDef, Pagination} from './ControlledDataTable'

type Row = {id: string}

const columns: ColumnDef<Row>[] = [{accessorKey: 'id', header: 'ID'}]

const rows = (count: number): Row[] =>
  Array.from({length: count}, (_, index) => ({id: `row-${index}`}))

function renderTable(
  pagination: Pagination,
  data: Row[],
  onPaginationChange = vi.fn(),
  paginationLoading = false,
) {
  render(
    <ControlledDataTable<Row>
      columns={columns}
      data={data}
      pagination={pagination}
      onPaginationChange={onPaginationChange}
      paginationType='page'
      paginationAPIType='cursor'
      paginationLoading={paginationLoading}
    />,
  )

  return onPaginationChange
}

describe('ControlledDataTable cursor pagination', () => {
  it('loads the next cursor and reports the number of rendered rows', () => {
    const onPaginationChange = renderTable(
      {
        page: 1,
        page_size: 2,
        total: 4,
        next_page_after_value: 'cursor-2',
      },
      rows(2),
    )

    expect(screen.getByText('2 of 4')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', {name: 'Load More'}))

    expect(onPaginationChange).toHaveBeenCalledWith({
      page_after_value: 'cursor-2',
    })
  })

  it('does not offer a no-op load-more action without a next cursor', () => {
    const onPaginationChange = renderTable(
      {
        page: 1,
        page_size: 2,
        total: 4,
      },
      rows(2),
    )

    const loadMore = screen.getByRole('button', {name: 'Load More'})
    expect(loadMore).toBeDisabled()
    fireEvent.click(loadMore)

    expect(onPaginationChange).not.toHaveBeenCalled()
  })

  it('does not request the same cursor twice', () => {
    const onPaginationChange = renderTable(
      {
        page: 1,
        page_size: 2,
        total: 4,
        page_after_value: 'cursor-2',
        next_page_after_value: 'cursor-2',
      },
      rows(2),
      vi.fn(),
    )

    const loadMore = screen.getByRole('button', {name: 'Load More'})
    expect(loadMore).toBeDisabled()
    fireEvent.click(loadMore)

    expect(onPaginationChange).not.toHaveBeenCalled()
  })

  it('disables load more while a cursor request is in flight', () => {
    const onPaginationChange = vi.fn()
    renderTable(
      {
        page: 1,
        page_size: 2,
        total: 4,
        next_page_after_value: 'cursor-2',
      },
      rows(2),
      onPaginationChange,
      true,
    )

    const loadMore = screen.getByRole('button', {
      name: 'Load More (loading)',
    })
    expect(loadMore).toBeDisabled()
    expect(loadMore).toHaveAttribute('aria-busy', 'true')
    fireEvent.click(loadMore)

    expect(onPaginationChange).not.toHaveBeenCalled()
  })
})

describe('ControlledDataTable row clicks', () => {
  it('calls onRowClick when a non-interactive cell descendant is clicked', () => {
    const onRowClick = vi.fn()

    render(
      <ControlledDataTable<Row>
        columns={columns}
        data={rows(1)}
        pagination={{page: 1, page_size: 10, total: 1}}
        paginationType='none'
        onRowClick={onRowClick}
      />,
    )

    fireEvent.click(screen.getByText('row-0'))

    expect(onRowClick).toHaveBeenCalledWith({id: 'row-0'})
  })

  it('does not call onRowClick when an interactive child is clicked', () => {
    const onRowClick = vi.fn()

    render(
      <ControlledDataTable<Row>
        columns={[
          {
            accessorKey: 'id',
            header: 'ID',
            Cell: () => (
              <button data-testid='external-action' type='button'>
                External action
              </button>
            ),
          },
        ]}
        data={rows(1)}
        pagination={{page: 1, page_size: 10, total: 1}}
        paginationType='none'
        onRowClick={onRowClick}
      />,
    )

    fireEvent.click(screen.getByTestId('external-action'))

    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('reports row hover and focus lifecycle events', () => {
    const onRowHover = vi.fn()
    const onRowHoverEnd = vi.fn()
    const onRowFocus = vi.fn()
    const onRowBlur = vi.fn()

    render(
      <ControlledDataTable<Row>
        columns={columns}
        data={rows(1)}
        pagination={{page: 1, page_size: 10, total: 1}}
        paginationType='none'
        onRowHover={onRowHover}
        onRowHoverEnd={onRowHoverEnd}
        onRowFocus={onRowFocus}
        onRowBlur={onRowBlur}
      />,
    )

    const row = screen.getByRole('row', {name: 'row-0'})
    fireEvent.mouseEnter(row)
    fireEvent.mouseLeave(row)
    fireEvent.focus(row)
    fireEvent.blur(row)

    expect(onRowHover).toHaveBeenCalledWith({id: 'row-0'})
    expect(onRowHoverEnd).toHaveBeenCalledWith({id: 'row-0'})
    expect(onRowFocus).toHaveBeenCalledWith({id: 'row-0'})
    expect(onRowBlur).toHaveBeenCalledWith({id: 'row-0'})
  })

  it('uses stable row classes for clickable and disabled rows', () => {
    const {rerender} = render(
      <ControlledDataTable<Row>
        columns={columns}
        data={rows(1)}
        pagination={{page: 1, page_size: 10, total: 1}}
        paginationType='none'
        onRowClick={vi.fn()}
      />,
    )

    const clickable = screen.getByRole('row', {name: 'row-0'})
    expect(clickable.className).toContain('bodyRowClickable')

    rerender(
      <ControlledDataTable<Row>
        columns={columns}
        data={rows(1)}
        pagination={{page: 1, page_size: 10, total: 1}}
        paginationType='none'
        onRowClick={vi.fn()}
        isDisabledRow={() => true}
      />,
    )

    const disabled = screen.getByRole('row', {name: 'row-0'})
    expect(disabled.className).toContain('bodyRowDisabled')
    expect(disabled.className).not.toContain('bodyRowClickable')
  })
})
