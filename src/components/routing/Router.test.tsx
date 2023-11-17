import {act, render, screen} from '@testing-library/react'
import {expect, it, vi} from 'vitest'

import Outlet from './Outlet'
import Router from './Router'
import {Route} from './types'
import useRouteError from './useRouteError'

export function ErrorComponent() {
  const error = useRouteError()
  return (
    <div>
      <div>{error.message}</div>
      <div>Error</div>
    </div>
  )
}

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
        {
          path: 'lazy',
          lazyComponent: () =>
            Promise.resolve({default: () => <div>Lazy</div>}),
        },
        {
          path: 'onlyRender',
          component: () => <div>Only Render</div>,
          onlyRender: ['', 'match/*'],
          children: [
            {
              path: '*',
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
    ['/onlyRender', 'Only Render', 0],
    ['/onlyRender/match/this', 'Only Render', 0],
    ['/onlyRender/not/this', 'Child', 0],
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

  it('should load lazy components', async () => {
    window.history.replaceState(null, '', '/about')
    render(<App />)
    expect(await screen.findByText('About')).toBeInTheDocument()
    expect(countRender).toBeCalledTimes(1)

    act(() => window.history.pushState(null, '', '/lazy'))
    expect(await screen.findByText('Lazy')).toBeInTheDocument()
    expect(countRender).toBeCalledTimes(3)
  })

  it('should load lazy components initially', async () => {
    window.history.replaceState(null, '', '/lazy')

    render(<App />)
    expect(await screen.findByText('Lazy')).toBeInTheDocument()
    expect(countRender).toBeCalledTimes(2)
  })

  it('should load lazy components only once', async () => {
    window.history.replaceState(null, '', '/lazy')
    render(<App />)
    expect(await screen.findByText('Lazy')).toBeInTheDocument()
    expect(countRender).toBeCalledTimes(2)

    act(() => window.history.pushState(null, '', '/about'))
    expect(await screen.findByText('About')).toBeInTheDocument()
    expect(countRender).toBeCalledTimes(3)

    act(() => window.history.pushState(null, '', '/lazy'))
    expect(await screen.findByText('Lazy')).toBeInTheDocument()
    expect(countRender).toBeCalledTimes(4)
  })
})
