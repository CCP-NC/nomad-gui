import {ThemeProvider, createTheme} from '@mui/material/styles'
import {Link} from '@tanstack/react-router'
import {render, screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {path} from 'd3'
import React, {ComponentProps} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import {lightTheme} from '../theme/themeOptions'
import {PaginationType} from './CustomPagination'
import FilesTree from './FilesTree'
import TreeContext, {
  FileTreeItem,
  FileTreeMode,
  FileTreeSelectedFile,
} from './FilesTreeContext'

const theme = createTheme(lightTheme, {
  transitions: {create: () => 'none'},
})

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    onClick,
    ...rest
  }: ComponentProps<typeof Link>) => (
    <a
      href={to}
      onClick={onClick}
      {...rest}
    >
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

const defaultPagination: PaginationType = {
  page: 1,
  page_size: 20,
  order: 'asc',
  total: 20,
}

interface ContextOverrides {
  items?: FileTreeItem[]
  expandedItems?: string[]
  selectedItem?: string
  rootPagination?: PaginationType
  loadFolderChildren?: ReturnType<typeof vi.fn>
  setExpandedItems?: ReturnType<typeof vi.fn>
  reloadFilesTree?: ReturnType<typeof vi.fn>
  mode?: FileTreeMode
  selectedFile?: FileTreeSelectedFile
  setSelectedFile?: ReturnType<typeof vi.fn>
  selectedFolder?: string | null
  setSelectedFolder?: ReturnType<typeof vi.fn>
  loadChildrenOnNavigate?: boolean
}

type TreeContextProps = ComponentProps<typeof TreeContext.Provider>['value']

function renderWithContext(overrides: ContextOverrides = {}) {
  const loadFolderChildren =
    overrides.loadFolderChildren ?? vi.fn().mockResolvedValue(undefined)
  const setExpandedItems = overrides.setExpandedItems ?? vi.fn()
  const reloadFilesTree =
    overrides.reloadFilesTree ?? vi.fn().mockResolvedValue(undefined)
  const setSelectedFile = overrides.setSelectedFile ?? vi.fn()

  const contextValue = {
    items: overrides.items ?? [],
    expandedItems: overrides.expandedItems ?? [],
    selectedItem: overrides.selectedItem ?? '',
    rootPagination: overrides.rootPagination,
    loadFolderChildren,
    setExpandedItems,
    reloadFilesTree,
    isDrawerMode: false,
    isMobileMedium: false,
    isMobileSmall: false,
    isTreeOpen: true,
    setIsTreeOpen: () => {},
    mode: overrides.mode ?? 'navigation',
    selectedFile: overrides.selectedFile ?? null,
    setSelectedFile,
    selectedFolder: overrides.selectedFolder ?? null,
    setSelectedFolder: overrides.setSelectedFolder ?? vi.fn(),
    loadChildrenOnNavigate: overrides.loadChildrenOnNavigate,
    path: '/',
  }

  const result = render(
    <ThemeProvider theme={theme}>
      <TreeContext.Provider value={contextValue as TreeContextProps}>
        <FilesTree />
      </TreeContext.Provider>
    </ThemeProvider>,
  )

  return {
    ...result,
    loadFolderChildren,
    setExpandedItems,
    reloadFilesTree,
    setSelectedFile,
  }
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
        <TreeContext.Provider
          value={{
            items: [makeFile('new-file.txt', 'new-file.txt')],
            expandedItems: [],
            selectedItem: '',
            rootPagination: undefined,
            loadFolderChildren: vi.fn(),
            setExpandedItems: vi.fn(),
            reloadFilesTree: vi.fn(),
            setIsTreeOpen: vi.fn(),
            isDrawerMode: false,
            isMobileMedium: false,
            isMobileSmall: false,
            isTreeOpen: true,
            mode: 'navigation',
            selectedFile: null,
            setSelectedFile: vi.fn(),
            selectedFolder: null,
            setSelectedFolder: vi.fn(),
            path: '/',
          }}
        >
          <FilesTree />
        </TreeContext.Provider>,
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
      const user = userEvent.setup()
      const loadFolderChildren = vi.fn().mockResolvedValue(undefined)

      renderWithContext({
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
      const user = userEvent.setup()
      const loadFolderChildren = vi.fn().mockResolvedValue(undefined)
      const setExpandedItems = vi.fn((updater) => updater([]))

      renderWithContext({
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
      const user = userEvent.setup()
      const loadFolderChildren = vi.fn().mockResolvedValue(undefined)
      const setExpandedItems = vi.fn((updater) => updater([]))

      renderWithContext({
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
      const user = userEvent.setup()
      const setExpandedItems = vi.fn((updater) => updater(['docs']))

      renderWithContext({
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

    it('does not render expand button for empty directories (isEmpty=true)', () => {
      renderWithContext({
        items: [makeDir('empty', 'empty', [], undefined, true)],
        expandedItems: [],
      })

      expect(
        screen.queryByRole('button', {name: /expand item/i}),
      ).not.toBeInTheDocument()
    })
  })

  describe('child folder pagination', () => {
    it('renders pagination inside an expanded directory when total > page_size', () => {
      const childPagination: PaginationType = {
        page: 1,
        page_size: 20,
        order: 'asc',
        total: 50,
      }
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
      const user = userEvent.setup()
      const loadFolderChildren = vi.fn().mockResolvedValue(undefined)
      const childPagination: PaginationType = {
        page: 1,
        page_size: 20,
        order: 'asc',
        total: 50,
      }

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
      const user = userEvent.setup()
      const loadFolderChildren = vi.fn().mockResolvedValue(undefined)

      renderWithContext({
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
      const user = userEvent.setup()
      const loadFolderChildren = vi.fn().mockResolvedValue(undefined)

      renderWithContext({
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
    it('calls setSelectedFile when a file is clicked', async () => {
      const user = userEvent.setup()
      const setSelectedFile = vi.fn()

      renderWithContext({
        items: [makeFile('report.pdf', 'report.pdf')],
        mode: 'single-file-select',
        setSelectedFile,
      })

      await user.click(screen.getByText('report.pdf'))

      expect(setSelectedFile).toHaveBeenCalledWith('report.pdf')
    })

    it('does NOT call setSelectedFile when a directory is clicked and load its children', async () => {
      const user = userEvent.setup()
      const setSelectedFile = vi.fn()
      const loadFolderChildren = vi.fn().mockResolvedValue(undefined)

      renderWithContext({
        items: [makeDir('docs', 'docs')],
        expandedItems: [],
        mode: 'single-file-select',
        setSelectedFile,
        loadFolderChildren,
      })

      await user.click(screen.getByText('docs'))

      expect(setSelectedFile).not.toHaveBeenCalled()
      expect(loadFolderChildren).toHaveBeenCalledWith('docs', 1)
    })

    it('toggles directory expansion when clicking on a directory in single-file-select mode', async () => {
      const user = userEvent.setup()
      const setExpandedItems = vi.fn((updater) => updater([]))
      const loadFolderChildren = vi.fn().mockResolvedValue(undefined)

      renderWithContext({
        items: [makeDir('docs', 'docs')],
        expandedItems: [],
        mode: 'single-file-select',
        setExpandedItems,
        loadFolderChildren,
      })

      await user.click(screen.getByText('docs'))

      expect(setExpandedItems).toHaveBeenCalled()
    })

    it('reflects the selectedFile as the selectedItem in single-file-select mode', () => {
      renderWithContext({
        items: [makeFile('a.txt', 'a.txt'), makeFile('b.txt', 'b.txt')],
        mode: 'single-file-select',
        selectedItem: 'a.txt',
        selectedFile: 'a.txt',
      })

      // The tree should mark "a.txt" as selected
      expect(screen.getByText('a.txt')).toBeInTheDocument()
      expect(screen.getByText('b.txt')).toBeInTheDocument()
      expect(screen.getByText('a.txt').closest('li')).toHaveAttribute(
        'aria-checked',
        'true',
      )
      expect(screen.getByText('b.txt').closest('li')).toHaveAttribute(
        'aria-checked',
        'false',
      )
    })
  })

  describe('loading state', () => {
    it('shows a loading spinner while folder children are being fetched', async () => {
      const user = userEvent.setup()
      // loadFolderChildren never resolves during this test
      let resolve: () => void
      const loadFolderChildren = vi.fn(
        () =>
          new Promise<void>((res) => {
            resolve = res
          }),
      )
      const setExpandedItems = vi.fn()

      renderWithContext({
        items: [makeDir('slow-folder', 'slow-folder')],
        expandedItems: [],
        loadFolderChildren,
        setExpandedItems,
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
      const user = userEvent.setup()
      const loadFolderChildren = vi.fn().mockResolvedValue(undefined)

      renderWithContext({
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
      const user = userEvent.setup()
      const loadFolderChildren = vi.fn().mockResolvedValue(undefined)

      renderWithContext({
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
