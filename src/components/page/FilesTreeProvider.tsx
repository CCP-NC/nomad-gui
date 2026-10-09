import {useMediaQuery, useTheme} from '@mui/system'
import {useQueryClient, useSuspenseQuery} from '@tanstack/react-query'
import {
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

import {getProjectFilesOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {
  DirectoryResponse,
  FileResponse,
  GraphResponse,
  UploadResponse,
} from '../../models/graphResponseModels'
import {ProjectFilesSearch} from '../../routes/projects/$projectId/files/$'
import {PaginationType} from './CustomPagination'
import TreeContext, {
  FileTreeItem,
  FileTreeMode,
  FileTreeSelectedFile,
  NodeType,
} from './FilesTreeContext'

function isEntry(value: NodeType) {
  return (
    typeof value === 'object' &&
    value !== null &&
    'm_is' in value &&
    (value.m_is === 'File' || value.m_is === 'Directory')
  )
}
function convertDirectoryToTreeView(
  response: DirectoryResponse,
  baseUrlsPath: string,
  baseKey: string,
): FileTreeItem[] {
  // Find the root node(s) — skip metadata keys like "m_is" and "m_response"
  const metaKeys = new Set(['m_is', 'm_response'])
  const rootEntries = Object.entries(response).filter(
    ([key]) => !metaKeys.has(key),
  )

  if (baseKey === '/') {
    const processedNodes = rootEntries.flatMap(([key, value]) =>
      processNode(key, value as NodeType, key, baseUrlsPath),
    )
    const treeWithRoot: FileTreeItem[] = [
      {
        id: '/',
        label: '/',
        m_is: 'Directory',
        href: `${baseUrlsPath}`,
        children: processedNodes,
        isEmpty: Boolean(
          (response as DirectoryResponse).m_response &&
          processedNodes.length === 0,
        ),
      },
    ]
    return treeWithRoot
  }
  return rootEntries.flatMap(([key, value]) =>
    processNode(key, value as NodeType, `${baseKey}/${key}`, baseUrlsPath),
  )
}
function insertChildrenAtPath(
  nodes: FileTreeItem[],
  targetId: string,
  newChildren: FileTreeItem[],
  pagination?: PaginationType,
): FileTreeItem[] {
  if (targetId === '/') {
    // This happens when the target path is the folders root
    return [
      {
        ...nodes[0],
        children: newChildren,
        pagination: pagination,
        isEmpty: newChildren.length == 0,
      },
    ]
  }
  return nodes.map((node) => {
    if (node.id === targetId) {
      return {
        ...node,
        children: newChildren,
        pagination: pagination,
        isEmpty: newChildren.length == 0,
      }
    }

    // If the target path starts with this node's id, recurse deeper
    if (
      (node.children && targetId.startsWith(node.id + '/')) ||
      node.id === '/'
    ) {
      return {
        ...node,
        children: insertChildrenAtPath(
          node.children || [],
          targetId,
          newChildren,
          pagination,
        ),
      }
    }

    return node
  })
}
function mergeResolvedDirectory(
  prevItem: FileTreeItem,
  nextItem: FileTreeItem,
): FileTreeItem {
  const pageChanged =
    prevItem.pagination &&
    prevItem.pagination.page !== nextItem.pagination?.page
  if (pageChanged) {
    // The full-tree fetch always returns a folder's first page. If it was
    // paginated locally to a different page, keep what's already loaded
    // instead of silently swapping the listing back to page 1.
    return {
      ...nextItem,
      children: prevItem.children ?? nextItem.children,
      pagination: prevItem.pagination,
      isEmpty: prevItem.isEmpty,
    }
  }
  // Resolved by the fetch - keep merging deeper.
  return {
    ...nextItem,
    children: mergeTreeItems(prevItem.children || [], nextItem.children!),
    pagination: prevItem.pagination ?? nextItem.pagination,
  }
}
function mergeTreeItem(
  prevItem: FileTreeItem | undefined,
  nextItem: FileTreeItem,
): FileTreeItem {
  if (!prevItem) {
    return nextItem
  }
  if (nextItem.children && nextItem.children.length > 0) {
    return mergeResolvedDirectory(prevItem, nextItem)
  }
  const nextIsUnresolvedStub = !nextItem.children && !nextItem.isEmpty
  const prevHasKnownContents = prevItem.children || prevItem.isEmpty
  if (nextIsUnresolvedStub && prevHasKnownContents) {
    // Not resolved by this fetch (a sibling stub) - keep what was already
    // known, including a previously-empty folder.
    return {
      ...nextItem,
      children: prevItem.children,
      pagination: prevItem.pagination ?? nextItem.pagination,
      isEmpty: prevItem.isEmpty,
    }
  }
  return nextItem
}
function mergeTreeItems(
  prevItems: FileTreeItem[],
  nextItems: FileTreeItem[],
): FileTreeItem[] {
  const prevById = new Map(prevItems.map((item) => [item.id, item]))
  return nextItems.map((nextItem) =>
    mergeTreeItem(prevById.get(nextItem.id), nextItem),
  )
}
function processNode(
  name: string,
  node: NodeType,
  parentPath: string,
  baseUrlsPath: string,
): FileTreeItem[] {
  if (!isEntry(node)) {
    return []
  }

  if (node.m_is === 'File') {
    return [
      {
        id: node.path as string,
        label: name,
        m_is: node.m_is,
        href: `${baseUrlsPath}/${node.path}`,
      },
    ]
  }

  // It's a Directory — recurse into its children
  const children: FileTreeItem[] = []

  for (const [childKey, childValue] of Object.entries(node)) {
    if (childKey === 'm_is') continue
    children.push(
      ...processNode(
        childKey,
        childValue,
        `${parentPath}/${childKey}`,
        baseUrlsPath,
      ),
    )
  }

  const item: FileTreeItem = {
    id: parentPath,
    label: name,
    m_is: node.m_is,
    href: `${baseUrlsPath}/${parentPath}`,
    pagination: (node as DirectoryResponse).m_response
      ?.pagination as PaginationType,
  }

  if (children.length > 0) {
    item.children = children
  } else if ((node as DirectoryResponse).m_response) {
    // This directory was actually resolved (listed) by the fetch, as
    // opposed to being a sibling stub whose contents are simply unknown yet.
    item.isEmpty = true
  }

  return [item]
}
type FilesTreeProviderProps = PropsWithChildren<{
  projectId: string
  // Current path to be able to auto expand the tree on navigation. It is expected to be in the format of "folder1/folder2"
  path?: string
  search?: ProjectFilesSearch
  mode?: FileTreeMode
  // Initial selected file path
  initialFilePath?: string
  // Initial selected folder path, used to pre-select a destination folder
  initialSelectedFolder?: string
  // Whether items show a file/folder icon before their label
  showIcons?: boolean
}>
const FilesTreeProvider = ({
  children,
  projectId,
  path = '',
  search = {},
  mode = 'navigation',
  initialFilePath,
  initialSelectedFolder,
  showIcons = true,
}: FilesTreeProviderProps) => {
  'use no memo'

  const api = useApi()
  const DEFAULT_PAGE_SIZE = 20
  const theme = useTheme()
  const isMobileSmall = useMediaQuery(theme.breakpoints.down('sm'))
  const isMobileMedium = useMediaQuery(theme.breakpoints.between('sm', 'md'))
  const [selectedFiles, setSelectedFiles] = useState<string[]>(
    initialFilePath ? [initialFilePath] : [],
  )
  const [selectedFolder, setSelectedFolder] = useState<FileTreeSelectedFile>(
    initialSelectedFolder || null,
  )
  const isMobile = isMobileSmall || isMobileMedium
  const [isTreeOpen, setIsTreeOpen] = useState(
    !isMobile || mode !== 'navigation',
  )
  const queryClient = useQueryClient()
  const sections = path ? path.split('/').filter(Boolean) : []

  const defaultOpenItems = [
    '/',
    ...sections.map((_, index) => sections.slice(0, index + 1).join('/')),
  ]
  const [expandedItems, setExpandedItems] = useState<string[]>(defaultOpenItems)
  const baseQuery = useMemo(
    () => ({
      ...getProjectFilesOptions(
        api!,
        projectId,
        path,
        search,
        'full-tree',
        true,
      ),
      // Overwrite the select function to get the full tree instead of the just the currrent item
      select: (data: GraphResponse) => {
        const files = (data?.uploads?.[projectId] as UploadResponse).files!
        return files as DirectoryResponse | FileResponse
      },
    }),
    [api, path, projectId, search],
  )
  const {data} = useSuspenseQuery(baseQuery)
  const [rootPagination, setRootPagination] = useState(
    (data as DirectoryResponse)?.m_response?.pagination,
  )

  const [items, setItems] = useState<FileTreeItem[]>(
    convertDirectoryToTreeView(
      data as DirectoryResponse,
      `/projects/${projectId}/files`,
      '/',
    ),
  )
  const setInternalStateFromResponse = useCallback(
    (queryResponse: DirectoryResponse | FileResponse) => {
      setItems(
        convertDirectoryToTreeView(
          queryResponse as DirectoryResponse,
          `/projects/${projectId}/files`,
          '/',
        ),
      )
      setRootPagination(
        (queryResponse as DirectoryResponse)?.m_response?.pagination,
      )
    },
    [setRootPagination, setItems, projectId],
  )
  const reloadFilesTree = useCallback(async () => {
    const response = await queryClient.fetchQuery(baseQuery)
    const newFiles = baseQuery.select(response)
    setInternalStateFromResponse(newFiles)
    setExpandedItems(defaultOpenItems)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseQuery, queryClient, setInternalStateFromResponse])

  const insertChildren = useCallback(
    (
      targetPath: string,
      newChildren: FileTreeItem[],
      pagination?: PaginationType,
    ) => {
      setItems((prevTree) => {
        const newItems = insertChildrenAtPath(
          prevTree,
          targetPath,
          newChildren,
          pagination,
        )
        return newItems
      })
      if (targetPath === '' && pagination) {
        setRootPagination({
          total: pagination?.total as number,
          page_size: pagination?.page_size,
          page: pagination?.page,
        })
      }
    },
    [],
  )
  const loadFolderChildren = useCallback(
    async (
      folderPath: string,
      page: number = 1,
      ignoreCache: boolean = false,
    ) => {
      const query = getProjectFilesOptions(
        api,
        projectId,
        folderPath,
        {page_size: DEFAULT_PAGE_SIZE, page},
        'only-current-path',
      )
      if (ignoreCache) {
        query.staleTime = 0
      }
      const data = await queryClient.fetchQuery(query)
      const files = query.select!(data) as DirectoryResponse
      const pag = files?.m_response?.pagination
      insertChildren(
        folderPath,
        convertDirectoryToTreeView(
          files,
          `/projects/${projectId}/files`,
          folderPath,
        ),
        pag
          ? {
              total: pag.total as number,
              order: pag.order as string,
              page: pag.page as number,
              page_size: pag.page_size as number,
            }
          : undefined,
      )
    },
    [api, insertChildren, projectId, queryClient],
  )
  useEffect(() => {
    // This allow us to auto open the folder when user navigates
    if (!expandedItems.includes(path)) {
      setExpandedItems((prev) => [...prev, path])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path])
  useEffect(() => {
    // Merge (not replace): the full-tree fetch only resolves directories on
    // the current path, so a plain replace would wipe out folders expanded
    // elsewhere in the tree.
    setItems((prevItems) =>
      mergeTreeItems(
        prevItems,
        convertDirectoryToTreeView(
          data as DirectoryResponse,
          `/projects/${projectId}/files`,
          '/',
        ),
      ),
    )
    setRootPagination((data as DirectoryResponse)?.m_response?.pagination)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])
  return (
    <TreeContext.Provider
      value={{
        setExpandedItems,
        loadFolderChildren,
        expandedItems,
        items,
        // This item will mark which file tree item is visibly selected
        selectedItem:
          mode === 'navigation'
            ? path || '/'
            : mode == 'single-folder-select'
              ? selectedFolder || ''
              : mode === 'multi-file-select'
                ? selectedFiles
                : selectedFiles[0] || '',
        rootPagination,
        reloadFilesTree,
        isTreeOpen,
        setIsTreeOpen,
        isDrawerMode: isMobile,
        isMobileMedium,
        isMobileSmall,
        mode,
        selectedFiles,
        setSelectedFiles,
        selectedFolder,
        setSelectedFolder,
        path,
        showIcons,
      }}
    >
      {children}
    </TreeContext.Provider>
  )
}

export default FilesTreeProvider
