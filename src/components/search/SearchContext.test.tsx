import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {Provider} from 'jotai'
import {describe, expect, it} from 'vitest'

import {Filter} from '../../legacy/components/search/Filter'
import {DType} from '../../legacy/utils'
import UnitProvider from '../units/UnitProvider'
import {
  SearchContext,
  createHitsRequestBatches,
  mergeRequiredWithColumns,
  mergeRequiredWithRowActions,
  useSearchContext,
} from './SearchContext'

describe('createHitsRequestBatches', () => {
  const query = {elements: ['C']}
  const pagination = {page_size: 1000, order: 'asc'}

  it('combines compatible requests and unions their included fields', () => {
    const first = {
      query,
      pagination,
      required: {include: ['entry_id', 'x', 'y', 'color_a']},
    }
    const second = {
      query: {...query},
      pagination: {...pagination},
      required: {include: ['entry_id', 'x', 'y', 'color_b']},
    }

    expect(createHitsRequestBatches([first, second])).toEqual([
      {
        query,
        pagination,
        required: {
          include: ['entry_id', 'x', 'y', 'color_a', 'color_b'],
        },
        requests: [first, second],
      },
    ])
  })

  it('keeps requests with different pagination separate', () => {
    const requests = [
      {
        query,
        pagination,
        required: {include: ['entry_id', 'x']},
      },
      {
        query,
        pagination: {...pagination, page_size: 100},
        required: {include: ['entry_id', 'y']},
      },
    ]

    expect(createHitsRequestBatches(requests)).toHaveLength(2)
  })

  it('only combines non-include projections when they are identical', () => {
    const requests = [
      {
        query,
        pagination,
        required: {exclude: ['files']},
      },
      {
        query,
        pagination,
        required: {exclude: ['files']},
      },
      {
        query,
        pagination,
        required: {exclude: ['sections']},
      },
    ]

    expect(
      createHitsRequestBatches(requests).map((batch) => batch.requests.length),
    ).toEqual([2, 1])
  })
})

describe('mergeRequiredWithColumns', () => {
  it('creates a minimal include projection from configured columns', () => {
    expect(
      mergeRequiredWithColumns(
        undefined,
        [
          {
            search_quantity: 'results.material.elements',
            selected: true,
          },
          {
            search_quantity: 'repeated_section[*].value',
            selected: false,
          },
          {search_quantity: 'authors', selected: false},
        ],
        {
          authors: {dtype: 'unknown'},
        },
      ),
    ).toEqual({
      include: [
        'entry_id',
        'results.material.elements',
        'repeated_section.value',
        'authors',
        'authors.*',
      ],
    })
  })

  it('adds the source quantities for visible and selectable columns', () => {
    expect(
      mergeRequiredWithColumns(
        {include: ['entry_id', 'existing']},
        [
          {search_quantity: 'entry_id', selected: true},
          {search_quantity: 'results.material.elements', selected: false},
          {
            search_quantity: 'repeated_section[*].value',
            selected: false,
          },
          {search_quantity: 'authors', selected: false},
        ],
        {
          authors: {dtype: 'unknown'},
        },
      ),
    ).toEqual({
      include: [
        'entry_id',
        'existing',
        'results.material.elements',
        'repeated_section.value',
        'authors',
        'authors.*',
      ],
    })
  })

  it('leaves exclude-only requirements unchanged', () => {
    const required = {exclude: ['quantities', 'sections', 'files']}

    expect(
      mergeRequiredWithColumns(required, [
        {search_quantity: 'results.material.elements', selected: true},
      ]),
    ).toBe(required)
  })

  it('does not create a projection when no columns are configured', () => {
    expect(mergeRequiredWithColumns(undefined, undefined)).toBeUndefined()
  })
})

describe('mergeRequiredWithRowActions', () => {
  it('adds the quantities read by row actions', () => {
    expect(
      mergeRequiredWithRowActions(
        {include: ['entry_id', 'mainfile']},
        {
          actions: {
            enabled: true,
            items: [
              {type: 'north', filepath: 'data.notebook_file'},
              {type: 'north', filepath: 'data.other_file#my.schema.Section'},
              {type: 'url', path: 'results.url'},
            ],
          },
        },
      ),
    ).toEqual({
      include: [
        'entry_id',
        'mainfile',
        'data.notebook_file*',
        'upload_id',
        'data.other_file#my.schema.Section',
        'results.url',
      ],
    })
  })

  it('supports the deprecated options format', () => {
    expect(
      mergeRequiredWithRowActions(
        {include: ['entry_id']},
        {
          actions: {
            enabled: true,
            options: {launch: {type: 'north', filepath: 'data.file'}},
          },
        },
      ),
    ).toEqual({include: ['entry_id', 'data.file*', 'upload_id']})
  })

  it('leaves exclude-only requirements unchanged', () => {
    const required = {exclude: ['quantities', 'sections', 'files']}

    expect(
      mergeRequiredWithRowActions(required, {
        actions: {
          enabled: true,
          items: [{type: 'north', filepath: 'data.file'}],
        },
      }),
    ).toBe(required)
  })

  it('ignores disabled row actions', () => {
    const required = {include: ['entry_id']}

    expect(
      mergeRequiredWithRowActions(required, {
        actions: {
          enabled: false,
          items: [{type: 'north', filepath: 'data.file'}],
        },
      }),
    ).toBe(required)
  })
})

function QueryProbe() {
  'use no memo'
  const {useUpdateFilter, useQuery} = useSearchContext()
  // eslint-disable-next-line react-compiler/react-compiler
  const updateFilter = useUpdateFilter()
  // eslint-disable-next-line react-compiler/react-compiler
  const query = useQuery()
  return (
    <>
      <div data-testid='query'>{JSON.stringify(query)}</div>
      <button onClick={() => updateFilter(['my_float', 5])}>set filter</button>
    </>
  )
}

describe('SearchContext state stability', () => {
  it('preserves search state when initial props change identity', async () => {
    const user = userEvent.setup()
    const makeQuantities = () => ({
      my_float: new Filter(
        undefined,
        {quantity: 'my_float', dtype: DType.Float},
        undefined,
      ),
    })
    const makeColumns = () => [{search_quantity: 'my_float', selected: true}]
    const queryClient = new QueryClient()
    const tree = (
      quantities: ReturnType<typeof makeQuantities>,
      columns: ReturnType<typeof makeColumns>,
    ) => (
      <QueryClientProvider client={queryClient}>
        <Provider>
          <UnitProvider>
            <SearchContext
              id='entries'
              initialSearchQuantities={quantities}
              initialColumns={columns}
            >
              <QueryProbe />
            </SearchContext>
          </UnitProvider>
        </Provider>
      </QueryClientProvider>
    )

    const {rerender} = render(tree(makeQuantities(), makeColumns()))
    await user.click(screen.getByText('set filter'))
    expect(screen.getByTestId('query')).toHaveTextContent('my_float')

    // Simulate what a background refetch of the app config does to a mounted
    // (e.g. kept-alive) search page: the initial props are recreated with the
    // same content but new identities. The live search state must survive
    // instead of being wiped by re-created atoms.
    rerender(tree(makeQuantities(), makeColumns()))
    expect(screen.getByTestId('query')).toHaveTextContent('my_float')
  })
})
