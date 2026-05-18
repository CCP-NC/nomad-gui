import {TreeViewBaseItem} from '@mui/x-tree-view'
import {Dispatch, SetStateAction, createContext} from 'react'

import {
  DirectoryResponse,
  FileResponse,
  PaginationResponse,
} from '../../models/graphResponseModels'

type NodeType = FileResponse | DirectoryResponse
type FilePagination = {
  page_size: number
  order: string
  page: number
  total: number
}
type FileTreeItem = TreeViewBaseItem<{
  m_is: NodeType['m_is']
  href: string
  id: string
  label: string
  isEmpty?: boolean // Will be set to true when we try to fetch a folder content and it is empty
  pagination?: FilePagination
}>
type FileTreeMode = 'navigation' | 'single-file-select'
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
  selectedItem: string
  rootPagination: PaginationResponse | undefined
  reloadFilesTree: () => Promise<void>
  isTreeOpen: boolean
  setIsTreeOpen: Dispatch<SetStateAction<boolean>>
  isDrawerMode: boolean
  isMobileSmall: boolean
  isMobileMedium: boolean
  mode: FileTreeMode
  selectedFile: FileTreeSelectedFile
  setSelectedFile: Dispatch<SetStateAction<FileTreeSelectedFile>>
}
// Create a context with a default value
const TreeContext = createContext<TreeContextType | null>(null)
export default TreeContext
export type {
  NodeType,
  FilePagination,
  FileTreeItem,
  FileTreeMode,
  FileTreeSelectedFile,
}
