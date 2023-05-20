import {render, screen} from '@testing-library/react'
import api from '../utils/api'
import {useMemo} from 'react'
import useApi from './useApi'

jest.mock('../utils/api')
const mockedApi = api as jest.MockedFunction<typeof api>
const renderCount = jest.fn()

it('renders', async () => {
  mockedApi.mockResolvedValue({q: 'test_value'})

  function TestComponent() {
    renderCount()
    const queries = useMemo(() => [{q: '*'}], [])
    const {data} = useApi(queries)
    return (
      <>
        <div>{data?.q as string}</div>
      </>
    )
  }

  render(<TestComponent />)

  expect(renderCount).toBeCalledTimes(1)
  expect(mockedApi).toBeCalledTimes(1)
  expect(mockedApi).toHaveBeenCalledWith({q: '*'})
  expect(screen.queryByText(/test_value/)).not.toBeInTheDocument()

  expect(await screen.findByText(/test_value/)).toBeInTheDocument()
  expect(renderCount).toBeCalledTimes(2)
})
