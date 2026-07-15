import {ThemeProvider, createTheme} from '@mui/material/styles'
import {QueryClient} from '@tanstack/query-core'
import {QueryClientProvider} from '@tanstack/react-query'
import {
  RouterProvider,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { render as rtlRender, waitFor, within } from '@testing-library/react'
import { render } from '@testing-library/react'
import mediaQuery from 'css-mediaquery'
import { Provider } from 'jotai'
import React, { ReactElement, ReactNode, useMemo } from 'react'
import { vi } from 'vitest'

import { LocalStorageProvider } from '../components/localStorage/LocalStorageProvider'
import { lightTheme } from '../components/theme/themeOptions'
import { TourProvider } from '../components/tour/TourProvider'
import { UserStorageProvider } from '../components/userStorage/UserStorageProvider'
import { MockAuthProvider } from '../components/userStorage/testUtils'

export const renderCount = vi.fn()
export const renderWithData = vi.fn()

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
/* eslint-disable-next-line react-refresh/only-export-components */
function TestRouter(props: React.PropsWithChildren) {
  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {queries: {retry: false}},
      }),
    [],
  )

  const router = useMemo(() => {
    const rootRoute = createRootRoute({ component: () => props.children })
    const router = createRouter({
      routeTree: rootRoute,
      defaultPendingMinMs: 0, // Critical for test performance
    })
    return router
  }, [props.children])

  return (
    <Provider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <LocalStorageProvider>
            <MockAuthProvider>
              <UserStorageProvider>
                <TourProvider tours={{}}>
                  <RouterProvider router={router} />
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

// Re-export everything from testing-library
/* eslint-disable-next-line react-refresh/only-export-components */
export * from '@testing-library/react'
export { customRender as render }

type tableCellRole = 'cell' | 'columnheader' | 'rowheader'

export const checkRow = (
  row: HTMLElement,
  texts: string[],
  role: tableCellRole = 'cell',
) => {
  const cells = within(row).getAllByRole(role)
  expect(cells).toHaveLength(texts.length)
  cells.forEach((cell, i) => expect(cell).toHaveTextContent(texts[i]))
}
