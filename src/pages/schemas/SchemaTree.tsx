import {Box} from '@mui/material'
import {Resizable} from 're-resizable'
import {
  ComponentProps,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

import TreeContext, {FileTreeItem} from '../../components/page/FilesTreeContext'
import {FilesTreeInner} from '../../components/page/FilesTree'
import {SIDEBAR_WIDTH} from '../../components/page/constants'
import {
  buildRootTreeItems,
  buildTreeChildren,
  getExpandedIdsForPath,
} from '../../utils/schemaBrowser'
import {globalMetainfo} from '../../utils/metainfo'

type TreeContextValue = NonNullable<
  ComponentProps<typeof TreeContext.Provider>['value']
>

const MIN_TREE_WIDTH = 200
const MAX_TREE_WIDTH = 480

function withChildren(
  nodes: FileTreeItem[],
  targetId: string,
  children: FileTreeItem[],
): FileTreeItem[] {
  return nodes.map((node) => {
    if (node.id === targetId) {
      return {
        ...node,
        children,
        isEmpty: children.length === 0,
      }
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

export type SchemaTreeProps = {
  /** Current schema path splat (may be undefined on /schemas). */
  path?: string
  source?: string
}

/**
 * FilesTree in the PlainNavigation configuration, backed by builtin metainfo,
 * with a Schemas header and a horizontally resizable sidebar.
 */
export function SchemaTree({path = '', source = 'all'}: SchemaTreeProps) {
  const [items, setItems] = useState<FileTreeItem[]>(() =>
    buildRootTreeItems(globalMetainfo, source),
  )
  const [expandedItems, setExpandedItems] = useState<string[]>(() =>
    getExpandedIdsForPath(path),
  )
  const [width, setWidth] = useState(SIDEBAR_WIDTH)

  // Rebuild roots when the source filter changes.
  useEffect(() => {
    setItems(buildRootTreeItems(globalMetainfo, source))
  }, [source])

  // Keep expanded ancestors in sync with the URL selection.
  useEffect(() => {
    const ancestors = getExpandedIdsForPath(path)
    if (ancestors.length === 0) return
    setExpandedItems((previous) => {
      const next = new Set(previous)
      ancestors.forEach((id) => next.add(id))
      return [...next]
    })
  }, [path])

  // Prefetch children along the selected path so the tree can expand.
  useEffect(() => {
    const ancestors = getExpandedIdsForPath(path)
    if (ancestors.length === 0) return

    setItems((previous) => {
      let next = previous
      for (const id of ancestors) {
        const children = buildTreeChildren(id, globalMetainfo, source)
        next = withChildren(next, id, children)
      }
      if (path) {
        const parentId = path.replace(/\/q\/[^/]+$/, '')
        const selectedChildren = buildTreeChildren(
          parentId,
          globalMetainfo,
          source,
        )
        if (selectedChildren.length > 0) {
          next = withChildren(next, parentId, selectedChildren)
        }
      }
      return next
    })
  }, [path, source])

  const loadFolderChildren = useCallback(
    async (folderPath: string) => {
      const children = buildTreeChildren(folderPath, globalMetainfo, source)
      setItems((previous) => withChildren(previous, folderPath, children))
    },
    [source],
  )

  const selectedItem = path || ''

  const value = useMemo(
    () =>
      ({
        items,
        expandedItems,
        setExpandedItems,
        loadFolderChildren,
        selectedItem,
        rootPagination: undefined,
        reloadFilesTree: async () => {
          setItems(buildRootTreeItems(globalMetainfo, source))
        },
        isTreeOpen: true,
        setIsTreeOpen: () => {},
        isDrawerMode: false,
        isMobileSmall: false,
        isMobileMedium: false,
        mode: 'navigation',
        selectedFile: null,
        setSelectedFile: () => {},
        selectedFolder: null,
        setSelectedFolder: () => {},
        path: selectedItem,
        showIcons: false,
      }) satisfies TreeContextValue,
    [items, expandedItems, loadFolderChildren, selectedItem, source],
  )

  return (
    <TreeContext.Provider value={value}>
      <Box
        sx={{
          display: {xs: 'none', md: 'flex'},
          flexShrink: 0,
          alignSelf: 'stretch',
          minHeight: 0,
          borderRight: 1,
          borderColor: 'divider',
        }}
      >
        <Resizable
          size={{width, height: '100%'}}
          minWidth={MIN_TREE_WIDTH}
          maxWidth={MAX_TREE_WIDTH}
          enable={{
            top: false,
            right: true,
            bottom: false,
            left: false,
            topRight: false,
            bottomRight: false,
            bottomLeft: false,
            topLeft: false,
          }}
          onResizeStop={(_event, _direction, _ref, d) => {
            setWidth((previous) => previous + d.width)
          }}
          handleStyles={{
            right: {
              width: 8,
              right: -4,
              cursor: 'col-resize',
            },
          }}
          style={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <FilesTreeInner title='Schemas' collapsible={false} width='100%' />
        </Resizable>
      </Box>
    </TreeContext.Provider>
  )
}
