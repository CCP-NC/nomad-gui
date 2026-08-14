import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {render, screen} from '@testing-library/react'
import {PropsWithChildren} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {App} from './AppItem'
import {Layout} from './Layout'

const post = vi.fn()
const getValue = vi.fn()

vi.mock('../../api/useApi', () => ({
  default: () => ({post}),
}))

vi.mock('../archive/useArchive', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  default: () => ({getValue}),
}))

// The real search interface needs a large provider stack of its own: this test
// only covers that the layout item resolves the app config and hands it over.
vi.mock('../search/SearchContext', () => ({
  SearchContext: ({
    children,
    id,
    initialFiltersLocked,
  }: PropsWithChildren<{
    id?: string
    initialFiltersLocked?: Record<string, unknown>
    [key: string]: unknown
  }>) => (
    <div
      data-testid='search-context'
      data-id={id}
      data-filters-locked={JSON.stringify(initialFiltersLocked)}
    >
      {children}
    </div>
  ),
}))

vi.mock('../search/SearchPage', () => ({
  default: ({
    variant,
    getRowLink,
  }: {
    variant?: string
    getRowLink?: (row: {entry_id: string}) => {to?: unknown} | undefined
  }) => (
    <div
      data-testid='search-page'
      data-variant={variant}
      data-row-link={String(getRowLink?.({entry_id: 'entry-1'})?.to)}
    />
  ),
}))

const app = {label: 'Entries', path: 'entries', category: 'All'}
const layout: App = {type: 'app', app}

const boundLayout = {
  type: 'app',
  app: {
    ...app,
    filters_locked: {
      'results.material.material_id': {
        $property: 'data/materials/material_key',
      },
    },
  },
} as unknown as App

function renderAppItem(item: App = layout) {
  const queryClient = new QueryClient({
    defaultOptions: {queries: {retry: false}},
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <Layout layout={item} />
    </QueryClientProvider>,
  )
}

describe('AppItem', () => {
  beforeEach(() => {
    post.mockReset()
    getValue.mockReset()
  })

  it('renders a condensed search page for the validated app config', async () => {
    post.mockResolvedValue({app, search_quantities: {}})

    renderAppItem()

    // The app config is only available after validation: until then the item
    // shows a placeholder instead of suspending the surrounding layout.
    expect(screen.queryByTestId('search-page')).not.toBeInTheDocument()

    const searchPage = await screen.findByTestId('search-page')
    expect(searchPage).toHaveAttribute('data-variant', 'condensed')
    expect(post).toHaveBeenCalledWith('apps/validate', app)
    expect(screen.getByTestId('search-context')).toHaveAttribute(
      'data-id',
      'entries',
    )
  })

  it('opens results in the generic entries app instead of linking relatively', async () => {
    post.mockResolvedValue({app, search_quantities: {}})

    renderAppItem()

    expect(await screen.findByTestId('search-page')).toHaveAttribute(
      'data-row-link',
      '/apps/entries/entry-1',
    )
  })

  it('renders an error message when the app config cannot be validated', async () => {
    post.mockRejectedValue(new Error('invalid app'))

    renderAppItem()

    expect(await screen.findByText('Could not load app.')).toBeInTheDocument()
    expect(screen.queryByTestId('search-page')).not.toBeInTheDocument()
  })

  it('replaces a binding in the app config with the archive value', async () => {
    post.mockResolvedValue({
      app: boundLayout.app,
      search_quantities: {},
    })
    getValue.mockReturnValue('abc123')

    renderAppItem(boundLayout)

    await screen.findByTestId('search-page')
    expect(getValue).toHaveBeenCalledWith('data/materials/material_key')
    // The binding is validated as-is, so that the result can be shared by every
    // entry using this layout.
    expect(post).toHaveBeenCalledWith('apps/validate', boundLayout.app)
    expect(screen.getByTestId('search-context')).toHaveAttribute(
      'data-filters-locked',
      JSON.stringify({'results.material.material_id': 'abc123'}),
    )
  })

  it('does not search at all when a bound value is missing', async () => {
    post.mockResolvedValue({
      app: boundLayout.app,
      search_quantities: {},
    })
    getValue.mockReturnValue(undefined)

    renderAppItem(boundLayout)

    expect(
      await screen.findByText(
        'No data available for: data/materials/material_key.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByTestId('search-page')).not.toBeInTheDocument()
  })
})
