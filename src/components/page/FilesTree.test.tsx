import {ThemeProvider, createTheme} from '@mui/material/styles'
import {Link} from '@tanstack/react-router'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React, {ComponentProps, useEffect, useState} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {lightTheme} from '../theme/themeOptions'
import {PaginationType} from './CustomPagination'
import FilesTree, {LOADING_SPINNER_DELAY_MS} from './FilesTree'
import TreeContext, {FileTreeItem, FileTreeMode} from './FilesTreeContext'

const theme = createTheme(lightTheme, {
  transitions: {create: () => 'none'},
})

vi.mock('@tanstack/react-router', () => ({
  Link: ({children, to, onClick, ...rest}: ComponentProps<typeof Link>) => (
    <a href={to} onClick={onClick} {...rest}>
      {children as React.ReactNode}
    </a>
  ),
}))

function makeFile(path: string, label: string): FileTreeItem {
  return {id: path, label, m_is: 'File', href: `/projects/proj1/files/${path}`}
}

function makeDir(
  id: string,
  label: string,
  children?: FileTreeItem[],
  pagination?: PaginationType,
  isEmpty?: boolean,
): FileTreeItem {
  return {
    id,
    label,
    m_is: 'Directory',
    href: `/projects/proj1/files/${id}`,
    ...(children !== undefined && {children}),
    ...(pagination && {pagination}),
    ...(isEmpty !== undefined && {isEmpty}),
  }
}

// A mock async function that resolves immediately, standing in for
// loadFolderChildren/reloadFilesTree in tests that don't care about timing.
const asyncNoop = () => vi.fn().mockResolvedValue(undefined)

const defaultPagination: PaginationType = {
  page: 1,
  page_size: 20,
  order: 'asc',
  total: 20,
}

interface ContextOverrides {
  items?: FileTreeItem[]
  expandedItems?: string[]
  selectedItem?: string | string[]
  rootPagination?: PaginationType
  loadFolderChildren?: ReturnType<typeof vi.fn>
  setExpandedItems?: ReturnType<typeof vi.fn>
  reloadFilesTree?: ReturnType<typeof vi.fn>
  mode?: FileTreeMode
  selectedFiles?: string[]
  setSelectedFiles?: ReturnType<typeof vi.fn>
  selectedFolder?: string | null
  setSelectedFolder?: ReturnType<typeof vi.fn>
  loadChildrenOnNavigate?: boolean
  itemAdornment?: (item: FileTreeItem) => React.ReactNode
}

type TreeContextProps = ComponentProps<typeof TreeContext.Provider>['value']

function buildContextValue(overrides: ContextOverrides = {}): TreeContextProps {
  return {
    items: overrides.items ?? [],
    expandedItems: overrides.expandedItems ?? [],
    selectedItem: overrides.selectedItem ?? '',
    rootPagination: overrides.rootPagination,
    loadFolderChildren: overrides.loadFolderChildren ?? asyncNoop(),
    setExpandedItems: overrides.setExpandedItems ?? vi.fn(),
    reloadFilesTree: overrides.reloadFilesTree ?? asyncNoop(),
    isDrawerMode: false,
    isMobileMedium: false,
    isMobileSmall: false,
    isTreeOpen: true,
    setIsTreeOpen: () => {},
    mode: overrides.mode ?? 'navigation',
    selectedFiles: overrides.selectedFiles ?? [],
    setSelectedFiles: overrides.setSelectedFiles ?? vi.fn(),
    selectedFolder: overrides.selectedFolder ?? null,
    setSelectedFolder: overrides.setSelectedFolder ?? vi.fn(),
    loadChildrenOnNavigate: overrides.loadChildrenOnNavigate,
    itemAdornment: overrides.itemAdornment,
    path: '/',
  } as TreeContextProps
}

function renderWithContext(overrides: ContextOverrides = {}) {
  return render(
    <ThemeProvider theme={theme}>
      <TreeContext.Provider value={buildContextValue(overrides)}>
        <FilesTree />
      </TreeContext.Provider>
    </ThemeProvider>,
  )
}

