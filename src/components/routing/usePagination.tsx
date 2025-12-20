import {useNavigate, useSearch} from '@tanstack/react-router'
import {useCallback} from 'react'

import {PaginationResponse} from '../../models/UploadProcDataQueryResponse'
import {Pagination} from '../table/ControlledDataTable'

type PaginationUpdate = Partial<
  Pick<Pagination, 'page' | 'page_size' | 'order' | 'order_by' | 'total'>
>

export const defaultPagination = {
  page: 1,
  page_size: 20,
}

export default function usePagination(
  paginationResponse?: PaginationResponse,
): [Pagination, (update: PaginationUpdate) => void] {
  const navigate = useNavigate()
  const search = useSearch({strict: false}) as unknown as Pagination
  const pagination: Pagination = {
    ...defaultPagination,
    ...search,
  }
  if (paginationResponse) {
    pagination.total = paginationResponse.total
  }

  const setPagination = useCallback(
    (update: PaginationUpdate) => {
      navigate({
        to: '.',
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        search: (prev: any) => ({
          ...prev,
          ...update,
        }),
      })
    },
    [navigate],
  )

  return [pagination, setPagination]
}
