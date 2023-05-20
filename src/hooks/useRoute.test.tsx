import {render, screen, waitFor} from '@testing-library/react'
import useRoute, {RouteNode, Router, useRouteData} from './useRoute'
import {ReactNode} from 'react'
import {DataProvider} from './useData'
import api from '../utils/api'

function TestComponent() {
  const {route} = useRoute()
  return (
    <>
      <div>{route[route.length - 1].key}</div>
      <div>{route[route.length - 1].path}</div>
    </>
  )
}

const recursion: RouteNode = {
  component: TestComponent,
}
recursion['children'] = {
  ':name': recursion,
}

const root: RouteNode = {
  component: TestComponent,
  key: '_root',
  children: {
    index: {
      component: TestComponent,
      children: {
        ':id': {
          component: TestComponent,
          children: {
            ':name': recursion,
          },
        },
      },
    },
    about: {
      key: '_about',
      component: TestComponent,
    },
  },
}

it('renders with component', () => {
  function RouterComponent({children}: {children: ReactNode}) {
    return (
      <>
        <div>router_component</div>
        <div>{children}</div>
      </>
    )
  }

  const root = {
    key: 'test_key',
    component: TestComponent,
  }

  render(<Router component={RouterComponent} root={root} />)
  expect(screen.getByText(/router_component/)).toBeInTheDocument()
  expect(screen.getByText(/test_key/)).toBeInTheDocument()
})

describe('renders route for path', () => {
  it.each([
    ['/', '_root'],
    ['/index', 'index'],
    ['/about', '_about'],
    ['/index/testId', 'testId'],
    ['/index/testId/one/two/three', 'three'],
  ])('%s', (path, text) => {
    window.history.replaceState(null, '', `/prefix${path}`)

    render(<Router base='/prefix' root={root} />)
    expect(screen.getByText(text)).toBeInTheDocument()
    expect(screen.getByText(path)).toBeInTheDocument()
  })
})

jest.mock('../utils/api')
const mockedApi = api as jest.MockedFunction<typeof api>

it('renders with useRouteData', async () => {
  const root = {
    children: {
      parent: {
        children: {
          ':id': {
            component: function TestComponent() {
              const data = useRouteData()
              if (!data) {
                return null
              }
              return <div>{data.id as string}</div>
            },
          },
        },
      },
    },
  }

  window.history.replaceState(null, '', '/parent/child')
  mockedApi.mockResolvedValue({parent: {child: {id: 'test_value'}}})

  render(
    <DataProvider>
      <Router root={root} />
    </DataProvider>,
  )

  await waitFor(() => {
    expect(screen.getByText(/test_value/)).toBeInTheDocument()
  })

  expect(mockedApi).toBeCalledWith({parent: {child: '*'}})
})
