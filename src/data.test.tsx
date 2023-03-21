import {act, render, screen} from '@testing-library/react'
import React, {useCallback, useEffect} from 'react'
import DataProvider, {
  JSONObject,
  mergeFilter,
  updateFiltered,
  simulateApi,
  useData,
  Filter,
} from './data'

test('simulates API', async () => {
  const data = await simulateApi({})
  expect(data).toStrictEqual({})
})

test.each([
  {target: {}, source: {}, result: {}, id: 'empty'},
  {target: {a: 1}, source: {}, result: {a: 1}, id: 'nothing'},
  {target: {a: 1}, source: {b: 1}, result: {a: 1, b: 1}, id: 'add'},
  {target: {a: 1}, source: {a: 2}, result: {a: 2}, id: 'overwrite'},
  {target: {a: [1]}, source: {a: [2]}, result: {a: [2]}, id: 'array'},
])('merges source into target: $id', ({target, source, result}) => {
  const testResult = mergeFilter(target as JSONObject, source as JSONObject)
  expect(testResult).toStrictEqual(result)
})

test.each([
  {source: {}, target: {}, filter: {}, result: {}, id: 'empty'},
  {source: {a: 1}, target: {}, filter: {}, result: {}, id: 'nothing'},
  {source: {a: 1}, target: {}, filter: {a: '*'}, result: {a: 1}, id: 'extract'},
  {source: {a: 1}, target: {}, filter: {b: '*'}, result: {}, id: 'missing'},
])('extracts target from source: $id', ({source, target, filter, result}) => {
  const testResult = updateFiltered(
    source as JSONObject,
    target as JSONObject,
    filter as JSONObject,
  )
  expect(testResult).toStrictEqual(result)
})

test.each([
  {
    filter: {uploads: '*'},
    render: 'uploads.p0.upload_name',
    value: 'Upload for p0',
    id: 'plain',
  },
  {
    filter: {uploads: {p1: '*'}},
    render: 'uploads.p1.upload_name',
    value: 'Upload for p1',
    id: 'requested',
  },
  {
    filter: {uploads: {p1: '*'}},
    render: 'uploads.p0.upload_name',
    value: 'undefined',
    id: 'not-requested',
  },
])(
  'data context subscriptions work for $id',
  async ({filter, value, ...other}) => {
    const renderPath = other.render

    function SubScriber({filter}: {filter: Filter}) {
      const [data, subscribe] = useData()

      useEffect(() => {
        subscribe(filter)
      }, [subscribe, filter])

      const renderValue = renderPath
        .split('.')
        .reduce((current, item) => current?.[item] as JSONObject, data)

      return <div data-testid='value'>{String(renderValue)}</div>
    }

    await act(async () =>
      render(
        <DataProvider>
          <SubScriber filter={filter} />
        </DataProvider>,
      ),
    )

    const location = screen.getByTestId('value')
    expect(location.textContent).toBe(value)
  },
)
