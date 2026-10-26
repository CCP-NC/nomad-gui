import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {Provider} from 'jotai'
import {useMemo} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {queryKeys} from '../../api/queryKeys'
import {Filter} from '../../legacy/components/search/Filter'
import {DType} from '../../legacy/utils'
import UnitProvider from '../units/UnitProvider'
import {
  SearchContext,
  appendUniqueSearchResults,
  useSearchContext,
} from './SearchContext'
import {SearchResults} from './SearchResults'

const {api} = vi.hoisted(() => ({
  api: {
    query: vi.fn(),
  },
}))

vi.mock('../../api/useApi', () => ({
  default: () => api,
}))

function AggregationProbe({size = 10}: {size?: number}) {
  const {useAgg} = useSearchContext()
  const config = useMemo(() => ({type: 'terms', size}), [size])
  useAgg('my_float', true, 'default', config)
  return null
}

function ResultsProbe() {
  const {useResults} = useSearchContext()
  const {data, pagination} = useResults()
  return (
    <output data-testid='results-state'>
      {JSON.stringify({data, pagination})}
    </output>
  )
}

function RefreshProbe({queryClient}: {queryClient: QueryClient}) {
  const {refresh} = useSearchContext()
  return (
    <button
      onClick={async () => {
        await queryClient.invalidateQueries({
          queryKey: queryKeys.searchEntriesAll,
          refetchType: 'none',
        })
        refresh({noLoading: true})
      }}
    >
      refresh
    </button>
  )
}

function QueryControlProbe() {
  const {useUpdateFilter} = useSearchContext()
  const updateFilter = useUpdateFilter()

  return (
    <>
      <button
        onClick={() =>
          updateFilter([
            'text_search_contents',
            new Set(['machine learning']),
            'all',
          ])
        }
      >
        set-valid-query
      </button>
      <button
        onClick={() =>
          updateFilter([
            'text_search_contents',
            new Set(['zzzz-no-match-qa']),
            'all',
          ])
        }
      >
        set-no-match-query
      </button>
    </>
  )
}

