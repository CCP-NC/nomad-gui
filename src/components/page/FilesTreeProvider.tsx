import {useMediaQuery, useTheme} from '@mui/system'
import {useQueryClient, useSuspenseQuery} from '@tanstack/react-query'
import {
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

import {getProjectFilesQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import {
  DirectoryResponse,
  FileResponse,
  GraphResponse,
  UploadResponse,
} from '../../models/graphResponseModels'
import {Route as projectFilesRoute} from '../../routes/projects/$projectId/files/$'
import TreeContext, {
  FilePagination,
  FileTreeItem,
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
  baseKey?: string,
): FileTreeItem[] {
  // Find the root node(s) — skip metadata keys like "m_is" and "m_response"
  const metaKeys = new Set(['m_is', 'm_response'])
  const rootEntries = Object.entries(response).filter(
    ([key]) => !metaKeys.has(key),
  )

  return rootEntries.flatMap(([key, value]) =>
    processNode(
      key,
      value as NodeType,
      baseKey ? `${baseKey}/${key}` : key,
      baseUrlsPath,
    ),
  )
}
function insertChildrenAtPath(
  nodes: FileTreeItem[],
  targetId: string,
  newChildren: FileTreeItem[],
  pagination?: FilePagination,
): FileTreeItem[] {
  if (targetId === '') {
    // This happens when the target path is the folders root
    return newChildren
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
    if (node.children && targetId.startsWith(node.id + '/')) {
      return {
        ...node,
        children: insertChildrenAtPath(
          node.children,
          targetId,
          newChildren,
          pagination,
        ),
      }
    }

    return node
  })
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
      ?.pagination as FilePagination,
  }

  if (children.length > 0) {
    item.children = children
  }

  return [item]
}
const FilesTreeProvider = ({children}: PropsWithChildren) => {
  'use no memo'

  const api = useApi()
  const DEFAULT_PAGE_SIZE = 20
  const {projectId, _splat} = projectFilesRoute.useParams()
  const theme = useTheme()
  const isMobileSmall = useMediaQuery(theme.breakpoints.down('sm'))
  const isMobileMedium = useMediaQuery(theme.breakpoints.between('sm', 'md'))
  const isMobile = isMobileSmall || isMobileMedium
  const [isTreeOpen, setIsTreeOpen] = useState(!isMobile)
  const queryClient = useQueryClient()
  const path = _splat || ''
  const search = projectFilesRoute.useSearch()
  const sections = path ? path.split('/').filter(Boolean) : []

  const defaultOpenItems = sections.map((_, index) =>
    sections.slice(0, index + 1).join('/'),
  )
  const [expandedItems, setExpandedItems] = useState<string[]>(defaultOpenItems)
  const baseQuery = useMemo(
    () => ({
      ...getProjectFilesQuery(api!, projectId, path, search, 'full-tree'),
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
    ),
  )
  const reloadFilesTree = useCallback(async () => {
    const response = await queryClient.fetchQuery(baseQuery)
    const newFiles = baseQuery.select(response)
    setItems(
      convertDirectoryToTreeView(
        newFiles as DirectoryResponse,
        `/projects/${projectId}/files`,
      ),
    )
    setExpandedItems(defaultOpenItems)
    setRootPagination((newFiles as DirectoryResponse).m_response?.pagination)
  }, [projectId, defaultOpenItems, baseQuery, queryClient])
  const insertChildren = useCallback(
    (
      targetPath: string,
      newChildren: FileTreeItem[],
      pagination?: FilePagination,
    ) => {
      setItems((prevTree) =>
        insertChildrenAtPath(prevTree, targetPath, newChildren, pagination),
      )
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
      const query = getProjectFilesQuery(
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
      const files = query.select(data) as DirectoryResponse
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
  return (
    <TreeContext.Provider
      value={{
        setExpandedItems,
        loadFolderChildren,
        expandedItems,
        items,
        selectedItem: path,
        rootPagination,
        reloadFilesTree,
        isTreeOpen,
        setIsTreeOpen,
        isDrawerMode: isMobile,
        isMobileMedium,
        isMobileSmall,
      }}
    >
      {children}
    </TreeContext.Provider>
  )
}

export default FilesTreeProvider
