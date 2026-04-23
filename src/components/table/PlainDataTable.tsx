import {useCallback, useMemo, useState} from 'react'

import ControlledDataTable, {
  BaseTableData,
  Pagination,
  TableProps,
} from './ControlledDataTable'

export type UncontrolledTableProps<TData extends BaseTableData> = Omit<
  TableProps<TData>,
  'paginationType'
>

function getValueAtPath<TData extends BaseTableData>(
  data: TData,
  path: string,
): unknown {
  return path
    .split('.')
    .reduce<unknown>(
      (current, segment) =>
        current && typeof current === 'object'
          ? (current as Record<string, unknown>)[segment]
          : undefined,
      data,
    )
}

export default function PlainDataTable<TData extends BaseTableData>({
  data,
  columns,
  ...tableProps
}: UncontrolledTableProps<TData>) {
  const [pagination, setPagination] = useState({
    page_size: data.length,
    total: data.length,
    page: 1,
  } as Pagination)

  const handlePaginationChange = useCallback(
    (update: Partial<Pagination>) => {
      setPagination((prev) => ({...prev, ...update}))
    },
    [setPagination],
  )

  const sortedData = useMemo(() => {
    const orderBy = pagination.order_by
    if (orderBy === undefined) {
      return data
    }

    const sortColumn = columns.find(
      (column) => (column.id ?? column.accessorKey) === orderBy,
    )

    const getSortValue = (row: TData) => {
      if (sortColumn?.accessorFn) {
        return sortColumn.accessorFn(row)
      }

      if (typeof sortColumn?.accessorKey === 'string') {
        return getValueAtPath(row, sortColumn.accessorKey)
      }

      return row[orderBy]
    }

    return data.toSorted((a, b) => {
      const aValue = getSortValue(a)
      const bValue = getSortValue(b)
      const order = pagination.order === 'asc' ? -1 : 1
      const aString = aValue == null ? '' : String(aValue)
      const bString = bValue == null ? '' : String(bValue)
      return aString.localeCompare(bString, undefined, {numeric: true}) * order
    })
  }, [pagination.order_by, pagination.order, data, columns])

  return (
    <ControlledDataTable
      columns={columns}
      paginationType='none'
      data={sortedData}
      pagination={pagination}
      onPaginationChange={handlePaginationChange}
      {...tableProps}
    />
  )
}
