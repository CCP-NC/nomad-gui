import {Link} from '@tanstack/react-router'
import {act, screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {Suspense} from 'react'
import {ComponentProps} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {createMatchMedia, render} from '../../utils/test.helper'
import FilesTree from './FilesTree'
import FilesTreeProvider from './FilesTreeProvider'

// Uses the real FilesTreeProvider (unlike FilesTree.test.tsx's stubbed
// context) to guard against navigation wiping other expanded folders.

const PROJECT_ID = 'project-1'

vi.mock('@tanstack/react-router', () => ({
  Link: ({children, to, onClick, ...rest}: ComponentProps<typeof Link>) => (
    // eslint-disable-next-line jsx-a11y/anchor-is-valid
    <a
      href={to}
      onClick={onClick}
      {...rest}
    >
      {children as React.ReactNode}
    </a>
  ),
}))

vi.mock('../../api/useApi', () => ({
  default: () => ({}),
}))

// A tiny in-memory filesystem:
//   parent/
//     folderA/a.txt
//     folderB/b.txt
type FsNode =
  | {m_is: 'Directory'; children: Record<string, FsNode>}
  | {m_is: 'File'; path: string}

const BIG_FOLDER_FILE_COUNT = 49

function buildBigFolderChildren(): Record<string, FsNode> {
  const children: Record<string, FsNode> = {}
  for (let i = 1; i <= BIG_FOLDER_FILE_COUNT; i++) {
    const name = `file${String(i).padStart(2, '0')}.txt`
    children[name] = {m_is: 'File', path: `parent/bigFolder/${name}`}
  }
  return children
}

const fsTree: FsNode = {
  m_is: 'Directory',
  children: {
    parent: {
      m_is: 'Directory',
      children: {
        folderA: {
          m_is: 'Directory',
          children: {'a.txt': {m_is: 'File', path: 'parent/folderA/a.txt'}},
        },
        folderB: {
          m_is: 'Directory',
          children: {'b.txt': {m_is: 'File', path: 'parent/folderB/b.txt'}},
        },
        bigFolder: {
          m_is: 'Directory',
          children: buildBigFolderChildren(),
        },
        emptyFolder: {
          m_is: 'Directory',
          children: {},
        },
      },
    },
  },
}

function findNode(path: string): FsNode {
  const segments = path ? path.split('/').filter(Boolean) : []
  let node = fsTree
  for (const segment of segments) {
    if (node.m_is !== 'Directory') {
      throw new Error(`Not a directory: ${path}`)
    }
    node = node.children[segment]
  }
  return node
}

// Mirrors the real API: only directories on the requested path get their
// contents listed; siblings come back as bare stubs.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function buildDirectoryResponse(
  node: FsNode,
  resolvePath: string[],
  page = 1,
): any {
  if (node.m_is === 'File') {
    return {m_is: 'File', path: node.path}
  }
  const [next, ...rest] = resolvePath
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const response: any = {
    m_is: 'Directory',
    m_response: {
      pagination: {
        page,
        page_size: 20,
        order: 'asc',
        total: Object.keys(node.children).length,
      },
    },
  }
  for (const [name, child] of Object.entries(node.children)) {
    if (name === next) {
      response[name] = buildDirectoryResponse(child, rest, page)
    } else {
      response[name] =
        child.m_is === 'Directory'
          ? {m_is: 'Directory'}
          : {m_is: 'File', path: child.path}
    }
  }
  return response
}

function buildFilesResponse(
  path: string,
  mode: 'full-tree' | 'only-current-path',
  page = 1,
) {
  if (mode === 'only-current-path') {
    return buildDirectoryResponse(findNode(path), [], page)
  }
  const segments = path ? path.split('/').filter(Boolean) : []
  return buildDirectoryResponse(fsTree, segments)
}

