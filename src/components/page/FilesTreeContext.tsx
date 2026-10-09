import {Dispatch, ReactNode, SetStateAction, createContext} from 'react'

import {
  DirectoryResponse,
  FileResponse,
  PaginationResponse,
} from '../../models/graphResponseModels'
import {PaginationType} from './CustomPagination'

type NodeType = FileResponse | DirectoryResponse
type FileTreeItem = {
  m_is: NodeType['m_is']
  href: string
  id: string
  label: string
  isEmpty?: boolean // Will be set to true when we try to fetch a folder content and it is empty
  /** Known to have no children: no expand toggle is shown. */
  isLeaf?: boolean
  pagination?: PaginationType
  children?: FileTreeItem[]
  /** Optional badge shown after the label (e.g. schema "repeats"). */
  chip?: string
  chipTooltip?: string
  /** Emphasize the label (e.g. package prefixes in the schema tree). */
  emphasized?: boolean
  /** True for schemas that can be used to create entries directly (inherit EntryData). */
  instantiable?: boolean
}
type FileTreeMode =
  | 'navigation'
  | 'single-file-select'
  | 'multi-file-select'
  | 'single-folder-select'
type FileTreeSelectedFile = string | null
type TreeContextType = {
  setExpandedItems: Dispatch<SetStateAction<string[]>>
  loadFolderChildren: (
    folderPath: string,
    page?: number,
    ignoreCache?: boolean,
  ) => Promise<void>
  items: FileTreeItem[]
  expandedItems: string[]
  /** Visibly selected tree item(s); an array in `multi-file-select` mode. */
  selectedItem: string | string[]
  rootPagination: PaginationResponse | undefined
  reloadFilesTree: () => Promise<void>
  isTreeOpen: boolean
  setIsTreeOpen: Dispatch<SetStateAction<boolean>>
  isDrawerMode: boolean
  isMobileSmall: boolean
  isMobileMedium: boolean
  mode: FileTreeMode
  /** Selected file paths. Holds at most one entry in `single-file-select` mode. */
  selectedFiles: string[]
  setSelectedFiles: Dispatch<SetStateAction<string[]>>
  selectedFolder: FileTreeSelectedFile
  setSelectedFolder: Dispatch<SetStateAction<FileTreeSelectedFile>>
  path: string
  /** Whether items show a file/folder icon before their label. Defaults to true. */
  showIcons?: boolean
  /** Whether navigation links should eagerly load directory children. */
  loadChildrenOnNavigate?: boolean
  /** Tooltip label for a childless directory's disabled toggle. Defaults to 'Empty folder'. */
  emptyItemLabel?: string
  /** Renders an optional adornment before an item's label. */
  itemAdornment?: (item: FileTreeItem) => ReactNode
  /** Renders optional actions after an item's label, shown while the item is
   * hovered or focused. */
  itemActions?: (item: FileTreeItem) => ReactNode
}
// Create a context with a default value
const TreeContext = createContext<TreeContextType | null>(null)
export default TreeContext
export type {FileTreeItem, FileTreeMode, FileTreeSelectedFile, NodeType}
