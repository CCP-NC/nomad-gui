import {PaginationResponse} from '../../models/UploadProcDataQueryResponse'
import usePagination from '../routing/usePagination'
import ControlledDataTable, {
  BaseTableData,
  TableProps,
} from './ControlledDataTable'

export type RoutingTableProps<TData extends BaseTableData> = Omit<
  TableProps<TData>,
  'pagination'
> & {
  pagination?: PaginationResponse
}

function RoutingTable<TData extends BaseTableData>(
  props: RoutingTableProps<TData>,
) {
  const [pagination, setPagination] = usePagination(props.pagination)

  return (
    <ControlledDataTable
      {...props}
      pagination={pagination}
      onPaginationChange={setPagination}
    />
  )
}

export default RoutingTable