vi.mock('../../api/queries', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../api/queries')>()
  return {
    ...actual,
    getProjectFilesOptions: (
      _api: unknown,
      projectId: string,
      path: string,
      _search: {page?: number} | undefined,
      mode: 'full-tree' | 'only-current-path',
    ) => ({
      queryKey: ['files-tree-test', projectId, path, mode, _search?.page],
      queryFn: async () => ({
        uploads: {
          [projectId]: {
            files: buildFilesResponse(path, mode, _search?.page ?? 1),
          },
        },
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      select: (data: any) => data.uploads[projectId].files,
    }),
  }
})

describe('FilesTreeProvider + FilesTree (real state management)', () => {
  beforeEach(() => {
    window.matchMedia = vi.fn(createMatchMedia(1200))
  })

  it('keeps a sibling folder open when navigating into a file inside another folder', async () => {
    const user = userEvent.setup()

    const {rerender} = render(
      <Suspense fallback={<div>loading...</div>}>
        <FilesTreeProvider
          projectId={PROJECT_ID}
          path='parent'
        >
          <FilesTree />
        </FilesTreeProvider>
      </Suspense>,
    )

    await waitFor(() => expect(screen.getByText('folderA')).toBeInTheDocument())
    expect(screen.getByText('folderB')).toBeInTheDocument()

    await user.click(
      screen.getAllByRole('button', {name: /expand item/i})[0],
    )
    await waitFor(() => expect(screen.getByText('a.txt')).toBeInTheDocument())

    await user.click(
      screen.getAllByRole('button', {name: /expand item/i})[0],
    )
    await waitFor(() => expect(screen.getByText('b.txt')).toBeInTheDocument())

    const folderARow = screen.getByText('folderA').closest('[role="treeitem"]')
    const folderBRow = screen.getByText('folderB').closest('[role="treeitem"]')
    expect(folderARow).toHaveAttribute('aria-expanded', 'true')
    expect(folderBRow).toHaveAttribute('aria-expanded', 'true')

    // Simulate the router navigating into "a.txt" via a new `path` prop.
    rerender(
      <Suspense fallback={<div>loading...</div>}>
        <FilesTreeProvider
          projectId={PROJECT_ID}
          path='parent/folderA/a.txt'
        >
          <FilesTree />
        </FilesTreeProvider>
      </Suspense>,
    )

    await waitFor(() =>
      expect(screen.getByText('a.txt')).toBeInTheDocument(),
    )
    expect(screen.getByText('b.txt')).toBeInTheDocument()

    const folderBRowAfterNavigation = screen
      .getByText('folderB')
      .closest('[role="treeitem"]') as HTMLElement
    expect(
      within(folderBRowAfterNavigation).getByText('b.txt'),
    ).toBeInTheDocument()
    expect(folderBRowAfterNavigation).toHaveAttribute('aria-expanded', 'true')
    expect(
      within(folderBRowAfterNavigation).getByRole('button', {hidden: true}),
    ).toHaveAccessibleName(/collapse item/i)
  })

  it('keeps a folder on the page the user navigated to after clicking a file inside it', async () => {
    const user = userEvent.setup()

    const {rerender} = render(
      <Suspense fallback={<div>loading...</div>}>
        <FilesTreeProvider
          projectId={PROJECT_ID}
          path='parent'
        >
          <FilesTree />
        </FilesTreeProvider>
      </Suspense>,
    )

    await waitFor(() =>
      expect(screen.getByText('bigFolder')).toBeInTheDocument(),
    )

    // Expand bigFolder (the 3rd expandable item under "parent").
    await user.click(
      screen.getAllByRole('button', {name: /expand item/i})[2],
    )
    await waitFor(() =>
      expect(screen.getByText('file01.txt')).toBeInTheDocument(),
    )

    const paginationContainer = screen.getByTestId(
      'pagination-parent/bigFolder-container',
    )
    const pageOneText = paginationContainer.textContent

    await user.click(
      within(paginationContainer).getByRole('button', {
        name: /go-to-next-page/i,
      }),
    )
    await waitFor(() =>
      expect(paginationContainer.textContent).not.toBe(pageOneText),
    )
    const pageTwoText = paginationContainer.textContent

    // async act lets the suspended query resolve before assertions run.
    await act(async () => {
      rerender(
        <Suspense fallback={<div>loading...</div>}>
          <FilesTreeProvider
            projectId={PROJECT_ID}
            path='parent/bigFolder/file21.txt'
          >
            <FilesTree />
          </FilesTreeProvider>
        </Suspense>,
      )
    })

    await waitFor(() =>
      expect(screen.getByText('file21.txt')).toBeInTheDocument(),
    )

    await waitFor(() => {
      const paginationContainerAfterNavigation = screen.getByTestId(
        'pagination-parent/bigFolder-container',
      )
      expect(paginationContainerAfterNavigation.textContent).toBe(pageTwoText)
    })
  })

  it('shows a disabled, tooltipped expand icon on first render when the current path is already an empty folder', async () => {
    const user = userEvent.setup()

    render(
      <Suspense fallback={<div>loading...</div>}>
        <FilesTreeProvider
          projectId={PROJECT_ID}
          path='parent/emptyFolder'
        >
          <FilesTree />
        </FilesTreeProvider>
      </Suspense>,
    )

    await waitFor(() =>
      expect(screen.getByText('emptyFolder')).toBeInTheDocument(),
    )

    const emptyFolderRow = screen
      .getByText('emptyFolder')
      .closest('[role="treeitem"]') as HTMLElement

    // No click was made: the initial full-tree fetch already knew this
    // folder was empty, so the icon renders disabled from the first render.
    const disabledButton = within(emptyFolderRow).getByRole('button', {
      name: /expand item/i,
    })
    expect(disabledButton).toBeDisabled()

    await user.hover(disabledButton.parentElement as HTMLElement)
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      /empty folder/i,
    )
  })

  it('shows a disabled, tooltipped expand icon (not a vanished icon) after expanding a folder that turns out to be empty', async () => {
    const user = userEvent.setup()

    render(
      <Suspense fallback={<div>loading...</div>}>
        <FilesTreeProvider
          projectId={PROJECT_ID}
          path='parent'
        >
          <FilesTree />
        </FilesTreeProvider>
      </Suspense>,
    )

    await waitFor(() =>
      expect(screen.getByText('emptyFolder')).toBeInTheDocument(),
    )

    const emptyFolderRow = screen
      .getByText('emptyFolder')
      .closest('[role="treeitem"]') as HTMLElement

    expect(
      within(emptyFolderRow).getByRole('button', {name: /expand item/i}),
    ).toBeEnabled()

    await user.click(
      within(emptyFolderRow).getByRole('button', {name: /expand item/i}),
    )

    // Icon stays visible but becomes disabled instead of disappearing.
    await waitFor(() => {
      expect(
        within(emptyFolderRow).getByRole('button', {name: /expand item/i}),
      ).toBeDisabled()
    })

    const disabledButton = within(emptyFolderRow).getByRole('button', {
      name: /expand item/i,
    })
    // Disabled buttons have pointer-events: none, so hover the wrapping span.
    await user.hover(disabledButton.parentElement as HTMLElement)
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      /empty folder/i,
    )
  })

  it('highlights the root tree item when the current path is the project root', async () => {
    render(
      <Suspense fallback={<div>loading...</div>}>
        <FilesTreeProvider
          projectId={PROJECT_ID}
          path=''
        >
          <FilesTree />
        </FilesTreeProvider>
      </Suspense>,
    )

    await waitFor(() =>
      expect(screen.getByText('/ (root)')).toBeInTheDocument(),
    )

    const rootRow = screen
      .getByText('/ (root)')
      .closest('[role="treeitem"]') as HTMLElement
    expect(rootRow.querySelector('[data-selected]')).not.toBeNull()
  })

  it('keeps the disabled empty-folder icon after navigating to its parent', async () => {
    const {rerender} = render(
      <Suspense fallback={<div>loading...</div>}>
        <FilesTreeProvider
          projectId={PROJECT_ID}
          path='parent/emptyFolder'
        >
          <FilesTree />
        </FilesTreeProvider>
      </Suspense>,
    )

    await waitFor(() =>
      expect(screen.getByText('emptyFolder')).toBeInTheDocument(),
    )

    const emptyFolderRowBeforeNavigation = screen
      .getByText('emptyFolder')
      .closest('[role="treeitem"]') as HTMLElement
    expect(
      within(emptyFolderRowBeforeNavigation).getByRole('button', {
        name: /expand item/i,
      }),
    ).toBeDisabled()

    await act(async () => {
      rerender(
        <Suspense fallback={<div>loading...</div>}>
          <FilesTreeProvider
            projectId={PROJECT_ID}
            path='parent'
          >
            <FilesTree />
          </FilesTreeProvider>
        </Suspense>,
      )
    })

    await waitFor(() =>
      expect(screen.getByText('folderA')).toBeInTheDocument(),
    )

    // emptyFolder is a sibling stub here, not resolved by this fetch.
    const emptyFolderRowAfterNavigation = screen
      .getByText('emptyFolder')
      .closest('[role="treeitem"]') as HTMLElement
    expect(
      within(emptyFolderRowAfterNavigation).getByRole('button', {
        name: /expand item/i,
      }),
    ).toBeDisabled()
  })
})
