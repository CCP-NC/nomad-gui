import {Box} from '@mui/material'
import type {StoryFn} from '@storybook/react'
import type {Meta, StoryObj} from '@storybook/react-vite'
import {ComponentProps, ReactElement, useCallback, useState} from 'react'

import {PaginationType} from './CustomPagination'
import FilesTree, {FilesTreeInner} from './FilesTree'
import TreeContext, {FileTreeItem, FileTreeMode} from './FilesTreeContext'
import {SIDEBAR_WIDTH} from './constants'

/**
 * FilesTree takes its items from `TreeContext` rather than from props, so these
 * stories fill that context with the plain `items` array below. In the app the
 * array is produced by `FilesTreeProvider` from the NOMAD graph API; nothing
 * here talks to a backend.
 */

const BASE_URL = '/projects/example/files'

function file(id: string, label: string): FileTreeItem {
  return {id, label, m_is: 'File', href: `${BASE_URL}/${id}`}
}

function directory(
  id: string,
  label: string,
  children?: FileTreeItem[],
  extra?: Partial<FileTreeItem>,
): FileTreeItem {
  return {
    id,
    label,
    m_is: 'Directory',
    href: `${BASE_URL}/${id}`,
    ...(children && {children}),
    ...extra,
  }
}

/** The dummy tree shown by most stories. */
const items: FileTreeItem[] = [
  directory('/', '/', [
    directory('folder-1', 'folder-1', [
      file('folder-1/file-1.txt', 'file-1.txt'),
      file('folder-1/file-2.txt', 'file-2.txt'),
      directory('folder-1/nested', 'nested', [
        file('folder-1/nested/file-3.txt', 'file-3.txt'),
      ]),
    ]),
    directory('folder-2', 'folder-2', [file('folder-2/file-4.txt', 'file-4')]),
    directory('empty-folder', 'empty-folder', [], {isEmpty: true}),
    file('readme.md', 'readme.md'),
  ]),
]

/** A folder holding one page of a longer listing, to show its pagination. */
const paginatedItems: FileTreeItem[] = [
  directory('/', '/', [
    directory(
      'many-files',
      'many-files',
      Array.from({length: 20}, (_, i) =>
        file(
          `many-files/file-${i + 1}.txt`,
          `file-${String(i + 1).padStart(2, '0')}.txt`,
        ),
      ),
      {pagination: {total: 60, page_size: 20, page: 1, order: 'asc'}},
    ),
  ]),
]

/** Folders with no children yet, so expanding one has to fetch them. */
const lazyItems: FileTreeItem[] = [
  directory('/', '/', [
    directory('folder-1', 'folder-1'),
    directory('folder-2', 'folder-2'),
  ]),
]

const lazyChildren: Record<string, FileTreeItem[]> = {
  'folder-1': [
    file('folder-1/file-1.txt', 'file-1.txt'),
    file('folder-1/file-2.txt', 'file-2.txt'),
  ],
  'folder-2': [file('folder-2/file-3.txt', 'file-3.txt')],
}

function withChildren(
  nodes: FileTreeItem[],
  targetId: string,
  children: FileTreeItem[],
): FileTreeItem[] {
  return nodes.map((node) => {
    if (node.id === targetId) {
      return {...node, children, isEmpty: children.length === 0}
    }
    if (node.children) {
      return {
        ...node,
        children: withChildren(node.children, targetId, children),
      }
    }
    return node
  })
}

/**
 * The box is border-box, so its own chrome — 8px of padding either side plus
 * the 1px dashed border — has to be added to a minimum width for the tree
 * inside to keep that width.
 */
const CONTAINER_CHROME = 18

/**
 * Constrains a story to a fixed width, matching the pattern used by the
 * PageActions stories. The box is resizable, so the tree can be seen at other
 * widths by dragging its bottom-right corner. Passing `minWidth` stops it being
 * dragged any narrower than that.
 */
const containerDecorator = (width: number | string, minWidth?: number) =>
  function WidthDecorator(Story: StoryFn) {
    return (
      <Box
        sx={{
          width,
          ...(minWidth && {minWidth: minWidth + CONTAINER_CHROME}),
          resize: 'horizontal',
          overflow: 'auto',
          border: '1px dashed',
          borderColor: 'divider',
          p: 1,
        }}
      >
        <Story />
      </Box>
    )
  }

type TreeContextValue = ComponentProps<typeof TreeContext.Provider>['value']

type StoryArgs = {
  /** The tree to render. */
  items: FileTreeItem[]
  /** How items behave when clicked. */
  mode: FileTreeMode
  /** The open path, used for the selected item and the location chip. */
  path: string
  /** Whether items show a file/folder icon before their label. */
  showIcons: boolean
  /** Whether the tree can be collapsed away. */
  collapsible: boolean
  /** Pagination shown under the root, when the root listing is partial. */
  rootPagination?: PaginationType
  /** Set by the lazy story, to fetch a folder's children on expand. */
  lazy?: boolean
  /** Width given to the tree; leave unset for the standard sidebar width. */
  width?: string
}

