import {render, screen} from '@testing-library/react'
import useData, {DataProvider} from './useData'
import api from '../utils/api'

jest.mock('../utils/api')
const mockedApi = api as jest.MockedFunction<typeof api>
const renderCount = jest.fn()

it('renders', async () => {
  mockedApi.mockResolvedValue({q: 'test_value'})

  function TestComponent() {
    renderCount()
    const data = useData(() => ({q: '*'}), [])
    return (
      <>
        <div>{data?.q as string}</div>
      </>
    )
  }

  render(
    <DataProvider>
      <TestComponent />
    </DataProvider>,
  )

  expect(renderCount).toBeCalledTimes(1)
  expect(mockedApi).toBeCalledTimes(1)
  expect(mockedApi).toHaveBeenCalledWith({q: '*'})
  expect(screen.queryByText(/test_value/)).not.toBeInTheDocument()

  expect(await screen.findByText(/test_value/)).toBeInTheDocument()
  expect(renderCount).toBeCalledTimes(2)
})
