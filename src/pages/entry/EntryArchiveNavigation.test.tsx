import {QueryClient, QueryClientProvider, useQuery} from '@tanstack/react-query'
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  useParams,
} from '@tanstack/react-router'
import {act, cleanup, render, screen, waitFor} from '@testing-library/react'
import axios from 'axios'
import {Provider} from 'jotai'
import type {ReactNode} from 'react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import type {Api} from '../../api/ApiContext'
import {ApiProvider} from '../../api/ApiProvider'
import {getArchiveOptions} from '../../api/queries'
import {queryKeys} from '../../api/queryKeys'
import useApi from '../../api/useApi'
import {LoadingIndicator} from '../../components/app/LoadingIndicator'
import {addDefinitions} from '../../components/archive/archive.helper'
import {allArchives, getArchive} from '../../components/archive/useArchive'
import type {SubSection} from '../../components/editor/SubSectionEditor'
import type {RouterContext} from '../../routes/__root'
import EntryArchive from './EntryArchive'
import EntryArchiveLoading from './EntryArchiveLoading'
import {loadArchiveRoute} from './archiveRouteLoader'

const mocks = vi.hoisted(() => ({
  fetch: vi.fn<(entryId: string, path: string) => Promise<void>>(),
}))

vi.mock('../../api/queries', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../api/queries')>()),
  getArchiveOptions: (
    api: Api,
    entryId: string,
    path = '',
    options: {noLoading?: boolean} = {},
  ) => ({
    queryKey: queryKeys.archive.detail(entryId, path),
    staleTime: Infinity,
    queryFn: async () => {
      // Simplify the archive payload, but keep the real API loading behavior.
      await api.post('graph/query', {entryId, path}, options)
      return {entryId, path}
    },
  }),
}))

// Keep real router subscriptions and Query/Suspense behavior; simplify only
// the tree and editors whose rendering is unrelated to navigation readiness.
vi.mock('./ArchiveTree', () => ({
  default: function ArchiveTree({
    entryId,
    path,
  }: {
    entryId: string
    path: string
  }) {
    const api = useApi()
    useQuery(getArchiveOptions(api, entryId, path))
    return (
      <div data-testid='requested-path'>
        {entryId}/{path}
      </div>
    )
  },
}))
vi.mock('./EntryContext', () => ({
  default: function useEntry() {
    const {entryId} = useParams({strict: false})
    return {index: {entry_id: entryId}, preview: false}
  },
}))
vi.mock('./useArchiveEditable', () => ({
  default: () => ({writable: false, preview: false, isEditable: () => false}),
}))
vi.mock('./useTechnicalViewToggle', () => ({
  default: () => ({technicalView: false, onTechnicalViewToggle: vi.fn()}),
}))
vi.mock('../../components/archive/SchemaDrawerContext', () => ({
  SchemaDrawerProvider: ({children}: {children: ReactNode}) => <>{children}</>,
  useSchemaDrawer: () => null,
}))
vi.mock('../../components/editor/SubSectionEditor', () => ({
  default: ({layout}: {layout: SubSection}) => (
    <input aria-label='Displayed section' value={layout.property} readOnly />
  ),
}))
vi.mock('../../components/editor/useSubSectionSchema', () => ({
  useSubSectionSchema: () => ({
    inheritingSectionChoices: [],
    isBrowsingSubtype: false,
    isPendingBrowsing: false,
  }),
}))

function deferred() {
  let resolve!: () => void
  let reject!: (error: Error) => void
  const promise = new Promise<void>((done, fail) => {
    resolve = done
    reject = fail
  })
  return {promise, resolve, reject}
}

const queryClients: QueryClient[] = []

