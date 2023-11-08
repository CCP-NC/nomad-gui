import {act, render, screen} from '@testing-library/react'
import {expect, it, vi} from 'vitest'

import {JSONObject} from '../utils/types'
import {
  Outlet,
  Route,
  RouteMatch,
  Router,
  matchRoute,
  normalizeRoute,
  useRoute,
  useRouteError,
} from './useRoute'

function ErrorComponent() {
  const error = useRouteError()
  return (
    <div>
      <div>{error.message}</div>
      <div>Error</div>
    </div>
  )
}

describe('normalizeRoute', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })
  it('normalizes normalized route', () => {
    const component = () => <div>Hello</div>
    const route = normalizeRoute({
      path: 'one',
      component,
    })
    expect(route).toStrictEqual({
      path: 'one',
      component,
    })
  })
  it('normalizes single route', () => {
    const component = () => <div>Hello</div>
    const route = normalizeRoute({
      path: 'one/two/three',
      component,
    })
    expect(route).toStrictEqual({
      path: 'one',
      children: [
        {
          path: 'two',
          children: [
            {
              path: 'three',
              component,
            },
          ],
        },
      ],
    })
  })
  it('normalizes with child routes', () => {
    const component = () => <div>Hello</div>
    const route = normalizeRoute({
      path: 'one/two',
      children: [
        {
          path: 'three/four',
          component,
        },
      ],
    })
    expect(route).toStrictEqual({
      path: 'one',
      children: [
        {
          path: 'two',
          children: [
            {
              path: 'three',
              children: [
                {
                  path: 'four',
                  component,
                },
              ],
            },
          ],
        },
      ],
    })
  })
  it('normalizes recursive route', () => {
    const route: Route = {
      path: ':name',
    }
    route.children = [route]
    const result = normalizeRoute(route)
    expect(result.children?.[0]).toEqual(result)
  })
})