function StoryTree({
  items: initialItems,
  mode,
  path,
  showIcons,
  collapsible,
  rootPagination,
  lazy,
  hideHeader,
  width,
}: StoryArgs & {hideHeader?: boolean}) {
  const [treeItems, setTreeItems] = useState(initialItems)
  const [expandedItems, setExpandedItems] = useState<string[]>(['/'])
  const [isTreeOpen, setIsTreeOpen] = useState(true)
  const [selectedFiles, setSelectedFiles] = useState<string[]>([])
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null)

  const loadFolderChildren = useCallback(
    async (folderPath: string) => {
      if (!lazy) return
      await new Promise((resolve) => setTimeout(resolve, 600))
      setTreeItems((previous) =>
        withChildren(previous, folderPath, lazyChildren[folderPath] ?? []),
      )
    },
    [lazy],
  )

  const value = {
    items: treeItems,
    expandedItems,
    setExpandedItems,
    loadFolderChildren,
    selectedItem:
      mode === 'navigation'
        ? path
        : mode === 'single-folder-select'
          ? selectedFolder || ''
          : mode === 'multi-file-select'
            ? selectedFiles
            : selectedFiles[0] || '',
    rootPagination,
    reloadFilesTree: async () => {},
    isTreeOpen,
    setIsTreeOpen,
    isDrawerMode: false,
    isMobileSmall: false,
    isMobileMedium: false,
    mode,
    selectedFiles,
    setSelectedFiles,
    selectedFolder,
    setSelectedFolder,
    path,
    showIcons,
  } as TreeContextValue

  return (
    <TreeContext.Provider value={value}>
      <Box
        sx={{
          display: 'flex',
          width: '100%',
          height: 400,
          border: 1,
          borderColor: 'divider',
          overflow: 'hidden',
        }}
      >
        {collapsible && !hideHeader ? (
          <FilesTree />
        ) : (
          <FilesTreeInner
            hideHeader={hideHeader}
            width={width}
            collapsible={collapsible}
          />
        )}
      </Box>
    </TreeContext.Provider>
  )
}

/** Renders the tree the way the project files tab does. */
function renderTree(args: StoryArgs): ReactElement {
  return <StoryTree key={JSON.stringify(args.items)} {...args} />
}

/** Renders the tree the way the picker dialogs do. */
function renderPicker(args: StoryArgs): ReactElement {
  return (
    <StoryTree
      key={JSON.stringify(args.items)}
      {...args}
      hideHeader
      width='100%'
    />
  )
}

const meta: Meta<StoryArgs> = {
  title: 'components/page/FilesTree',
  component: FilesTree,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A file tree. Folders that arrive without children fetch them the ' +
          'first time they are expanded, and a folder holding more than one ' +
          'page of children gets its own pagination controls. `mode` decides ' +
          'whether items navigate (`navigation`) or are picked ' +
          '(`single-file-select`, `multi-file-select`, `single-folder-select`).',
      },
    },
  },
  args: {
    items,
    mode: 'navigation',
    path: '',
    showIcons: true,
    collapsible: true,
  },
  argTypes: {
    items: {control: 'object'},
    mode: {
      control: 'inline-radio',
      options: [
        'navigation',
        'single-file-select',
        'multi-file-select',
        'single-folder-select',
      ],
    },
    path: {control: 'text'},
    showIcons: {control: 'boolean'},
    collapsible: {control: 'boolean'},
    rootPagination: {control: 'object'},
    width: {control: 'text'},
    lazy: {control: false},
  },
  render: renderTree,
}

export default meta
type Story = StoryObj<StoryArgs>

/** How the tree appears in the project files tab. */
export const Navigation: Story = {}

/** Deeper in the tree: the open path is highlighted. */
export const NavigationNestedPath: Story = {
  args: {
    path: 'folder-1/file-1.txt',
  },
}

/**
 * A stripped-back navigation sidebar: always visible, with no file or folder
 * icons, so the labels carry all the meaning. This suits trees whose items are
 * not files — a schema browser, for instance.
 *
 * Navigation is the only mode that applies here; the two select modes belong to
 * the picker dialogs, which bring their own chrome. The dashed box keeps the
 * tree at sidebar width, and is resizable by its bottom-right corner so the
 * tree can be seen narrower and wider.
 */
export const PlainNavigation: Story = {
  args: {
    showIcons: false,
    collapsible: false,
    width: '100%',
  },
  argTypes: {
    // This variant is a navigation sidebar by definition, so it takes no mode.
    mode: {table: {disable: true}},
  },
  // The mode is fixed here rather than read from args: a disabled control can
  // still carry a value left over from another story, which would render this
  // in the select-mode styling.
  render: (args) => (
    <StoryTree key={JSON.stringify(args.items)} {...args} mode='navigation' />
  ),
  decorators: [containerDecorator(320, SIDEBAR_WIDTH)],
}

/** As used by `SelectFileFromProjectDialog`: clicking a file selects it. */
export const SingleFileSelect: Story = {
  args: {
    mode: 'single-file-select',
  },
  render: renderPicker,
}

/** Clicking files adds them to the selection without unselecting others. */
export const MultiFileSelect: Story = {
  args: {
    mode: 'multi-file-select',
  },
  render: renderPicker,
}

/**
 * As used by `ProjectFilesCopyMoveFileDialog`: only folders are selectable,
 * files are dimmed, and the current location gets a chip.
 */
export const SingleFolderSelect: Story = {
  args: {
    mode: 'single-folder-select',
    path: 'folder-1/file-1.txt',
  },
  render: renderPicker,
}

/** `many-files` holds 20 of 60 entries, so it gets pagination controls. */
export const PaginatedFolder: Story = {
  args: {
    items: paginatedItems,
  },
}

/** `empty-folder` is marked empty, so it has no expand arrow. */
export const EmptyFolder: Story = {}

/**
 * The folders arrive with no children. Expanding one shows a spinner while
 * they are fetched, which is how the tree behaves against the real API.
 */
export const LazyLoading: Story = {
  args: {
    items: lazyItems,
    lazy: true,
  },
}