/** Combines `userEvent.setup()` with `renderWithContext` for tests that simulate user interaction. */
function setup(overrides: ContextOverrides = {}) {
  return {
    user: userEvent.setup(),
    ...renderWithContext(overrides),
  }
}

/** The `<li>` tree item row containing the given label text. */
function getRow(text: string) {
  return screen.getByText(text).closest('li') as HTMLElement
}

describe('FilesTree', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('rendering', () => {
    it('renders without crashing when items is empty', () => {
      renderWithContext({items: []})
      expect(document.querySelector('[role="tree"]')).toBeInTheDocument()
    })

    it('renders file items', () => {
      renderWithContext({
        items: [makeFile('readme.md', 'readme.md')],
      })
      expect(screen.getByText('readme.md')).toBeInTheDocument()
    })

    it('renders directory items', () => {
      renderWithContext({
        items: [makeDir('src', 'src')],
      })
      expect(screen.getByText('src')).toBeInTheDocument()
    })

    it('renders nested file items', () => {
      renderWithContext({
        items: [makeDir('src', 'src', [makeFile('src/index.ts', 'index.ts')])],
        expandedItems: ['src'],
      })
      expect(screen.getByText('index.ts')).toBeInTheDocument()
    })

    it('renders a link with correct href for file items in navigation mode', () => {
      renderWithContext({
        items: [makeFile('notes.txt', 'notes.txt')],
        mode: 'navigation',
      })
      const link = screen.getByRole('link', {name: /notes\.txt/i})
      expect(link).toHaveAttribute('href', '/projects/proj1/files/notes.txt')
    })

    it('does NOT render a link for file items in single-file-select mode', () => {
      renderWithContext({
        items: [makeFile('notes.txt', 'notes.txt')],
        mode: 'single-file-select',
      })
      expect(
        screen.queryByRole('link', {name: /notes\.txt/i}),
      ).not.toBeInTheDocument()
      expect(screen.getByText('notes.txt')).toBeInTheDocument()
    })

    it('renders new files when props change (simulating a file upload)', () => {
      const {rerender} = renderWithContext({
        items: [makeFile('old-file.txt', 'old-file.txt')],
      })
      expect(screen.getByText('old-file.txt')).toBeInTheDocument()

      // Simulate a file upload by changing the items prop
      rerender(
        <ThemeProvider theme={theme}>
          <TreeContext.Provider
            value={buildContextValue({
              items: [makeFile('new-file.txt', 'new-file.txt')],
            })}
          >
            <FilesTree />
          </TreeContext.Provider>
        </ThemeProvider>,
      )

      expect(screen.getByText('new-file.txt')).toBeInTheDocument()
      expect(screen.queryByText('old-file.txt')).not.toBeInTheDocument()
    })
  })

  describe('root pagination', () => {
    it('does NOT render root pagination when total <= page_size', () => {
      renderWithContext({
        items: [makeFile('a.txt', 'a.txt')],
        rootPagination: {...defaultPagination, total: 5, page_size: 20},
      })
      expect(
        screen.queryByTestId('pagination-root-container'),
      ).not.toBeInTheDocument()
    })

    it('renders root pagination when total > page_size', () => {
      renderWithContext({
        items: [makeFile('a.txt', 'a.txt')],
        rootPagination: {...defaultPagination, total: 100, page_size: 20},
      })
      expect(
        screen.queryByTestId('pagination-root-container'),
      ).toBeInTheDocument()
    })

    it('calls loadFolderChildren with empty path and page number on root pagination click', async () => {
      const loadFolderChildren = asyncNoop()

      const {user} = setup({
        items: Array.from({length: 20}, (_, i) =>
          makeFile(`file${i}.txt`, `file${i}.txt`),
        ),
        rootPagination: {
          ...defaultPagination,
          total: 100,
          page_size: 20,
          page: 1,
        },
        loadFolderChildren,
      })

      const pagination = screen.getByTestId('pagination-root-container')
      const nextButton = within(pagination).getByRole('button', {
        name: 'go-to-next-page',
      })
      await user.click(nextButton)

      expect(loadFolderChildren).toHaveBeenCalledWith('', 2)
    })

    it('disables previous buttons on first page', () => {
      renderWithContext({
        items: [makeFile('a.txt', 'a.txt')],
        rootPagination: {
          ...defaultPagination,
          total: 100,
          page_size: 20,
          page: 1,
        },
      })

      const pagination = screen.getByTestId('pagination-root-container')
      const previousButton = within(pagination).getByRole('button', {
        name: 'go-to-previous-page',
      })
      const firstPageButton = within(pagination).getByRole('button', {
        name: 'go-to-first-page',
      })
      expect(previousButton).toBeDisabled()
      expect(firstPageButton).toBeDisabled()
    })

    it('disables next buttons on last page', () => {
      renderWithContext({
        items: Array.from({length: 20}, (_, i) =>
          makeFile(`file${i}.txt`, `file${i}.txt`),
        ),
        rootPagination: {
          ...defaultPagination,
          total: 21,
          page_size: 20,
          page: 2,
        },
      })
      const pagination = screen.getByTestId('pagination-root-container')
      const nextPageButton = within(pagination).getByRole('button', {
        name: 'go-to-next-page',
      })
      const lastPageButton = within(pagination).getByRole('button', {
        name: 'go-to-last-page',
      })
      expect(nextPageButton).toBeDisabled()
      expect(lastPageButton).toBeDisabled()
    })
  })

  describe('expand / collapse', () => {
    it('calls loadFolderChildren when expanding a directory without children', async () => {
      const loadFolderChildren = asyncNoop()
      const setExpandedItems = vi.fn((updater) => updater([]))

      const {user} = setup({
        items: [makeDir('docs', 'docs')],
        expandedItems: [],
        loadFolderChildren,
        setExpandedItems,
      })

      const expandButton = screen.getByRole('button', {name: /expand item/i})
      await user.click(expandButton)

      expect(loadFolderChildren).toHaveBeenCalledWith('docs', 1)
    })

    it('does NOT call loadFolderChildren when expanding a directory that already has children', async () => {
      const loadFolderChildren = asyncNoop()
      const setExpandedItems = vi.fn((updater) => updater([]))

      const {user} = setup({
        items: [makeDir('docs', 'docs', [makeFile('docs/a.md', 'a.md')])],
        expandedItems: [],
        loadFolderChildren,
        setExpandedItems,
      })

      const expandButton = screen.getByRole('button', {name: /expand item/i})
      await user.click(expandButton)

      expect(loadFolderChildren).not.toHaveBeenCalled()
    })

    it('toggles expanded state when collapse button is clicked', async () => {
      const setExpandedItems = vi.fn((updater) => updater(['docs']))

      const {user} = setup({
        items: [makeDir('docs', 'docs', [makeFile('docs/a.md', 'a.md')])],
        expandedItems: ['docs'],
        setExpandedItems,
      })

      const collapseButton = screen.getByRole('button', {
        name: /collapse item/i,
      })
      await user.click(collapseButton)

      expect(setExpandedItems).toHaveBeenCalled()
    })

    it('renders a disabled expand button for empty directories (isEmpty=true)', () => {
      renderWithContext({
        items: [makeDir('empty', 'empty', [], undefined, true)],
        expandedItems: [],
      })

      const expandButton = screen.getByRole('button', {name: /expand item/i})
      expect(expandButton).toBeInTheDocument()
      expect(expandButton).toBeDisabled()
    })

    it('shows an "Empty folder" tooltip when hovering the disabled expand icon', async () => {
      const {user} = setup({
        items: [makeDir('empty', 'empty', [], undefined, true)],
        expandedItems: [],
      })

      const expandButton = screen.getByRole('button', {name: /expand item/i})
      // Disabled buttons have pointer-events: none, so hover the wrapping span.
      await user.hover(expandButton.parentElement as HTMLElement)

      expect(await screen.findByRole('tooltip')).toHaveTextContent(
        /empty folder/i,
      )
    })
  })

  describe('item adornment', () => {
    function getAdornment() {
      return document.querySelector(
        '[data-testid="item-adornment"]',
      ) as HTMLElement | null
    }

    it('renders the adornment returned by itemAdornment for an item', () => {
      renderWithContext({
        items: [makeDir('Sample', 'Sample')],
        itemAdornment: (item) =>
          item.id === 'Sample' ? (
            <span data-testid='item-adornment'>*</span>
          ) : null,
      })
      expect(getAdornment()).toBeInTheDocument()
    })

    it('renders nothing when itemAdornment returns null for an item', () => {
      renderWithContext({
        items: [makeDir('Analysis', 'Analysis')],
        itemAdornment: (item) =>
          item.id === 'Sample' ? (
            <span data-testid='item-adornment'>*</span>
          ) : null,
      })
      expect(getAdornment()).not.toBeInTheDocument()
    })

    it('renders nothing when itemAdornment is not configured', () => {
      renderWithContext({
        items: [makeDir('Sample', 'Sample')],
      })
      expect(getAdornment()).not.toBeInTheDocument()
    })

    it('passes the full tree item to itemAdornment', () => {
      const itemAdornment = vi.fn().mockReturnValue(null)
      renderWithContext({
        items: [{...makeDir('Sample', 'Sample'), instantiable: true}],
        itemAdornment,
      })
      expect(itemAdornment).toHaveBeenCalledWith(
        expect.objectContaining({id: 'Sample', instantiable: true}),
      )
    })
  })

  describe('child folder pagination', () => {
    const childPagination: PaginationType = {
      page: 1,
      page_size: 20,
      order: 'asc',
      total: 50,
    }

    it('renders pagination inside an expanded directory when total > page_size', () => {
      renderWithContext({
        items: [
          makeDir(
            'src',
            'src',
            Array.from({length: 20}, (_, i) =>
              makeFile(`src/f${i}.ts`, `f${i}.ts`),
            ),
            childPagination,
          ),
        ],
        expandedItems: ['src'],
      })

      expect(screen.getByText(/of 50/)).toBeInTheDocument()
    })

    it('calls loadFolderChildren with folder path and new page when paginating inside a folder', async () => {
      const loadFolderChildren = asyncNoop()

      const {user} = setup({
        items: [
          makeDir(
            'src',
            'src',
            Array.from({length: 20}, (_, i) =>
              makeFile(`src/f${i}.ts`, `f${i}.ts`),
            ),
            childPagination,
          ),
        ],
        expandedItems: ['src'],
        loadFolderChildren,
      })

      const nextButton = screen.getByRole('button', {
        name: 'go-to-next-page',
      })
      await user.click(nextButton)

      expect(loadFolderChildren).toHaveBeenCalledWith('src', 2)
    })
  })

  describe('navigation mode', () => {
    it('triggers loadFolderChildren when a directory link is clicked', async () => {
      const loadFolderChildren = asyncNoop()

      const {user} = setup({
        items: [makeDir('reports', 'reports')],
        expandedItems: [],
        loadFolderChildren,
        mode: 'navigation',
      })

      const link = screen.getByRole('link', {name: /reports/i})
      await user.click(link)

      await waitFor(() => {
        expect(loadFolderChildren).toHaveBeenCalledWith('reports', 1)
      })
    })

    it('does not load directory children when navigation loading is disabled', async () => {
      const loadFolderChildren = asyncNoop()

      const {user} = setup({
        items: [makeDir('reports', 'reports')],
        loadFolderChildren,
        loadChildrenOnNavigate: false,
        mode: 'navigation',
      })

      await user.click(screen.getByRole('link', {name: /reports/i}))

      expect(loadFolderChildren).not.toHaveBeenCalled()
    })

    it('renders file items as links in navigation mode', () => {
      renderWithContext({
        items: [makeFile('readme.md', 'readme.md')],
        mode: 'navigation',
      })
      expect(
        screen.getByRole('link', {name: /readme\.md/i}),
      ).toBeInTheDocument()
    })
  })

  describe('single-file-select mode', () => {
    it('calls setSelectedFiles when a file is clicked', async () => {
      const setSelectedFiles = vi.fn()

      const {user} = setup({
        items: [makeFile('report.pdf', 'report.pdf')],
        mode: 'single-file-select',
        setSelectedFiles,
      })

      await user.click(screen.getByText('report.pdf'))

      expect(setSelectedFiles).toHaveBeenCalledWith(['report.pdf'])
    })

    it('does NOT call setSelectedFiles when a directory is clicked and load its children', async () => {
      const setSelectedFiles = vi.fn()
      const loadFolderChildren = asyncNoop()

      const {user} = setup({
        items: [makeDir('docs', 'docs')],
        expandedItems: [],
        mode: 'single-file-select',
        setSelectedFiles,
        loadFolderChildren,
      })

      await user.click(screen.getByText('docs'))

      expect(setSelectedFiles).not.toHaveBeenCalled()
      expect(loadFolderChildren).toHaveBeenCalledWith('docs', 1)
    })

    it('toggles directory expansion when clicking on a directory in single-file-select mode', async () => {
      const setExpandedItems = vi.fn((updater) => updater([]))
      const loadFolderChildren = asyncNoop()

      const {user} = setup({
        items: [makeDir('docs', 'docs')],
        expandedItems: [],
        mode: 'single-file-select',
        setExpandedItems,
        loadFolderChildren,
      })

      await user.click(screen.getByText('docs'))

      expect(setExpandedItems).toHaveBeenCalled()
    })

    it('reflects the selected file as the selectedItem in single-file-select mode', () => {
      renderWithContext({
        items: [makeFile('a.txt', 'a.txt'), makeFile('b.txt', 'b.txt')],
        mode: 'single-file-select',
        selectedItem: 'a.txt',
        selectedFiles: ['a.txt'],
      })

      // The tree should mark "a.txt" as selected
      expect(getRow('a.txt')).toHaveAttribute('aria-checked', 'true')
      expect(getRow('b.txt')).toHaveAttribute('aria-checked', 'false')
    })

    it('renders a checkbox for files but not for folders', () => {
      renderWithContext({
        items: [makeFile('a.txt', 'a.txt'), makeDir('docs', 'docs')],
        mode: 'single-file-select',
      })

      expect(within(getRow('a.txt')).getByRole('checkbox')).toBeInTheDocument()
      expect(
        within(getRow('docs')).queryByRole('checkbox'),
      ).not.toBeInTheDocument()
    })

    it('toggles selection when clicking directly on the checkbox', async () => {
      const setSelectedFiles = vi.fn()

      const {user} = setup({
        items: [makeFile('report.pdf', 'report.pdf')],
        mode: 'single-file-select',
        setSelectedFiles,
      })

      await user.click(screen.getByRole('checkbox'))

      expect(setSelectedFiles).toHaveBeenCalledTimes(1)
      expect(setSelectedFiles).toHaveBeenCalledWith(['report.pdf'])
    })

    it('deselects an already-selected file when clicked again', async () => {
      const setSelectedFiles = vi.fn()

      const {user} = setup({
        items: [makeFile('report.pdf', 'report.pdf')],
        mode: 'single-file-select',
        selectedFiles: ['report.pdf'],
        setSelectedFiles,
      })

      await user.click(screen.getByText('report.pdf'))

      expect(setSelectedFiles).toHaveBeenCalledWith([])
    })
  })

  describe('multi-file-select mode', () => {
    // Holds real selection and expansion state so clicks accumulate.
    function StatefulTree({
      items,
      initialExpandedItems = [],
      onSelectedFilesChange,
    }: {
      items: FileTreeItem[]
      initialExpandedItems?: string[]
      onSelectedFilesChange?: (selectedFiles: string[]) => void
    }) {
      const [selectedFiles, setSelectedFiles] = useState<string[]>([])
      const [expandedItems, setExpandedItems] =
        useState<string[]>(initialExpandedItems)
      useEffect(() => {
        onSelectedFilesChange?.(selectedFiles)
      }, [selectedFiles, onSelectedFilesChange])
      return (
        <TreeContext.Provider
          value={
            {
              ...buildContextValue({items, mode: 'multi-file-select'}),
              selectedItem: selectedFiles,
              selectedFiles,
              setSelectedFiles,
              expandedItems,
              setExpandedItems,
            } as TreeContextProps
          }
        >
          <FilesTree />
        </TreeContext.Provider>
      )
    }

    function setupStateful(
      items: FileTreeItem[],
      initialExpandedItems: string[] = [],
    ) {
      let selectedFiles: string[] = []
      const utils = render(
        <ThemeProvider theme={theme}>
          <StatefulTree
            items={items}
            initialExpandedItems={initialExpandedItems}
            onSelectedFilesChange={(files) => (selectedFiles = files)}
          />
        </ThemeProvider>,
      )
      return {
        user: userEvent.setup(),
        getSelectedFiles: () => selectedFiles,
        ...utils,
      }
    }

    const files = [
      makeFile('a.txt', 'a.txt'),
      makeFile('b.txt', 'b.txt'),
      makeFile('c.txt', 'c.txt'),
    ]

    it('renders the tree as multiselectable', () => {
      renderWithContext({items: files, mode: 'multi-file-select'})
      expect(screen.getByRole('tree')).toHaveAttribute(
        'aria-multiselectable',
        'true',
      )
    })

    it('renders a checkbox for files but not for folders', () => {
      renderWithContext({
        items: [makeFile('a.txt', 'a.txt'), makeDir('docs', 'docs')],
        mode: 'multi-file-select',
      })

      expect(within(getRow('a.txt')).getByRole('checkbox')).toBeInTheDocument()
      expect(
        within(getRow('docs')).queryByRole('checkbox'),
      ).not.toBeInTheDocument()
    })

    it('selects multiple files without unselecting the previous ones', async () => {
      const {user, getSelectedFiles} = setupStateful(files)

      await user.click(screen.getByText('a.txt'))
      await user.click(screen.getByText('b.txt'))
      await user.click(within(getRow('c.txt')).getByRole('checkbox'))

      expect(getSelectedFiles()).toEqual(['a.txt', 'b.txt', 'c.txt'])
    })

    it('unselects only the clicked file when it was already selected', async () => {
      const {user, getSelectedFiles} = setupStateful(files)

      await user.click(screen.getByText('a.txt'))
      await user.click(screen.getByText('b.txt'))
      await user.click(screen.getByText('a.txt'))

      expect(getSelectedFiles()).toEqual(['b.txt'])
    })

    it('highlights and checks every selected file', async () => {
      const {user} = setupStateful(files)

      await user.click(screen.getByText('a.txt'))
      await user.click(screen.getByText('c.txt'))

      for (const [label, selected] of [
        ['a.txt', true],
        ['b.txt', false],
        ['c.txt', true],
      ] as const) {
        const row = getRow(label)
        expect(row).toHaveAttribute('aria-checked', String(selected))
        expect(within(row).getByRole('checkbox')).toHaveProperty(
          'checked',
          selected,
        )
      }
    })

    it('keeps files selected after collapsing their folder', async () => {
      const {user, getSelectedFiles} = setupStateful(
        [
          makeDir('docs', 'docs', [
            makeFile('docs/a.md', 'a.md'),
            makeFile('docs/b.md', 'b.md'),
          ]),
          makeFile('root.txt', 'root.txt'),
        ],
        ['docs'],
      )

      await user.click(screen.getByText('a.md'))
      await user.click(screen.getByText('root.txt'))
      await user.click(screen.getByRole('button', {name: /collapse item/i}))

      await waitFor(() =>
        expect(screen.queryByText('a.md')).not.toBeInTheDocument(),
      )
      expect(getSelectedFiles()).toEqual(['docs/a.md', 'root.txt'])

      await user.click(screen.getByRole('button', {name: /expand item/i}))
      expect(getRow('a.md')).toHaveAttribute('aria-checked', 'true')
      expect(getRow('b.md')).toHaveAttribute('aria-checked', 'false')
      expect(getRow('root.txt')).toHaveAttribute('aria-checked', 'true')
    })

    it('does NOT select a directory when clicked, only toggles expansion', async () => {
      const setSelectedFiles = vi.fn()
      const setExpandedItems = vi.fn((updater) => updater([]))

      const {user} = setup({
        items: [makeDir('docs', 'docs')],
        mode: 'multi-file-select',
        setSelectedFiles,
        setExpandedItems,
      })

      await user.click(screen.getByText('docs'))

      expect(setSelectedFiles).not.toHaveBeenCalled()
      expect(setExpandedItems).toHaveBeenCalled()
    })
  })

  describe('single-folder-select mode', () => {
    it('renders a checkbox for folders but not for files', () => {
      renderWithContext({
        items: [makeDir('docs', 'docs', [makeFile('docs/a.md', 'a.md')])],
        expandedItems: ['docs'],
        mode: 'single-folder-select',
      })

      expect(within(getRow('docs')).getByRole('checkbox')).toBeInTheDocument()
      expect(
        within(getRow('a.md')).queryByRole('checkbox'),
      ).not.toBeInTheDocument()
    })

    it('does NOT select a folder when clicking its name, only toggles expansion', async () => {
      const setSelectedFolder = vi.fn()
      const setExpandedItems = vi.fn((updater) => updater([]))
      const loadFolderChildren = asyncNoop()

      const {user} = setup({
        items: [makeDir('docs', 'docs')],
        expandedItems: [],
        mode: 'single-folder-select',
        setSelectedFolder,
        setExpandedItems,
        loadFolderChildren,
      })

      await user.click(screen.getByText('docs'))

      expect(setSelectedFolder).not.toHaveBeenCalled()
      expect(setExpandedItems).toHaveBeenCalled()
    })

    it('selects a folder when clicking its checkbox, without toggling expansion', async () => {
      const setSelectedFolder = vi.fn()
      const setExpandedItems = vi.fn()

      const {user} = setup({
        items: [makeDir('docs', 'docs')],
        expandedItems: [],
        mode: 'single-folder-select',
        setSelectedFolder,
        setExpandedItems,
      })

      await user.click(screen.getByRole('checkbox'))

      expect(setSelectedFolder).toHaveBeenCalledWith('docs')
      expect(setExpandedItems).not.toHaveBeenCalled()
    })

    it('reflects the selectedFolder as the selectedItem', () => {
      renderWithContext({
        items: [makeDir('docs', 'docs'), makeDir('src', 'src')],
        mode: 'single-folder-select',
        selectedItem: 'docs',
        selectedFolder: 'docs',
      })

      expect(getRow('docs')).toHaveAttribute('aria-checked', 'true')
      expect(getRow('src')).toHaveAttribute('aria-checked', 'false')
    })
  })

  describe('loading state', () => {
    it('shows a loading spinner while folder children are being fetched', async () => {
      // loadFolderChildren never resolves during this test
      let resolve: () => void
      const loadFolderChildren = vi.fn(
        () =>
          new Promise<void>((res) => {
            resolve = res
          }),
      )

      const {user} = setup({
        items: [makeDir('slow-folder', 'slow-folder')],
        expandedItems: [],
        loadFolderChildren,
        setExpandedItems: vi.fn(),
      })

      const expandButton = screen.getByRole('button', {name: /expand item/i})
      await user.click(expandButton)

      // Spinner should appear while loading
      await waitFor(() => {
        expect(
          document.querySelector('.MuiCircularProgress-root'),
        ).toBeInTheDocument()
      })
      resolve!()
      await waitFor(() =>
        expect(
          document.querySelector('.MuiCircularProgress-root'),
        ).not.toBeInTheDocument(),
      )
    })
  })

  describe('delayed loading spinner', () => {
    it('keeps the toggle for loads shorter than the spinner delay', async () => {
      let resolve: () => void
      const loadFolderChildren = vi.fn(
        () =>
          new Promise<void>((res) => {
            resolve = res
          }),
      )
      const setExpandedItems = vi.fn()
      const {user} = setup({
        items: [makeDir('fast-folder', 'fast-folder')],
        expandedItems: [],
        loadFolderChildren,
        setExpandedItems,
      })

      await user.click(screen.getByRole('button', {name: /expand item/i}))
      expect(loadFolderChildren).toHaveBeenCalledTimes(1)
      // still loading, but before the delay the toggle stays in place
      expect(
        screen.getByRole('button', {name: /expand item/i}),
      ).toBeInTheDocument()
      expect(
        document.querySelector('.MuiCircularProgress-root'),
      ).not.toBeInTheDocument()

      await act(async () => resolve!())
      expect(setExpandedItems).toHaveBeenCalledTimes(1)
      await new Promise((res) => setTimeout(res, LOADING_SPINNER_DELAY_MS * 2))
      expect(
        document.querySelector('.MuiCircularProgress-root'),
      ).not.toBeInTheDocument()
    })

    it('ignores repeated clicks while loading', async () => {
      let resolve: () => void
      const loadFolderChildren = vi.fn(
        () =>
          new Promise<void>((res) => {
            resolve = res
          }),
      )
      const setExpandedItems = vi.fn()
      setup({
        items: [makeDir('slow-folder', 'slow-folder')],
        expandedItems: [],
        loadFolderChildren,
        setExpandedItems,
      })

      // both clicks land before the spinner could replace the toggle
      const toggle = screen.getByRole('button', {name: /expand item/i})
      act(() => {
        fireEvent.click(toggle)
        fireEvent.click(toggle)
      })
      await act(async () => resolve!())

      expect(loadFolderChildren).toHaveBeenCalledTimes(1)
      expect(setExpandedItems).toHaveBeenCalledTimes(1)
    })
  })

  describe('Pagination display text', () => {
    it('shows correct range for page 1', () => {
      renderWithContext({
        items: Array.from({length: 20}, (_, i) =>
          makeFile(`f${i}.txt`, `f${i}.txt`),
        ),
        rootPagination: {page: 1, page_size: 20, order: 'asc', total: 55},
      })

      expect(screen.getByText('1-20 of 55')).toBeInTheDocument()
    })

    it('shows correct range for a partial last page', () => {
      renderWithContext({
        items: Array.from({length: 15}, (_, i) =>
          makeFile(`f${i}.txt`, `f${i}.txt`),
        ),
        rootPagination: {page: 3, page_size: 20, order: 'asc', total: 55},
      })

      // page 3: leftCount = 41, rightCount = 41 + min(20, 15) - 1 = 55
      expect(screen.getByText('41-55 of 55')).toBeInTheDocument()
    })

    it('navigates to last page via double-arrow button', async () => {
      const loadFolderChildren = asyncNoop()

      const {user} = setup({
        items: Array.from({length: 20}, (_, i) =>
          makeFile(`f${i}.txt`, `f${i}.txt`),
        ),
        rootPagination: {page: 1, page_size: 20, order: 'asc', total: 60},
        loadFolderChildren,
      })

      const lastPageBtn = screen.getByRole('button', {name: 'go-to-last-page'})
      await user.click(lastPageBtn)

      // Total pages = ceil(60/20) = 3
      expect(loadFolderChildren).toHaveBeenCalledWith('', 3)
    })

    it('navigates to first page via double-arrow-left button', async () => {
      const loadFolderChildren = asyncNoop()

      const {user} = setup({
        items: Array.from({length: 20}, (_, i) =>
          makeFile(`f${i}.txt`, `f${i}.txt`),
        ),
        rootPagination: {page: 2, page_size: 20, order: 'asc', total: 60},
        loadFolderChildren,
      })

      const button = screen.getByRole('button', {
        name: 'go-to-first-page',
      })
      await user.click(button)

      expect(loadFolderChildren).toHaveBeenCalledWith('', 1)
    })
  })
})