describe('matchRoute', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })
  it.each([
    ['/', true, {}],
    ['/list/testId', true, {id: 'testId'}],
    ['/rec', true, {}],
    ['/rec/1', true, {id: '1'}],
    ['/rec/1/2', true, {id: '2'}],
    ['/rec/1/2/end', true, {id: '2'}],
    ['/more/t/a/i/l', true, {}],
    ['/?query=true', true, {}],
  ])('should match %s correctly', (path, matches, params) => {
    const recRoute: Route = {
      path: ':id',
    }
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
    expect(match?.length).toBe(
      path === '/more/t/a/i/l' ? 2 : path.split('/').length,
    )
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

describe('Routers', () => {
  beforeEach(() => window.history.replaceState(null, '', '/'))
  afterEach(() => {
    vi.restoreAllMocks()
  })
  const countRender = vi.fn()

  function App() {
    const route: Route = {
      path: '',
      component: () => {
        countRender()
        return <Outlet />
      },
      errorComponent: ErrorComponent,
      children: [
        {
          path: '',
          component: () => <div>Index</div>,
        },
        {
          path: 'wildcard',
          children: [
            {
              path: '*',
              component: () => <div>Wildcard</div>,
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
    ['/wildcard/some/thing', 'Wildcard', 0],
    ['/parent', 'Parent', 0],
    ['/parent/child', 'Child', 0],
    ['/parent/child', 'Parent', 0],
    ['/doesNotExist', [/no matching route/, 'Error'], 1],
    ['/noComponent', [/does not provide a component to render/, 'Error'], 1],
  ])(
    'should render %s',
    (path, texts: (string | RegExp) | (string | RegExp)[], consoleErrors) => {
      if (!Array.isArray(texts)) {
        texts = [texts]
      }
      global.console.error = vi.fn()
      window.history.replaceState(null, '', path)
      render(<App />)
      texts.forEach((text) => {
        expect(screen.getByText(text)).toBeInTheDocument()
      })
      expect(global.console.error).toBeCalledTimes(consoleErrors)
      expect(countRender).toBeCalledTimes(consoleErrors === 0 ? 1 : 0)
    },
  )

  it('should render error boundary on render errors', () => {
    global.console.error = vi.fn()
    const route = {
      path: '',
      children: [
        {
          path: '*',
          component: () => {
            throw new Error('test error')
          },
        },
      ],
      errorComponent: ErrorComponent,
    }
    render(<Router route={route} />)
    expect(screen.getByText('Error')).toBeInTheDocument()
    expect(screen.getByText('test error')).toBeInTheDocument()
    expect(global.console.error).toBeCalled()
  })
})

describe('useRoute', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })
  describe('params', () => {
    const countRender = vi.fn()
    const collectIndex = vi.fn()
    function useCollectIndex() {
      const {index} = useRoute()
      collectIndex(index)
    }
    const recursiveRoute: Route = {
      path: ':name',
      component: () => {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        useCollectIndex()
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const {params, isLeaf} = useRoute()
        if (!isLeaf) {
          return <Outlet />
        }
        return <div>{JSON.stringify(params.name)}</div>
      },
    }
    recursiveRoute.children = [recursiveRoute]
    function App() {
      const route: Route = {
        path: '',
        component: () => {
          // eslint-disable-next-line react-hooks/rules-of-hooks
          useCollectIndex()
          countRender()
          return <Outlet />
        },
        children: [
          {
            path: 'list/:id',
            component: function Component() {
              useCollectIndex()
              const {params} = useRoute()
              return <div>{params.id}</div>
            },
          },
          {
            path: 'nestedIndex',
            children: [
              {
                path: ':id',
                component: function Component() {
                  useCollectIndex()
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
                      useCollectIndex()
                      const {params} = useRoute()
                      return <div>{params.id}</div>
                    },
                  },
                ],
              },
            ],
          },
          {
            path: 'recursive',
            children: [recursiveRoute],
          },
        ],
      }
      return <Router route={route} />
    }
    it.each([
      ['/list/testId', 'testId', 2],
      ['/nestedIndex/parent/child', 'parent', 3],
      ['/recursive/n1/n2/n3', '["n1","n2","n3"]', 4],
    ])('should provide params for %s', (path, text, index) => {
      window.history.replaceState(null, '', path)
      render(<App />)
      expect(screen.getByText(text)).toBeInTheDocument()
      expect(countRender).toBeCalledTimes(1)
      expect(collectIndex).toBeCalledWith(index)
    })
  })

  describe('data, isLoading', () => {
    beforeEach(() => window.history.replaceState(null, '', '/'))

    const countRootRender = vi.fn()
    const countLeafRender = vi.fn()
    const assertIsLoading = vi.fn()
    function App() {
      function loader(match: RouteMatch[]) {
        if (match[1].path === 'throws') {
          return async () => {
            throw new Error('api error')
          }
        }
        if (match[1].path !== 'list') {
          return undefined
        }
        return async () => {
          return match.map(
            (match) =>
              ({path: match.route.path, id: match.params.id} as JSONObject),
          )
        }
      }
      const route: Route = {
        path: '',
        component: function Root() {
          const {isLoading} = useRoute()
          assertIsLoading(isLoading)
          countRootRender()
          return (
            <div>
              <div>Root</div>
              {isLoading && <div>loading</div>}
              <Outlet />
            </div>
          )
        },
        errorComponent: ErrorComponent,
        children: [
          {
            path: '',
            component: () => {
              countLeafRender()
              return (
                <div>
                  <div>Index</div>
                </div>
              )
            },
          },
          {
            path: 'redirect/:id',
            redirect: ({params, relativePath}) =>
              relativePath(['..', '..', 'list', params.id as string]),
          },
          {
            path: 'list',
            component: function Component() {
              const {data} = useRoute()
              return (
                <div>
                  <div>List</div>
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
                      <div>Item</div>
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
              return <div>No load</div>
            },
          },
          {
            path: 'throws',
            component: () => {
              countLeafRender()
              return <div>Never renders</div>
            },
          },
        ],
      }
      return <Router route={route} loader={loader} />
    }

    it.each([
      ['/list/testId', ['list', ':id', 'testId'], 2, 1, true],
      ['/noLoad', ['No load'], 1, 1, false],
    ])(
      'should load and provide data for %s',
      async (path, texts, rootRenderCount, leafRenderCount, isLoading) => {
        window.history.replaceState(null, '', path)
        render(<App />)
        expect(screen.getByText('Root')).toBeInTheDocument()
        expect(assertIsLoading).toBeCalledWith(isLoading)
        for (const text of texts) {
          expect(await screen.findByText(text)).toBeInTheDocument()
        }
        expect(countRootRender).toBeCalledTimes(rootRenderCount)
        expect(countLeafRender).toBeCalledTimes(leafRenderCount)
        expect(assertIsLoading).toBeCalledWith(false)
      },
    )

    it('should render error when load throws', async () => {
      window.history.replaceState(null, '', '/throws')
      render(<App />)
      expect(countRootRender).toBeCalledTimes(1)
      expect(await screen.findByText('Error')).toBeInTheDocument()
      expect(screen.getByText('api error')).toBeInTheDocument()
      expect(countRootRender).toBeCalledTimes(1)
      expect(countLeafRender).toBeCalledTimes(0)
    })

    it('should render on route change after load throws', async () => {
      window.history.replaceState(null, '', '/throws')
      render(<App />)
      expect(await screen.findByText('Error')).toBeInTheDocument()
      act(() => window.history.pushState(null, '', '/noLoad'))
      expect(await screen.findByText('No load')).toBeInTheDocument()
    })

    it('should render on route change with data after load throws', async () => {
      window.history.replaceState(null, '', '/throws')
      render(<App />)
      expect(await screen.findByText('Error')).toBeInTheDocument()

      act(() => window.history.pushState(null, '', '/list/testId2'))
      expect(screen.getByText('loading')).toBeInTheDocument()
      expect(await screen.findByText('testId2')).toBeInTheDocument()
    })

    it('should redirect and render and load correctly', async () => {
      window.history.replaceState(null, '', '/redirect/testId1')
      render(<App />)
      expect(await screen.findByText('testId1')).toBeInTheDocument()
      expect(countRootRender).toBeCalledTimes(2)
      expect(countLeafRender).toBeCalledTimes(1)
    })

    it('should rerender when location changes', async () => {
      global.console.error = vi.fn()
      render(<App />)
      expect(screen.getByText('Index')).toBeInTheDocument()
      expect(countRootRender).toBeCalledTimes(1)
      expect(countLeafRender).toBeCalledTimes(1)

      act(() => window.history.pushState(null, '', '/noLoad'))
      expect(await screen.findByText('No load')).toBeInTheDocument()
      expect(screen.queryByText('loading')).not.toBeInTheDocument()
      expect(countRootRender).toBeCalledTimes(2)
      expect(countLeafRender).toBeCalledTimes(2)

      act(() => window.history.pushState(null, '', '/list/testId1'))
      expect(await screen.findByText('loading')).toBeInTheDocument()
      expect(screen.getByText('No load')).toBeInTheDocument()

      expect(await screen.findByText('testId1')).toBeInTheDocument()
      expect(screen.getByText('Item')).toBeInTheDocument()
      expect(screen.getByText('List')).toBeInTheDocument()
      expect(screen.queryByText('loading')).not.toBeInTheDocument()
      expect(countRootRender).toBeCalledTimes(4)
      expect(countLeafRender).toBeCalledTimes(3)

      act(() => window.history.pushState(null, '', '/list/testId2'))
      expect(await screen.findByText('loading')).toBeInTheDocument()
      expect(screen.getByText('testId1')).toBeInTheDocument()

      expect(await screen.findByText('testId2')).toBeInTheDocument()
      expect(screen.getByText('Item')).toBeInTheDocument()
      expect(screen.getByText('List')).toBeInTheDocument()
      expect(screen.queryByText('loading')).not.toBeInTheDocument()
      expect(countRootRender).toBeCalledTimes(6)
      expect(countLeafRender).toBeCalledTimes(4)

      act(() => window.history.pushState(null, '', '/noLoad'))
      expect(await screen.findByText('No load')).toBeInTheDocument()
      expect(screen.queryByText('loading')).not.toBeInTheDocument()
      expect(countRootRender).toBeCalledTimes(7)
      expect(countLeafRender).toBeCalledTimes(5)

      expect(global.console.error).toBeCalledTimes(0)
    })
  })

  // This would be a nice optional property to have in some cases.
  // Maybe during a refactor of useRoute
  // it('should not re-render parent component on child route change', async () => {
  //   const countParentRender = vi.fn()
  //   const countChildRender = vi.fn()

  //   const route = {
  //     path: '',
  //     component: Parent,
  //     children: [
  //       {
  //         path: ':id',
  //         component: Child,
  //       },
  //     ],
  //   }

  //   function Parent() {
  //     countParentRender()
  //     return <Outlet />
  //   }

  //   function Child() {
  //     countChildRender()
  //     return <div>child</div>
  //   }

  //   window.history.replaceState(null, '', '/child1')
  //   render(<Router route={route} />)

  //   expect(countParentRender).toBeCalledTimes(1)
  //   expect(countChildRender).toBeCalledTimes(1)

  //   await act(() => window.history.pushState(null, '', '/child2'))

  //   expect(countChildRender).toBeCalledTimes(2)
  //   expect(countParentRender).toBeCalledTimes(1)
  // })
})
