import {render, screen} from '@testing-library/react'
import {
  Outlet,
  BaseRoute,
  RouteMatch,
  Router,
  matchRoute,
  useRoute,
} from './useRoute'
import {JSONObject} from '../utils/utils'

type Route = BaseRoute

const countRender = jest.fn()

describe('match', () => {
  it.each([
    ['/', true, {}],
    ['/list/testId', true, {id: 'testId'}],
    ['/rec', true, {}],
    ['/rec/1', true, {id: '1'}],
    ['/rec/1/2', true, {id: '2'}],
    ['/rec/1/2/end', true, {id: '2'}],
    ['/more/t/a/i/l', true, {}],
  ])('matches %s', (path, matches, params) => {
    const recRoute: Route = {
      path: ':id',
    }
    // Here the testing-library eslint plugin confuses our objects with DOM nodes.
    // eslint-disable-next-line testing-library/no-node-access
    recRoute.children = [
      recRoute,
      {
        path: 'end',
      },
    ]
    const rootRoute = {
      path: '',
      children: [
        {
          path: '',
        },
        {
          path: '*',
        },
        {
          path: 'list',
          children: [
            {
              path: ':id',
            },
          ],
        },
        {
          path: 'rec',
          children: [recRoute],
        },
      ],
    }

    const match = matchRoute(path, rootRoute)
    expect(!!match).toBe(matches)
    const matchParams =
      match?.reduce((params, current) => {
        return {...params, ...current.params}
      }, {}) || {}
    expect(matchParams).toStrictEqual(params)
    match?.forEach((match, index) => {
      expect(match.path).toBe(
        match.route.path === '*'
          ? path.split('/').slice(index).join('/')
          : path.split('/')[index],
      )
    })
  })
})

describe('Router', () => {
  function App() {
    const route: Route = {
      path: '',
      component: () => {
        countRender()
        return <Outlet />
      },
      children: [
        {
          path: '',
          component: () => <div>Index</div>,
        },
        {
          path: 'withError',
          children: [
            {
              path: '*',
              component: () => <div>No route</div>,
            },
          ],
        },
        {
          path: 'about',
          component: () => <div>About</div>,
        },
        {
          path: 'noComponent',
        },
        {
          path: 'parent',
          component: () => (
            <div>
              <div>Parent</div>
              <Outlet />
            </div>
          ),
          children: [
            {
              path: 'child',
              component: () => <div>Child</div>,
            },
          ],
        },
      ],
    }
    return <Router route={route} />
  }

  it.each([
    ['/', 'Index', 0],
    ['/about', 'About', 0],
    ['/doesNotExist', /no matching route/, 1],
    ['/withError/does/not/exist', 'No route', 0],
    ['/noComponent', /not provide a component to render/, 1],
    ['/parent', 'Parent', 0],
    ['/parent/child', 'Child', 0],
    ['/parent/child', 'Parent', 0],
  ])('renders %s', (path, text, consoleErrors) => {
    global.console.error = jest.fn()
    window.history.replaceState(null, '', path)
    render(<App />)
    expect(screen.getByText(text)).toBeInTheDocument()
    expect(global.console.error).toBeCalledTimes(consoleErrors)
    expect(countRender).toBeCalledTimes(consoleErrors === 0 ? 1 : 0)
  })
})

describe('useRoute.params', () => {
  function App() {
    const route: Route = {
      path: '',
      component: () => {
        countRender()
        return <Outlet />
      },
      children: [
        {
          path: 'list',
          children: [
            {
              path: ':id',
              component: function Component() {
                const {params} = useRoute()
                return <div>{params.id}</div>
              },
            },
          ],
        },
        {
          path: 'nestedIndex',
          children: [
            {
              path: ':id',
              component: function Component() {
                const {params} = useRoute()
                return (
                  <div>
                    <div>{params.id}</div>
                    <Outlet />
                  </div>
                )
              },
              children: [
                {
                  path: ':id',
                  component: function Component() {
                    const {params} = useRoute()
                    return <div>{params.id}</div>
                  },
                },
              ],
            },
          ],
        },
      ],
    }
    return <Router route={route} />
  }
  it.each([
    ['/list/testId', 'testId'],
    ['/nestedIndex/parent/child', 'parent'],
  ])('renders %s', (path, text) => {
    window.history.replaceState(null, '', path)
    render(<App />)
    expect(screen.getByText(text)).toBeInTheDocument()
    expect(countRender).toBeCalledTimes(1)
  })
})

describe('useRoute.data', () => {
  const countRootRender = jest.fn()
  const countLeafRender = jest.fn()
  const assertIsLoading = jest.fn()
  function App() {
    function loader(match: RouteMatch[]) {
      if (match[1].path === 'noLoad') {
        return undefined
      }
      async function load() {
        return match.map(
          (match) =>
            ({path: match.route.path, id: match.params.id} as JSONObject),
        )
      }
      return load
    }
    const route: Route = {
      path: '',
      component: function Root() {
        const {isLoading} = useRoute()
        assertIsLoading(isLoading)
        countRootRender()
        return (
          <div>
            <div>root</div>
            <Outlet />
          </div>
        )
      },
      children: [
        {
          path: 'list',
          component: function Component() {
            const {data} = useRoute()
            return (
              <div>
                <div>{data?.path as string}</div>
                <Outlet />
              </div>
            )
          },
          children: [
            {
              path: ':id',
              component: function Component() {
                countLeafRender()
                const {data} = useRoute()
                return (
                  <div>
                    <div>{data?.path as string}</div>
                    <div>{data?.id as string}</div>
                  </div>
                )
              },
            },
          ],
        },
        {
          path: 'noLoad',
          component: () => {
            countLeafRender()
            return <div>No Load</div>
          },
        },
      ],
    }
    return <Router route={route} loader={loader} />
  }
  it.each([
    ['/list/testId', ['list', ':id', 'testId'], 2, 1, true],
    ['/noLoad', ['No Load'], 1, 1, false],
  ])(
    'initially renders %s',
    async (path, texts, rootRenderCount, leafRenderCount, isLoading) => {
      window.history.replaceState(null, '', path)
      render(<App />)
      expect(screen.getByText('root')).toBeInTheDocument()
      expect(assertIsLoading).toBeCalledWith(isLoading)
      for (const text of texts) {
        expect(await screen.findByText(text)).toBeInTheDocument()
      }
      expect(countRootRender).toBeCalledTimes(rootRenderCount)
      expect(countLeafRender).toBeCalledTimes(leafRenderCount)
      expect(assertIsLoading).toBeCalledWith(false)
    },
  )
})
