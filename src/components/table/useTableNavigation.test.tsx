import {renderHook} from '@testing-library/react'
import {expect, vi} from 'vitest'

import * as moduleWithUseSearch from '../../hooks/useSearch'
import {JSONObject} from '../../utils/types'
import {useTableNavigation} from './useTableNavigation'

vi.mock('../../hooks/useRoute', () => ({
  useRoute: () => ({location: '/'}),
  useQuery: () => ({}),
}))
const mockedNavigate = vi.fn()

vi.mock('wouter', () => ({
  useLocation: () => [null, mockedNavigate],
}))

describe('useTableNavigation Hook', () => {
  const scenarios = [
    {
      name: 'pagination change',
      method: 'pagination',
      input: {
        newPagination: {
          pageIndex: 2,
          pageSize: 20,
        },
        expectedURL: '/?page=3&page_size=20',
      },
      mockUseSearch: {},
    },
    {
      name: 'sorting change',
      method: 'sorting',
      input: {
        newSorting: [
          {
            id: 'col1',
            desc: false,
          },
        ],
        expectedURL: '/?order=asc&order_by=col1',
      },
      mockUseSearch: {},
    },
    {
      name: 'remove sorting parameters when sorting is empty',
      method: 'sorting',
      input: {
        newSorting: [],
        expectedURL: '/?',
      },
      mockUseSearch: {
        order_by: 'col1',
        order: 'desc',
      },
    },
    {
      name: 'update existing search params when new sorting is provided',
      method: 'sorting',
      input: {
        newSorting: [
          {
            id: 'col2',
            desc: false,
          },
        ],
        expectedURL: '/?order_by=col2&order=asc',
      },
      mockUseSearch: {
        order_by: 'col1',
        order: 'desc',
      },
    },
    {
      name: 'update existing search params when new pagination is provided',
      method: 'pagination',
      input: {
        newPagination: {
          pageIndex: 2,
          pageSize: 20,
        },
        expectedURL: '/?page=3&page_size=20',
      },
      mockUseSearch: {
        page: 4,
        page_size: 10,
      },
    },
    {
      name: 'not update sorting params when new pagination is provided',
      method: 'pagination',
      input: {
        newPagination: {
          pageIndex: 2,
          pageSize: 20,
        },
        expectedURL: '/?order_by=col1&order=desc&page=3&page_size=20',
      },
      mockUseSearch: {
        order_by: 'col1',
        order: 'desc',
        page: 4,
        page_size: 10,
      },
    },
    {
      name: 'not update pagination params when new sorting is provided',
      method: 'sorting',
      input: {
        newSorting: [
          {
            id: 'col2',
            desc: false,
          },
        ],
        expectedURL: '/?order_by=col2&order=asc&page=4&page_size=10',
      },
      mockUseSearch: {
        order_by: 'col1',
        order: 'desc',
        page: 4,
        page_size: 10,
      },
    },
  ]

  test.each(scenarios)(
    'should generate URL correctly',
    ({
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      name,
      method,
      input: {newPagination, newSorting, expectedURL},
      mockUseSearch,
    }) => {
      vi.spyOn(moduleWithUseSearch, 'default').mockImplementation(
        () => mockUseSearch as JSONObject,
      )

      const {result} = renderHook(() => useTableNavigation())
      const newState = newPagination || newSorting
      let url
      if (newState) {
        // pagination is an object, sorting is an array
        if (method === 'pagination' && !Array.isArray(newState)) {
          url = result.current.getPaginationChangeURL(newState)
        } else if (method === 'sorting' && Array.isArray(newState)) {
          url = result.current.getSortingChangeURL(newState)
        }
      }
      expect(url).toBe(expectedURL)
    },
  )
})
