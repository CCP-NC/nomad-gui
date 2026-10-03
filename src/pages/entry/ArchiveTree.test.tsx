import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {act, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {queryKeys} from '../../api/queryKeys'
import {
  addDefinitions,
  mockArchive,
} from '../../components/archive/archive.helper'
import {
  ArchiveTreeItem,
  createArchiveStructureRequest,
  findItem,
} from '../../components/archive/archiveOutline'
import useFilesTree from '../../components/page/useFilesTree'
import {MSectionResponse} from '../../models/graphResponseModels'
import ArchiveTree from './ArchiveTree'
import {
  ArchiveTreeExpandButton,
  ArchiveTreeToggleProvider,
} from './ArchiveTreeFrame'

const mockApi = vi.hoisted(() => ({graph: vi.fn()}))
vi.mock('../../api/useApi', () => ({default: () => mockApi}))
// the permissions of the entry, covered by the tests of the item actions
vi.mock('./useArchiveEditable', () => ({
  default: () => ({writable: false, preview: false, isEditable: () => false}),
}))
// names, as in the archive
vi.mock('./useTechnicalViewToggle', () => ({
  default: () => ({technicalView: true, onTechnicalViewToggle: () => {}}),
}))

// Records the items of every render of the tree.
const renderedItemCounts: number[] = []
let renderedItems: ArchiveTreeItem[] = []
let setExpandedItems: (ids: string[]) => void = () => {}
vi.mock('../../components/page/FilesTree', () => ({
  FilesTreeInner: function FilesTreeInner() {
    const tree = useFilesTree()
    const {items} = tree
    renderedItemCounts.push(items.length)
    renderedItems = items as ArchiveTreeItem[]
    setExpandedItems = tree.setExpandedItems
    return (
      <ul>
        {items.map((item) => (
          <li key={item.id}>{item.label}</li>
        ))}
      </ul>
    )
  },
}))

const ref = '__INTERNAL__:../uploads/u/archive/e#/section'

/** A store whose root was loaded: the structure of its sections is known. */
function setupStore(loaded = true) {
  const processed = addDefinitions({
    data: {items: [{name: 'item'}]},
    metadata: {optimade: {name: 'optimade'}},
  } as MSectionResponse)
  const archive = mockArchive({data: processed})
  if (loaded) {
    const raw = structuredClone(processed) as MSectionResponse
    ;(raw.data as MSectionResponse).items = ref
    ;(raw.metadata as MSectionResponse).optimade = ref
    archive.sourceArchive = raw
  }
  return archive
}

describe('ArchiveTree', () => {
  it('shows the store in the first render', () => {
    setupStore()
    const queryClient = new QueryClient()
    // the section query of the path was already settled
    queryClient.setQueryData(queryKeys.archive.detail('entryId', ''), {
      entryId: 'entryId',
      path: '',
    })

    render(
      <QueryClientProvider client={queryClient}>
        <ArchiveTreeToggleProvider>
          <ArchiveTree entryId='entryId' path='' basePath='/archive' />
        </ArchiveTreeToggleProvider>
      </QueryClientProvider>,
    )

    expect(screen.getByText('data')).toBeInTheDocument()
    expect(screen.getByText('metadata')).toBeInTheDocument()
    expect(screen.queryByTestId('archive-tree-loading')).not.toBeInTheDocument()
    // the tree was never rendered empty
    expect(renderedItemCounts.length).toBeGreaterThan(0)
    expect(renderedItemCounts.every((count) => count === 2)).toBe(true)
  })

  it('keeps the page of a list when the path leaves it', () => {
    const processed = addDefinitions({
      data: {
        items: Array.from({length: 25}, (_, i) => ({name: `item-${i}`})),
        wide: {name: 'wide'},
      },
    } as MSectionResponse)
    const archive = mockArchive({data: processed})
    archive.sourceArchive = structuredClone(processed)
    const queryClient = new QueryClient()
    for (const path of ['data/items/23', 'data/wide']) {
      queryClient.setQueryData(queryKeys.archive.detail('entryId', path), {
        entryId: 'entryId',
        path,
      })
    }
    const tree = (path: string) => (
      <QueryClientProvider client={queryClient}>
        <ArchiveTreeToggleProvider>
          <ArchiveTree entryId='entryId' path={path} basePath='/archive' />
        </ArchiveTreeToggleProvider>
      </QueryClientProvider>
    )

    // the list shows the page that contains the path
    const {rerender} = render(tree('data/items/23'))
    expect(findItem(renderedItems, 'data/items')?.pagination?.page).toBe(2)

    rerender(tree('data/wide'))
    expect(findItem(renderedItems, 'data/items')?.pagination?.page).toBe(2)
    expect(
      findItem(renderedItems, 'data/items')?.children?.map((item) => item.id),
    ).toContain('data/items/23')
  })

  it('refreshes the whole tree after changes were saved', async () => {
    // before the save: `metadata` and `results/method` have subsections
    const before = addDefinitions({
      data: {name: 'data'},
      metadata: {optimade: {name: 'optimade'}},
      results: {method: {simulation: {name: 's'}}, material: {name: 'm'}},
    } as MSectionResponse)
    const archive = mockArchive({data: before})
    archive.sourceArchive = structuredClone(before)

    // The save changed other sections on the server: `metadata` lost its
    // subsection, `results` lost `method` and got `extra`, `workflow` is new.
    const after = addDefinitions({
      data: {name: 'data'},
      metadata: {name: 'metadata'},
      results: {material: {}, extra: {sub: {}}},
      workflow: {name: 'workflow'},
    } as MSectionResponse)
    // the response to the request of the root: `results` is walked one level
    const root = structuredClone(after)
    Object.assign(root.results as MSectionResponse, {material: ref, extra: ref})
    // the response to the request of the structure of `results`
    const results = {results: {material: {}, extra: {sub: ref}}}
    mockApi.graph.mockReset()
    mockApi.graph.mockImplementation(
      async (request: {entries: {entryId: {archive: MSectionResponse}}}) =>
        request.entries.entryId.archive.m_request
          ? {
              entries: {entryId: {archive: structuredClone(after)}},
              source: {entries: {entryId: {archive: root}}},
            }
          : {
              entries: {entryId: {archive: results}},
              source: {entries: {entryId: {archive: results}}},
            },
    )
    const queryClient = new QueryClient()
    queryClient.setQueryData(queryKeys.archive.detail('entryId', ''), {
      entryId: 'entryId',
      path: '',
    })

    render(
      <QueryClientProvider client={queryClient}>
        <ArchiveTreeToggleProvider>
          <ArchiveTree entryId='entryId' path='' basePath='/archive' />
        </ArchiveTreeToggleProvider>
      </QueryClientProvider>,
    )
    // `results` is open, it is not on the displayed path
    act(() => setExpandedItems(['results']))
    const item = (id: string) => findItem(renderedItems, id)
    const children = (id: string) =>
      item(id)?.children?.map((child) => child.id)
    expect(item('metadata')?.isLeaf).toBe(false)
    expect(children('results')).toEqual(['results/method', 'results/material'])
    expect(mockApi.graph).not.toHaveBeenCalled()

    // save
    act(() => archive.clearChangeStack())
    await act(() =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.archive.entry('entryId'),
      }),
    )

    // sections appeared and disappeared, also in the open section elsewhere
    await waitFor(() =>
      expect(children('results')).toEqual([
        'results/material',
        'results/extra',
      ]),
    )
    expect(renderedItems.map((root) => root.id)).toEqual([
      'data',
      'metadata',
      'results',
      'workflow',
    ])
    // sections that lost their subsections lost their arrow, new ones got one
    expect(item('metadata')?.isLeaf).toBe(true)
    expect(item('results/material')?.isLeaf).toBe(true)
    expect(item('results/extra')?.isLeaf).toBe(false)
    // one request for the root and the displayed section, one for `results`
    expect(mockApi.graph).toHaveBeenCalledTimes(2)
  })

  it('loads the structure of an expanded node that is not in the store', async () => {
    // after changes were saved, only the root and the path are loaded again:
    // `data` is expanded, but its subsections are only referenced
    setupStore()
    const structure = {data: {items: [{}, {}]}}
    mockApi.graph.mockReset()
    mockApi.graph.mockResolvedValue({
      entries: {entryId: {archive: structure}},
      source: {entries: {entryId: {archive: structure}}},
    })
    const queryClient = new QueryClient()
    queryClient.setQueryData(queryKeys.archive.detail('entryId', 'data'), {
      entryId: 'entryId',
      path: 'data',
    })

    render(
      <QueryClientProvider client={queryClient}>
        <ArchiveTreeToggleProvider>
          <ArchiveTree entryId='entryId' path='data' basePath='/archive' />
        </ArchiveTreeToggleProvider>
      </QueryClientProvider>,
    )

    await waitFor(() =>
      expect(
        findItem(renderedItems, 'data')?.children?.map((item) => item.id),
      ).toEqual(['data/items']),
    )
    expect(mockApi.graph).toHaveBeenCalledTimes(1)
    expect(mockApi.graph).toHaveBeenCalledWith(
      {
        entries: {
          entryId: {
            archive: createArchiveStructureRequest('data', 1, 'section'),
          },
        },
      },
      {noLoading: true},
    )
  })

  it('keeps the header while loading', () => {
    setupStore(false)
    const queryClient = new QueryClient()
    // never resolves, the tree stays in its loading state
    queryClient.setQueryDefaults(queryKeys.archive.entry('entryId'), {
      queryFn: () => new Promise(() => {}),
    })

    render(
      <QueryClientProvider client={queryClient}>
        <ArchiveTreeToggleProvider>
          <ArchiveTree entryId='entryId' path='data' basePath='/archive' />
        </ArchiveTreeToggleProvider>
      </QueryClientProvider>,
    )

    expect(screen.getByTestId('archive-tree')).toBeInTheDocument()
    expect(screen.getByText('Archive')).toBeInTheDocument()
    expect(screen.getByTestId('archive-tree-loading')).toBeInTheDocument()
  })

  it('collapses and expands the tree', async () => {
    setupStore(false)
    const queryClient = new QueryClient()
    queryClient.setQueryDefaults(queryKeys.archive.entry('entryId'), {
      queryFn: () => new Promise(() => {}),
    })

    render(
      <QueryClientProvider client={queryClient}>
        <ArchiveTreeToggleProvider>
          <ArchiveTree entryId='entryId' path='' basePath='/archive' />
          <ArchiveTreeExpandButton />
        </ArchiveTreeToggleProvider>
      </QueryClientProvider>,
    )

    // the expand button only shows while the tree is collapsed
    expect(
      screen.queryByRole('button', {name: 'Expand archive tree'}),
    ).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', {name: 'Collapse archive tree'}))
    const column = screen
      .getByTestId('archive-tree')
      .closest('.MuiCollapse-root')
    await waitFor(() => expect(column).toHaveClass('MuiCollapse-hidden'))

    fireEvent.click(screen.getByRole('button', {name: 'Expand archive tree'}))
    await waitFor(() =>
      expect(screen.getByTestId('archive-tree')).toBeVisible(),
    )
    expect(
      screen.queryByRole('button', {name: 'Expand archive tree'}),
    ).not.toBeInTheDocument()
  })
})
