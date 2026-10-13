import {ThemeProvider, createTheme} from '@mui/material/styles'
import {QueryClient} from '@tanstack/query-core'
import {QueryClientProvider} from '@tanstack/react-query'
import {
  AnyRouter,
  RouterProvider,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { render as rtlRender, waitFor, within } from '@testing-library/react'
import { render } from '@testing-library/react'
import mediaQuery from 'css-mediaquery'
import { Provider } from 'jotai'
import React, {
  ReactElement,
  ReactNode,
  createContext,
  useContext,
  useMemo,
} from 'react'
import { vi } from 'vitest'

import { LocalStorageProvider } from '../components/localStorage/LocalStorageProvider'
import { lightTheme } from '../components/theme/themeOptions'
import { TourProvider } from '../components/tour/TourProvider'
import { UserStorageProvider } from '../components/userStorage/UserStorageProvider'
import { MockAuthProvider } from '../components/userStorage/testUtils'

const renderCount = vi.fn()
const renderWithData = vi.fn()

// This custom theme disables certain transitions. This makes the tests faster
// and can also allows the tests to be simpler, as they might not need to wait
// for element appearance/disappearance.
const theme = createTheme(lightTheme, {
  transitions: { create: () => 'none' },
})

/**
 * Renders a component with router context for testing. Useful for testing individual
 * components that rely on router context (e.g., links, navigation). Note that the initial
 * render is not done immediately, but you will need to await for the component to appear
 * in your test.
 */
const TestRouterChildren = createContext<ReactNode>(null)

/* eslint-disable-next-line react-refresh/only-export-components */
function TestRouterRoot() {
  return useContext(TestRouterChildren)
}

/* eslint-disable-next-line react-refresh/only-export-components */
function TestRouter(props: React.PropsWithChildren) {
  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {queries: {retry: false}},
      }),
    [],
  )

  // One router per mount: children are passed in through context so that
  // rerender updates the routed tree instead of swapping in a new router,
  // which the router would not load.
  const router = useMemo(
    () =>
      createRouter({
        routeTree: createRootRoute({ component: TestRouterRoot }),
        defaultPendingMinMs: 0, // Critical for test performance
      }),
    [],
  )

  return (
    <Provider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <LocalStorageProvider>
            <MockAuthProvider>
              <UserStorageProvider>
                <TourProvider tours={{}}>
                  <TestRouterChildren.Provider value={props.children}>
                    <RouterProvider router={router} />
                  </TestRouterChildren.Provider>
                </TourProvider>
              </UserStorageProvider>
            </MockAuthProvider>
          </LocalStorageProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </Provider>
  )
}
export async function renderWithRouter(ui?: React.ReactElement) {
  const result = render(ui, { wrapper: TestRouter })
  await waitFor(() => result.baseElement.childNodes[0]!.hasChildNodes())
  return result
}

export function createMatchMedia(width?: number) {
  return (query: string) => ({
    matches: mediaQuery.match(query, {
      width,
    }),
    media: query,
    onchange: null,
    addListener: () => vi.fn(),
    removeListener: () => vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })
}

/**
 * Mocks `window.matchMedia` so that `(hover: hover)` matches on devices that
 * can hover and `(hover: none)` matches otherwise, e.g. touch devices. All
 * other queries do not match.
 */
export function mockCanHover(canHover: boolean) {
  window.matchMedia = vi.fn((query: string) => ({
    matches:
      (canHover && query.includes('(hover: hover)')) ||
      (!canHover && query.includes('(hover: none)')),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

/**
 * jsdom does not implement `PointerEvent`, which drops properties like
 * `pointerType` and `clientX` from fired pointer events. This installs a
 * minimal implementation based on `MouseEvent`.
 */
export function polyfillPointerEvent() {
  if (window.PointerEvent) return
  class PointerEvent extends MouseEvent {
    pointerType: string
    pointerId: number
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init)
      this.pointerType = init.pointerType ?? 'mouse'
      this.pointerId = init.pointerId ?? 1
    }
  }
  window.PointerEvent = PointerEvent as typeof window.PointerEvent
}

// eslint-disable-next-line react-refresh/only-export-components
function AllProviders({children}: {children: ReactNode}) {
  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {queries: {retry: false}},
      }),
    [],
  )

  return (
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <LocalStorageProvider>
          <MockAuthProvider>
            <UserStorageProvider>
              <TourProvider tours={{}}>{children}</TourProvider>
            </UserStorageProvider>
          </MockAuthProvider>
        </LocalStorageProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}

const customRender = (ui: ReactElement, options = {}) =>
  rtlRender(ui, { wrapper: AllProviders, ...options })

/**
 * Renders a full `RouterProvider` for the given router and waits for its
 * initial load. Do not wrap the load in an awaited `act()`: the router waits
 * for React to commit the new matches before load/navigate resolve, which
 * an awaited act() would defer until it returns: deadlock.
 */
export async function renderRouterProvider(router: AnyRouter) {
  const result = customRender(<RouterProvider router={router} />)
  await router.load()
  return result
}

// Re-export everything from testing-library
/* eslint-disable-next-line react-refresh/only-export-components */
export * from '@testing-library/react'
export { customRender as render }

type tableCellRole = 'cell' | 'columnheader' | 'rowheader'

const checkRow = (
  row: HTMLElement,
  texts: string[],
  role: tableCellRole = 'cell',
) => {
  const cells = within(row).getAllByRole(role)
  expect(cells).toHaveLength(texts.length)
  cells.forEach((cell, i) => expect(cell).toHaveTextContent(texts[i]))
}