function openArchive({cached = true} = {}) {
  const queryClient = new QueryClient({
    defaultOptions: {queries: {retry: false, gcTime: Infinity}},
  })
  queryClients.push(queryClient)
  if (cached) {
    queryClient.setQueryData(queryKeys.archive.detail('entry', 'data'), {
      entryId: 'entry',
      path: 'data',
    })
  }
  const root = createRootRouteWithContext<RouterContext>()({
    component: () => (
      <>
        <LoadingIndicator />
        <Outlet />
      </>
    ),
  })
  const archiveRoute = createRoute({
    getParentRoute: () => root,
    path: '/projects/$projectId/entries/$entryId/archive/$',
    component: EntryArchive,
    pendingComponent: EntryArchiveLoading,
    errorComponent: ({error}) => (
      <div role='alert'>
        {error instanceof Error ? error.message : String(error)}
      </div>
    ),
    loader: ({context, params}) =>
      loadArchiveRoute(context, params.entryId, params._splat),
  })
  const router = createRouter({
    routeTree: root.addChildren([archiveRoute]),
    history: createMemoryHistory({
      initialEntries: ['/projects/project/entries/entry/archive/data'],
    }),
    defaultPendingMs: 0,
    defaultPendingMinMs: 0,
    context: {queryClient, api: undefined!, auth: undefined!},
  })
  function ConnectedRouter() {
    const api = useApi()
    return <RouterProvider router={router} context={{api}} />
  }
  render(
    <Provider>
      <QueryClientProvider client={queryClient}>
        <ApiProvider>
          <ConnectedRouter />
        </ApiProvider>
      </QueryClientProvider>
    </Provider>,
  )
  return router
}

async function navigate(
  router: ReturnType<typeof openArchive>,
  path: string,
  entryId = 'entry',
) {
  await router.navigate({
    to: `/projects/project/entries/${entryId}/archive/${path}`,
  })
  await waitFor(() =>
    expect(screen.getByTestId('requested-path')).toHaveTextContent(
      `${entryId}/${path}`,
    ),
  )
}

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  mocks.fetch.mockReset().mockResolvedValue(undefined)
  vi.spyOn(axios, 'post').mockImplementation(async (_url, body) => {
    const {entryId, path} = body as {entryId: string; path: string}
    await mocks.fetch(entryId, path)
    return {data: {}}
  })
  for (const entryId of ['entry', 'other']) {
    getArchive(entryId, {entry_id: entryId}).archive = addDefinitions({
      data: {name: entryId, first: {name: 'first'}, second: {name: 'second'}},
    })
  }
})

afterEach(() => {
  cleanup()
  queryClients.splice(0).forEach((client) => client.clear())
  allArchives.clear()
  vi.restoreAllMocks()
})

