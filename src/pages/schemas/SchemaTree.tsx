import {Box, Button} from '@mui/material'
import {useMediaQuery, useTheme} from '@mui/system'
import {Resizable} from 're-resizable'
import {
  ComponentProps,
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

import {FileTreeIcon} from '../../components/misc/icons'
import {FilesTreeInner} from '../../components/page/FilesTree'
import TreeContext, {FileTreeItem} from '../../components/page/FilesTreeContext'
import PageDrawer from '../../components/page/PageDrawer'
import {SIDEBAR_WIDTH} from '../../components/page/constants'
import {drawerWidths} from '../../constants'
import {globalMetainfo} from '../../utils/metainfo'
import {
  buildRootTreeItems,
  buildTreeChildren,
  getExpandedIdsForPath,
  syncExpandedIdsForPath,
} from '../../utils/schemaBrowser'

type TreeContextValue = NonNullable<
  ComponentProps<typeof TreeContext.Provider>['value']
>

const MIN_TREE_WIDTH = 200
const MAX_TREE_WIDTH = 480

/**
 * Carry already loaded subtrees over to a rebuilt children list, which comes
 * from the cache without them.
 */
function mergeLoadedChildren(
  previous: FileTreeItem[] | undefined,
  next: FileTreeItem[],
): FileTreeItem[] {
  if (!previous?.length) return next
  const loaded = new Map<string, FileTreeItem[]>()
  for (const node of previous) {
    if (node.children) loaded.set(node.id, node.children)
  }
  if (loaded.size === 0) return next

  let changed = false
  const merged = next.map((node) => {
    const children = loaded.get(node.id)
    if (!children || node.children) return node
    changed = true
    return {
      ...node,
      children,
      isEmpty: children.length === 0,
    }
  })
  return changed ? merged : next
}

function withChildren(
  nodes: FileTreeItem[],
  targetId: string,
  children: FileTreeItem[],
): FileTreeItem[] {
  let changed = false
  const next = nodes.map((node) => {
    if (node.id === targetId) {
      const nextChildren = mergeLoadedChildren(node.children, children)
      const isEmpty = nextChildren.length === 0
      if (node.children === nextChildren && node.isEmpty === isEmpty) {
        return node
      }
      changed = true
      return {
        ...node,
        children: nextChildren,
        isEmpty,
      }
    }
    if (node.children) {
      const nextChildren = withChildren(node.children, targetId, children)
      if (nextChildren === node.children) {
        return node
      }
      changed = true
      return {
        ...node,
        children: nextChildren,
      }
    }
    return node
  })
  return changed ? next : nodes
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

  const theme = useTheme()
  const isMobileSmall = useMediaQuery(theme.breakpoints.down('sm'))
  const isMobileMedium = useMediaQuery(theme.breakpoints.between('sm', 'md'))
  const isDrawerMode = isMobileSmall || isMobileMedium
  const [isTreeOpen, setIsTreeOpen] = useState(false)

  // Close the drawer after navigating so the definition is visible.
  useEffect(() => {
    setIsTreeOpen(false)
  }, [path])

  // Keep expanded ancestors in sync with the URL selection.
  useEffect(() => {
    if (!path) return
    startTransition(() => {
      setExpandedItems((previous) => syncExpandedIdsForPath(previous, path))
    })
  }, [path])

  // Prefetch children along the selected path so the tree can expand.
  useEffect(() => {
    const ancestors = getExpandedIdsForPath(path)
    if (ancestors.length === 0) return

    startTransition(() => {
      setItems((previous) => {
        let next = previous
        for (const id of ancestors) {
          const children = buildTreeChildren(id, globalMetainfo, source)
          next = withChildren(next, id, children)
        }
        return next
      })
    })
  }, [path, source])

  const loadFolderChildren = useCallback(
    async (folderPath: string) => {
      const children = buildTreeChildren(folderPath, globalMetainfo, source)
      setItems((previous) => withChildren(previous, folderPath, children))
    },
    [source],
  )

  // Schema links already expose the active route through TanStack Router. Keep
  // the generic tree selection stable so changing definitions does not make
  // every rendered tree item subscribe to a new selection value.
  const selectedItem = ''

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
        isTreeOpen,
        setIsTreeOpen,
        isDrawerMode,
        isMobileSmall,
        isMobileMedium,
        mode: 'navigation',
        selectedFile: null,
        setSelectedFile: () => {},
        selectedFolder: null,
        setSelectedFolder: () => {},
        path: selectedItem,
        showIcons: false,
        loadChildrenOnNavigate: false,
      }) satisfies TreeContextValue,
    [
      items,
      expandedItems,
      loadFolderChildren,
      selectedItem,
      source,
      isTreeOpen,
      isDrawerMode,
      isMobileSmall,
      isMobileMedium,
    ],
  )

  if (isDrawerMode) {
    return (
      <TreeContext.Provider value={value}>
        <Box
          sx={{
            p: 1,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Button
            variant='outlined'
            startIcon={<FileTreeIcon />}
            onClick={() => setIsTreeOpen(true)}
          >
            Schemas
          </Button>
        </Box>
        <PageDrawer
          open={isTreeOpen}
          onClose={() => setIsTreeOpen(false)}
          anchor='left'
          title='Schemas'
          width={drawerWidths.standard}
          disableContentPadding
        >
          <FilesTreeInner
            hideHeader
            collapsible={false}
            width={isMobileSmall ? '90vw' : `${drawerWidths.standard}px`}
          />
        </PageDrawer>
      </TreeContext.Provider>
    )
  }

  return (
    <TreeContext.Provider value={value}>
      <Box
        sx={{
          display: 'flex',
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
