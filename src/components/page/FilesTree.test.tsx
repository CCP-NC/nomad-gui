import {Link} from '@tanstack/react-router'
import {render, screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React, {ComponentProps} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import FilesTree from './FilesTree'
import TreeContext, {FilePagination, FileTreeItem} from './FilesTreeContext'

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
  pagination?: FilePagination,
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

const defaultPagination: FilePagination = {
  page: 1,
  page_size: 20,
  order: 'asc',
  total: 20,
}

interface ContextOverrides {
  items?: FileTreeItem[]
  expandedItems?: string[]
  selectedItem?: string
  rootPagination?: FilePagination
  loadFolderChildren?: ReturnType<typeof vi.fn>
  setExpandedItems?: ReturnType<typeof vi.fn>
  reloadFilesTree?: ReturnType<typeof vi.fn>
}

type TreeContextProps = ComponentProps<typeof TreeContext.Provider>['value']
function renderWithContext(overrides: ContextOverrides = {}) {
  const loadFolderChildren =
    overrides.loadFolderChildren ?? vi.fn().mockResolvedValue(undefined)
  const setExpandedItems = overrides.setExpandedItems ?? vi.fn()
  const reloadFilesTree =
    overrides.reloadFilesTree ?? vi.fn().mockResolvedValue(undefined)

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
  }

  const result = render(
    <TreeContext.Provider value={contextValue as TreeContextProps}>
      <FilesTree />
    </TreeContext.Provider>,
  )

  return {...result, loadFolderChildren, setExpandedItems, reloadFilesTree}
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

    it('renders a link with correct href for file items', () => {
      renderWithContext({
        items: [makeFile('notes.txt', 'notes.txt')],
      })
      const link = screen.getByRole('link', {name: /notes\.txt/i})
      expect(link).toHaveAttribute('href', '/projects/proj1/files/notes.txt')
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
      const childPagination: FilePagination = {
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
      const childPagination: FilePagination = {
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

  describe('navigation', () => {
    it('triggers loadFolderChildren when a directory link is clicked', async () => {
      const user = userEvent.setup()
      const loadFolderChildren = vi.fn().mockResolvedValue(undefined)

      renderWithContext({
        items: [makeDir('reports', 'reports')],
        expandedItems: [],
        loadFolderChildren,
      })

      const link = screen.getByRole('link', {name: /reports/i})
      await user.click(link)

      await waitFor(() => {
        expect(loadFolderChildren).toHaveBeenCalledWith('reports', 1)
      })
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