describe('archive navigation loading', () => {
  it('shows the skeleton on the initial load', async () => {
    const request = deferred()
    mocks.fetch.mockReturnValue(request.promise)
    openArchive({cached: false})
    const content = await screen.findByTestId('archive-content')
    expect(content.querySelector('.MuiSkeleton-root')).toBeInTheDocument()

    await act(async () => request.resolve())
    expect(await screen.findByLabelText('Displayed section')).toHaveValue(
      'data',
    )
    expect(content.querySelector('.MuiSkeleton-root')).not.toBeInTheDocument()
  })

  it('keeps the section visible and inert while the global indicator shows loading', async () => {
    const router = openArchive()
    const editor = await screen.findByLabelText('Displayed section')
    const request = deferred()
    mocks.fetch.mockReturnValue(request.promise)

    await navigate(router, 'data/first')
    expect(editor).toBeVisible()
    expect(editor).toHaveValue('data')
    expect(editor.closest('[inert]')).not.toBeNull()
    expect(editor.closest('[aria-busy]')).toHaveAttribute('aria-busy', 'true')
    expect(document.querySelector('.MuiSkeleton-root')).not.toBeInTheDocument()
    const progress = await screen.findByRole('progressbar')
    expect(progress).toHaveStyle({position: 'fixed', top: 0})
    expect(screen.getAllByRole('progressbar')).toHaveLength(1)
    expect(screen.getByTestId('archive-content')).not.toContainElement(progress)

    await act(async () => request.resolve())
    await waitFor(() => expect(editor).toHaveValue('data/first'))
    expect(editor.closest('[inert]')).toBeNull()
    expect(editor.closest('[aria-busy]')).toHaveAttribute('aria-busy', 'false')
    await waitFor(() =>
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument(),
    )
    expect(mocks.fetch).toHaveBeenCalledTimes(1)
  })

  it('reuses cached sections without redundant requests or skeletons', async () => {
    const router = openArchive()
    const editor = await screen.findByLabelText('Displayed section')
    await navigate(router, 'data/first')
    await waitFor(() => expect(editor).toHaveValue('data/first'))
    await navigate(router, 'data')
    await waitFor(() => expect(editor).toHaveValue('data'))

    await waitFor(() =>
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument(),
    )
    expect(document.querySelector('.MuiSkeleton-root')).not.toBeInTheDocument()
    expect(mocks.fetch).toHaveBeenCalledTimes(1)
  })

  it('keeps the latest selection when an earlier request resolves last', async () => {
    const router = openArchive()
    const editor = await screen.findByLabelText('Displayed section')
    const first = deferred()
    const second = deferred()
    mocks.fetch.mockImplementation((_entryId, path) =>
      path === 'data/first' ? first.promise : second.promise,
    )

    await navigate(router, 'data/first')
    await navigate(router, 'data/second')
    expect(editor).toHaveValue('data')
    await act(async () => second.resolve())
    await waitFor(() => expect(editor).toHaveValue('data/second'))
    await act(async () => first.resolve())
    expect(editor).toHaveValue('data/second')
    await waitFor(() =>
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument(),
    )
  })

  it('allows returning to cached content while a request remains in flight', async () => {
    const router = openArchive()
    const editor = await screen.findByLabelText('Displayed section')
    const request = deferred()
    mocks.fetch.mockReturnValue(request.promise)
    await navigate(router, 'data/first')
    await screen.findByRole('progressbar')

    await navigate(router, 'data')
    expect(editor).toHaveValue('data')
    expect(editor.closest('[inert]')).toBeNull()
    expect(screen.getByRole('progressbar')).toBeVisible()
    await act(async () => request.resolve())
    expect(editor).toHaveValue('data')
    await waitFor(() =>
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument(),
    )
  })

  it('clears the loading state when the requested section fails', async ({
    onTestFinished,
  }) => {
    const handleError = (event: ErrorEvent) => {
      if (event.error?.message === 'Section unavailable') event.preventDefault()
    }
    window.addEventListener('error', handleError)
    onTestFinished(() => window.removeEventListener('error', handleError))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const router = openArchive()
    await screen.findByLabelText('Displayed section')
    const request = deferred()
    mocks.fetch.mockReturnValue(request.promise)
    await navigate(router, 'data/first')
    await screen.findByRole('progressbar')

    await act(async () => request.reject(new Error('Section unavailable')))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Section unavailable',
    )
    await waitFor(() =>
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument(),
    )
    await navigate(router, 'data')
    expect(await screen.findByLabelText('Displayed section')).toHaveValue(
      'data',
    )
  })

  it('does not retain the previous entry while another entry loads', async () => {
    const router = openArchive()
    const editor = await screen.findByLabelText('Displayed section')
    // Exercise the component's entry reset even when another query has warmed
    // the next entry, so the loader itself returns immediately.
    queryClients.at(-1)!.setQueryData(queryKeys.archive.detail('other', ''), {})
    const request = deferred()
    mocks.fetch.mockReturnValue(request.promise)
    await navigate(router, 'data', 'other')
    expect(editor).not.toBeInTheDocument()
    expect(document.querySelector('.MuiSkeleton-root')).toBeInTheDocument()
    await act(async () => request.resolve())
    expect(await screen.findByLabelText('Displayed section')).toHaveValue(
      'data',
    )
  })
})
