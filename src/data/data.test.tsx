import {act, render, screen} from '@testing-library/react'
import DataProvider, {useData} from './data'
import {Filter, JSONObject} from './utils'

test.each([
  {
    filter: {uploads: '*'},
    path: 'uploads.p0.upload_name',
    value: 'Upload for p0',
    id: 'plain',
  },
  {
    filter: {uploads: {p1: '*'}},
    path: 'uploads.p1.upload_name',
    value: 'Upload for p1',
    id: 'requested',
  },
  {
    filter: {uploads: {p1: '*'}},
    path: 'uploads.p0.upload_name',
    value: 'undefined',
    id: 'not-requested',
  },
])('data context subscriptions work for $id', async ({filter, value, path}) => {
  function SubScriber({filter}: {filter: Filter}) {
    const [data] = useData(filter)

    const renderValue = path
      .split('.')
      .reduce((current, item) => current?.[item] as JSONObject, data)

    return <div data-testid='value'>{String(renderValue)}</div>
  }

  // eslint-disable-next-line testing-library/no-unnecessary-act
  await act(async () =>
    render(
      <DataProvider>
        <SubScriber filter={filter} />
      </DataProvider>,
    ),
  )

  const location = screen.getByTestId('value')
  expect(location.textContent).toBe(value)
})
