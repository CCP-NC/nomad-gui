import {Box, Button, Tooltip} from '@mui/material'
import {useMediaQuery, useTheme} from '@mui/system'
import {Resizable} from 're-resizable'
import {
  ComponentProps,
  ReactNode,
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

import {EntryIcon, FileTreeIcon} from '../../components/misc/icons'
import {FilesTreeInner} from '../../components/page/FilesTree'
import TreeContext, {FileTreeItem} from '../../components/page/FilesTreeContext'
import PageDrawer from '../../components/page/PageDrawer'
import {SIDEBAR_WIDTH} from '../../components/page/constants'
import {drawerWidths} from '../../constants'
import {globalMetainfo} from '../../utils/metainfo'
import {
  buildRootTreeItems,
  buildTreeChildren,
  computeSchemaTreeNavigation,
  mergeExpandedIds,
  paginateTreeItems,
} from '../../utils/schemaBrowser'

type TreeContextValue = NonNullable<
  ComponentProps<typeof TreeContext.Provider>['value']
>

const MIN_TREE_WIDTH = 200
const MAX_TREE_WIDTH = 480

const DEFAULT_PAGE_SIZE = 20

/** Merge folder-page targets into `previous`, or return it unchanged. */
function mergeFolderPages(
  previous: Map<string, number>,
  targets: Map<string, number>,
): Map<string, number> {
  let changed = false
  const next = new Map(previous)
  targets.forEach((page, id) => {
    if (next.get(id) !== page) {
      next.set(id, page)
      changed = true
    }
  })
  return changed ? next : previous
}

// Rebuilds from folderPages each call rather than patching a stored tree.
function attachLoadedChildren(
  nodes: FileTreeItem[],
  folderPages: Map<string, number>,
  source: string | undefined,
): FileTreeItem[] {
  return nodes.map((node) => {
    const page = folderPages.get(node.id)
    if (page === undefined) return node
    const fullChildren = buildTreeChildren(node.id, globalMetainfo, source)
    const {pageItems, pagination} = paginateTreeItems(
      fullChildren,
      page,
      DEFAULT_PAGE_SIZE,
    )
    return {
      ...node,
      children: attachLoadedChildren(pageItems, folderPages, source),
      isEmpty: pageItems.length === 0,
      pagination,
    }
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
  // Pagination is client-side windowing, since all metainfo is already local.
  const allRootItems = useMemo(
    () => buildRootTreeItems(globalMetainfo, source),
    [source],
  )
  const navigation = useMemo(
    () =>
      computeSchemaTreeNavigation(
        path,
        source,
        allRootItems,
        DEFAULT_PAGE_SIZE,
      ),
    [path, source, allRootItems],
  )
  const [rootPage, setRootPage] = useState(() => navigation.targetRootPage ?? 1)
  const rootWindow = useMemo(
    () => paginateTreeItems(allRootItems, rootPage, DEFAULT_PAGE_SIZE),
    [allRootItems, rootPage],
  )
  const [folderPages, setFolderPages] = useState<Map<string, number>>(
    () => new Map(navigation.folderPageTargets),
  )
  const items = useMemo(
    () => attachLoadedChildren(rootWindow.pageItems, folderPages, source),
    [rootWindow, folderPages, source],
  )
  const [expandedItems, setExpandedItems] = useState<string[]>(
    () => navigation.idsToExpand,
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

  // Keep expanded ids in sync with the URL selection: every ancestor, plus
  // the selected node itself when it has its own children to show.
  useEffect(() => {
    const {idsToExpand} = navigation
    if (idsToExpand.length === 0) return
    startTransition(() => {
      setExpandedItems((previous) => mergeExpandedIds(previous, idsToExpand))
    })
  }, [navigation])

  // Point rootPage and each expanded id's folderPages entry at the selected path.
  useEffect(() => {
    const {targetRootPage, folderPageTargets} = navigation
    startTransition(() => {
      if (targetRootPage !== undefined) {
        setRootPage((previous) =>
          previous === targetRootPage ? previous : targetRootPage,
        )
      }
      if (folderPageTargets.size > 0) {
        setFolderPages((previous) =>
          mergeFolderPages(previous, folderPageTargets),
        )
      }
    })
  }, [navigation])

  const renderInstantiableAdornment = useCallback(
    (item: FileTreeItem): ReactNode =>
      item.instantiable ? (
        <Tooltip title='This schema can be used to create an entry'>
          <Box
            component='span'
            sx={{
              display: 'flex',
              alignItems: 'center',
              color: 'primary.main',
              '& svg': {fontSize: '1.1rem'},
            }}
          >
            <EntryIcon fontSize='inherit' />
          </Box>
        </Tooltip>
      ) : null,
    [],
  )

  const loadFolderChildren = useCallback(
    async (folderPath: string, page: number = 1) => {
      if (folderPath === '') {
        setRootPage(Math.max(page, 1))
        return
      }
      setFolderPages((previous) => {
        const next = new Map(previous)
        next.set(folderPath, Math.max(page, 1))
        return next
      })
    },
    [],
  )

  const selectedItem = navigation.selectedNode

  const value = useMemo(
    () =>
      ({
        items,
        expandedItems,
        setExpandedItems,
        loadFolderChildren,
        selectedItem,
        rootPagination: {
          page: rootWindow.pagination.page,
          page_size: rootWindow.pagination.page_size,
          total: rootWindow.pagination.total,
        },
        reloadFilesTree: async () => {
          setRootPage(1)
          setFolderPages(new Map())
        },
        isTreeOpen,
        setIsTreeOpen,
        isDrawerMode,
        isMobileSmall,
        isMobileMedium,
        mode: 'navigation',
        selectedFiles: [],
        setSelectedFiles: () => {},
        selectedFolder: null,
        setSelectedFolder: () => {},
        path: selectedItem,
        showIcons: false,
        loadChildrenOnNavigate: false,
        emptyItemLabel: 'No subsections',
        itemAdornment: renderInstantiableAdornment,
      }) satisfies TreeContextValue,
    [
      items,
      expandedItems,
      loadFolderChildren,
      selectedItem,
      source,
      rootWindow,
      allRootItems,
      isTreeOpen,
      isDrawerMode,
      isMobileSmall,
      isMobileMedium,
      renderInstantiableAdornment,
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