describe('SearchContext results lifecycle', () => {
  it('appends cursor pages without duplicate entry rows', () => {
    expect(
      appendUniqueSearchResults(
        [{entry_id: 'entry-1'}, {entry_id: 'entry-2'}],
        [{entry_id: 'entry-2'}, {entry_id: 'entry-3'}],
      ),
    ).toEqual([
      {entry_id: 'entry-1'},
      {entry_id: 'entry-2'},
      {entry_id: 'entry-3'},
    ])
  })

  it('refreshes cached results without the loading indicator', async () => {
    let resultData = [{entry_id: 'entry-1'}]
    api.query.mockImplementation(async (search) => ({
      response: {
        data: resultData,
        pagination: {
          page_size: search.pagination.page_size,
          total: resultData.length,
        },
        aggregations: {},
      },
    }))

    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })
    render(
      <QueryClientProvider client={queryClient}>
        <Provider>
          <UnitProvider>
            <SearchContext
              initialSearchQuantities={{}}
              initialColumns={[{search_quantity: 'entry_id', selected: true}]}
              initialPagination={{page_size: 20}}
            >
              <ResultsProbe />
              <RefreshProbe queryClient={queryClient} />
            </SearchContext>
          </UnitProvider>
        </Provider>
      </QueryClientProvider>,
    )
    await waitFor(() =>
      expect(screen.getByTestId('results-state')).toHaveTextContent('entry-1'),
    )
    expect(api.query).toHaveBeenCalledTimes(1)
    expect(api.query.mock.calls[0][1]).not.toMatchObject({noLoading: true})

    resultData = [{entry_id: 'entry-1'}, {entry_id: 'entry-2'}]
    await userEvent.click(screen.getByRole('button', {name: 'refresh'}))
    await waitFor(() =>
      expect(screen.getByTestId('results-state')).toHaveTextContent('entry-2'),
    )
    expect(api.query).toHaveBeenCalledTimes(2)
    expect(api.query.mock.calls[1][1]).toMatchObject({noLoading: true})
  })

  it('requests hits after an aggregation-only request completes first', async () => {
    const resultData = [{entry_id: 'entry-1', my_float: 1.2}]
    api.query.mockImplementation(async (search) => ({
      response: {
        data: search.pagination.page_size === 0 ? [] : resultData,
        pagination: {
          page_size: search.pagination.page_size,
          total: resultData.length,
        },
        aggregations: {},
      },
    }))

    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })
    const initialSearchQuantities = {
      my_float: new Filter(
        undefined,
        {quantity: 'my_float', dtype: DType.Float},
        undefined,
      ),
    }
    const makeTree = (showResults: boolean) => (
      <QueryClientProvider client={queryClient}>
        <Provider>
          <UnitProvider>
            <SearchContext
              initialSearchQuantities={initialSearchQuantities}
              initialColumns={[{search_quantity: 'my_float', selected: true}]}
              initialPagination={{page_size: 20}}
            >
              <AggregationProbe />
              {showResults && <ResultsProbe />}
            </SearchContext>
          </UnitProvider>
        </Provider>
      </QueryClientProvider>
    )

    const {rerender} = render(makeTree(false))
    await waitFor(() => expect(api.query).toHaveBeenCalledTimes(1))
    expect(api.query.mock.calls[0][0].pagination.page_size).toBe(0)

    rerender(makeTree(true))
    await waitFor(() => expect(api.query).toHaveBeenCalledTimes(2))
    expect(api.query.mock.calls[1][0].pagination.page_size).toBe(20)
    await waitFor(() =>
      expect(screen.getByTestId('results-state')).toHaveTextContent('entry-1'),
    )
  })

  it('keeps hits when a later aggregation-only request is issued', async () => {
    const resultData = [{entry_id: 'entry-1', my_float: 1.2}]
    const requests: Array<{
      search: any
      resolve: (value: any) => void
    }> = []
    api.query.mockImplementation(
      (search) =>
        new Promise((resolve) => {
          requests.push({search, resolve})
        }),
    )

    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })
    const initialSearchQuantities = {
      my_float: new Filter(
        undefined,
        {quantity: 'my_float', dtype: DType.Float},
        undefined,
      ),
    }
    const response = (search: any) => ({
      response: {
        data: search.pagination.page_size === 0 ? [] : resultData,
        pagination: {
          page_size: search.pagination.page_size,
          total: resultData.length,
        },
        aggregations: {},
      },
    })
    const makeTree = (size: number) => (
      <QueryClientProvider client={queryClient}>
        <Provider>
          <UnitProvider>
            <SearchContext
              initialSearchQuantities={initialSearchQuantities}
              initialColumns={[{search_quantity: 'my_float', selected: true}]}
              initialPagination={{page_size: 20}}
            >
              <AggregationProbe size={size} />
              <ResultsProbe />
            </SearchContext>
          </UnitProvider>
        </Provider>
      </QueryClientProvider>
    )

    const {rerender} = render(makeTree(10))
    await waitFor(() => expect(requests).toHaveLength(1))
    expect(requests[0].search.pagination.page_size).toBe(20)

    // Change only the dashboard aggregation while the hits request is still
    // in flight. This is the ordering used by apps with several dashboard
    // widgets, including MOFs.
    rerender(makeTree(20))
    await waitFor(() => expect(requests).toHaveLength(2))
    expect(requests[1].search.pagination.page_size).toBe(0)

    requests[0].resolve(response(requests[0].search))
    requests[1].resolve(response(requests[1].search))

    await waitFor(() =>
      expect(screen.getByTestId('results-state')).toHaveTextContent('entry-1'),
    )
  })

  it('clears prior rows for an empty query response and ignores stale rows', async () => {
    const user = userEvent.setup()
    const hitRequests: Array<{
      search: any
      resolve: (value: any) => void
    }> = []
    api.query.mockImplementation((search) => {
      const response = {
        response: {
          data: [],
          pagination: {
            page_size: search.pagination.page_size,
            total: 0,
          },
          aggregations: {},
        },
      }

      // The context may request aggregations before the results consumer has
      // mounted. Those requests do not participate in this hits lifecycle.
      if (search.pagination.page_size === 0) return Promise.resolve(response)

      return new Promise((resolve) => {
        hitRequests.push({search, resolve})
      })
    })

    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })
    const initialSearchQuantities = {
      text_search_contents: new Filter(
        undefined,
        {
          quantity: 'text_search_contents',
          dtype: DType.String,
          multiple: true,
        },
        undefined,
      ),
    }
    const response = (data: any[], total: number) => ({
      response: {
        data,
        pagination: {page_size: 20, total},
        aggregations: {},
      },
    })

    render(
      <QueryClientProvider client={queryClient}>
        <Provider>
          <UnitProvider>
            <SearchContext
              initialSearchQuantities={initialSearchQuantities}
              initialColumns={[
                {
                  search_quantity: 'entry_id',
                  selected: true,
                },
              ]}
              initialPagination={{page_size: 20}}
            >
              <QueryControlProbe />
              <ResultsProbe />
              <SearchResults />
            </SearchContext>
          </UnitProvider>
        </Provider>
      </QueryClientProvider>,
    )

    await waitFor(() => expect(hitRequests).toHaveLength(1))
    hitRequests[0].resolve(response([{entry_id: 'entry-old'}], 1))
    await waitFor(() =>
      expect(screen.getByTestId('results-state')).toHaveTextContent(
        'entry-old',
      ),
    )

    // Let a valid query start, then issue the no-match query before the valid
    // response resolves. Resolve them in reverse order to exercise the
    // request queue and obsolete-response guard.
    await user.click(screen.getByRole('button', {name: 'set-valid-query'}))
    await waitFor(() => expect(hitRequests).toHaveLength(2))
    await user.click(screen.getByRole('button', {name: 'set-no-match-query'}))
    await waitFor(() => expect(hitRequests).toHaveLength(3))

    hitRequests[2].resolve(response([], 0))
    hitRequests[1].resolve(response([{entry_id: 'entry-stale'}], 1))

    await waitFor(() =>
      expect(screen.getByTestId('results-state')).toHaveTextContent(
        '"data":[],"pagination":{"page_size":20,"total":0',
      ),
    )
    expect(screen.getByTestId('search-results')).toHaveTextContent('no results')
    expect(screen.queryByText('entry-stale')).toBeNull()
  })

  it('preserves a generic API error for a free-text query', async () => {
    const user = userEvent.setup()
    let hitRequestCount = 0
    api.query.mockImplementation((search) => {
      if (search.pagination.page_size === 0) {
        return Promise.resolve({
          response: {
            data: [],
            pagination: {page_size: 0, total: 0},
            aggregations: {},
          },
        })
      }

      hitRequestCount += 1
      if (hitRequestCount === 1) {
        return Promise.resolve({
          response: {
            data: [{entry_id: 'entry-before-error'}],
            pagination: {page_size: 20, total: 1},
            aggregations: {},
          },
        })
      }

      return Promise.reject(new Error('API temporarily unavailable'))
    })

    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })
    const initialSearchQuantities = {
      text_search_contents: new Filter(
        undefined,
        {
          quantity: 'text_search_contents',
          dtype: DType.String,
          multiple: true,
        },
        undefined,
      ),
    }

    render(
      <QueryClientProvider client={queryClient}>
        <Provider>
          <UnitProvider>
            <SearchContext
              initialSearchQuantities={initialSearchQuantities}
              initialColumns={[
                {
                  search_quantity: 'entry_id',
                  selected: true,
                },
              ]}
              initialPagination={{page_size: 20}}
            >
              <QueryControlProbe />
              <SearchResults />
            </SearchContext>
          </UnitProvider>
        </Provider>
      </QueryClientProvider>,
    )

    await waitFor(() =>
      expect(screen.getByText('entry-before-error')).toBeInTheDocument(),
    )
    await user.click(screen.getByRole('button', {name: 'set-valid-query'}))

    await waitFor(() =>
      expect(screen.getByTestId('search-error')).toHaveTextContent(
        'API temporarily unavailable',
      ),
    )
    expect(screen.getByTestId('search-error')).not.toHaveTextContent(
      'Unsupported query',
    )
  })

  it('appends the next cursor response once and uses the response cursor', async () => {
    const user = userEvent.setup()
    api.query.mockImplementation(async (search) => {
      const cursor = search.pagination.page_after_value
      return {
        response: {
          data: cursor
            ? [
                {entry_id: 'entry-1', my_float: 1.2},
                {entry_id: 'entry-2', my_float: 2.4},
              ]
            : [{entry_id: 'entry-1', my_float: 1.2}],
          pagination: {
            page_size: search.pagination.page_size,
            total: 2,
            ...(cursor
              ? {
                  page_after_value: cursor,
                  next_page_after_value: cursor,
                }
              : {next_page_after_value: 'cursor-2'}),
          },
          aggregations: {},
        },
      }
    })

    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })
    const initialSearchQuantities = {
      my_float: new Filter(
        undefined,
        {quantity: 'my_float', dtype: DType.Float},
        undefined,
      ),
    }

    render(
      <QueryClientProvider client={queryClient}>
        <Provider>
          <UnitProvider>
            <SearchContext
              initialSearchQuantities={initialSearchQuantities}
              initialColumns={[{search_quantity: 'my_float', selected: true}]}
              initialPagination={{page_size: 20}}
            >
              <SearchResults />
            </SearchContext>
          </UnitProvider>
        </Provider>
      </QueryClientProvider>,
    )

    await waitFor(() =>
      expect(
        screen.getByRole('row', {name: 'Open entry entry-1'}),
      ).toBeInTheDocument(),
    )

    await user.click(screen.getByRole('button', {name: 'Load More'}))
    await waitFor(() =>
      expect(
        screen.getByRole('row', {name: 'Open entry entry-2'}),
      ).toBeInTheDocument(),
    )

    expect(
      screen.getAllByRole('row', {name: 'Open entry entry-1'}),
    ).toHaveLength(1)

    const cursorRequest = api.query.mock.calls
      .map(([search]) => search)
      .find((search) => search.pagination.page_after_value === 'cursor-2')
    expect(cursorRequest?.pagination).toEqual(
      expect.objectContaining({page_after_value: 'cursor-2'}),
    )
    expect(cursorRequest?.pagination).not.toHaveProperty(
      'next_page_after_value',
    )
    expect(cursorRequest?.pagination).not.toHaveProperty('total')
    expect(screen.getByRole('button', {name: 'Load More'})).toBeDisabled()
  })
})
