import {useQuery, useQueryClient} from '@tanstack/react-query'
import {
  ComponentProps,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {getArchiveOptions, getArchiveStructureOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {
  ArchiveTreeItem,
  archiveTreeFromStore,
  findItem,
  getPathIds,
  isStructureLoaded,
  normalizeOutlinePath,
} from '../../components/archive/archiveOutline'
import {Archive, getArchive} from '../../components/archive/useArchive'
import {FilesTreeInner} from '../../components/page/FilesTree'
import TreeContext from '../../components/page/FilesTreeContext'
import PageDrawer from '../../components/page/PageDrawer'
import {SIDEBAR_WIDTH} from '../../components/page/constants'
import {drawerWidths} from '../../constants'
import {
  ARCHIVE_TREE_TITLE,
  ArchiveTreeCollapseButton,
  ArchiveTreeFrame,
  ArchiveTreeLoadingContent,
  useArchiveTreeDrawerMode,
  useArchiveTreeToggle,
} from './ArchiveTreeFrame'
import ArchiveTreeItemActions from './ArchiveTreeItemActions'
import useArchiveEditable from './useArchiveEditable'
import useTechnicalViewToggle from './useTechnicalViewToggle'

type TreeContextValue = NonNullable<
  ComponentProps<typeof TreeContext.Provider>['value']
>

/** Re-renders on every change of the archive store: data merged from the
 * server and unsaved changes. */
function useArchiveVersion(archive: Archive) {
  const [version, setVersion] = useState(0)
  useEffect(() => {
    const bump = () => setVersion((previous) => previous + 1)
    const unregisterChange = archive.registerChangeListener(bump)
    const unregisterUpdate = archive.registerUpdateListener(bump)
    return () => {
      unregisterChange()
      unregisterUpdate()
    }
  }, [archive])
  return version
}

export type ArchiveTreeProps = {
  entryId: string
  /** The archive path of the displayed section. */
  path: string
  /** The route of the archive root, used to build the links of tree items. */
  basePath: string
}

/**
 * A tree of the subsections of an archive. The tree is a view of the archive
 * store: the structure of the sections on the displayed path is loaded with
 * the displayed section, the structure of other nodes when they are expanded.
 * Unsaved local changes are shown as well.
 */
export default function ArchiveTree({
  entryId,
  path,
  basePath,
}: ArchiveTreeProps) {
  const api = useApi()
  const queryClient = useQueryClient()
  const outlinePath = normalizeOutlinePath(path)
  // the query of the displayed section, which also loads the structure of
  // the path for the tree; the section itself reads the store
  const {isPending, isError} = useQuery({
    ...getArchiveOptions(api, entryId, path),
    refetchOnWindowFocus: false,
  })

  const archive = getArchive(entryId, {entry_id: entryId})
  const version = useArchiveVersion(archive)
  const [expandedItems, setExpandedItems] = useState<string[]>(() =>
    getPathIds(outlinePath),
  )
  // The pages chosen by the user, by node id. Nodes on the displayed path show
  // the page that contains the path instead.
  const [pages, setPages] = useState<Map<string, number>>(() => new Map())
  const [width, setWidth] = useState(SIDEBAR_WIDTH)
  const {isDrawerOpen: isTreeOpen, setIsDrawerOpen: setIsTreeOpen} =
    useArchiveTreeToggle()

  const {isDrawerMode, isMobileSmall, isMobileMedium} =
    useArchiveTreeDrawerMode()
  const {technicalView} = useTechnicalViewToggle()

  // The tree and the path of the previous render, read when the path changes.
  const shownItems = useRef<ArchiveTreeItem[]>([])
  const shownPath = useRef(outlinePath)

  // Expand every node on the current path and show the page of each node
  // that contains it. Nodes that leave the path keep the page they showed.
  useEffect(() => {
    const pathIds = getPathIds(outlinePath)
    // read now: the state updater below runs after `shownItems` was updated
    const leftPages = getPathIds(shownPath.current)
      .filter((id) => !pathIds.includes(id))
      .map((id) => [id, findItem(shownItems.current, id)?.pagination?.page])
      .filter((entry): entry is [string, number] => Boolean(entry[1]))
    shownPath.current = outlinePath
    setExpandedItems((previous) => [
      ...previous,
      ...pathIds.filter((id) => !previous.includes(id)),
    ])
    setPages((previous) => {
      const next = new Map(previous)
      leftPages.forEach(([id, page]) => next.set(id, page))
      pathIds.forEach((id) => next.delete(id))
      next.delete('')
      return next
    })
    setIsTreeOpen(false)
  }, [outlinePath, setIsTreeOpen])

  const tree = useMemo(
    () =>
      archiveTreeFromStore(archive, {
        path: outlinePath,
        pages,
        hrefBase: basePath,
        technicalView,
      }),
    // the store is mutable, `version` tracks its changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [archive, version, outlinePath, pages, basePath, technicalView],
  )
  const items = useMemo(() => tree?.items ?? [], [tree])
  const rootPagination = tree?.pagination
  // after the effect above, which reads the tree of the previous path
  useEffect(() => {
    shownItems.current = items
  }, [items])

  // Expanded nodes whose structure is not in the store are loaded. A save may
  // change any section on the server, so the store drops everything it loaded
  // before. The root and the displayed path come back with the section, which
  // also tells which of their subsections still have subsections; the rest of
  // the expanded tree is loaded here.
  const loadingStructure = useRef(new Set<string>())
  useEffect(() => {
    const visit = (nodes: ArchiveTreeItem[]) => {
      for (const node of nodes) {
        if (!expandedItems.includes(node.id) || node.isEmpty) continue
        const page = node.pagination?.page ?? 1
        // a node with local changes is listed from its local value
        if (
          node.local ||
          isStructureLoaded(archive, node.id, node.kind, page)
        ) {
          visit(node.children || [])
          continue
        }
        const key = `${node.id}:${page}`
        if (loadingStructure.current.has(key)) continue
        loadingStructure.current.add(key)
        // the store tells what is loaded, not the age of an earlier response
        queryClient
          .fetchQuery({
            ...getArchiveStructureOptions(
              api,
              entryId,
              node.id,
              node.kind,
              page,
            ),
            staleTime: 0,
          })
          .catch(() => undefined)
          .finally(() => loadingStructure.current.delete(key))
      }
    }
    visit(items)
  }, [items, expandedItems, archive, queryClient, api, entryId])

  const loadFolderChildren = useCallback(
    async (id: string, page: number = 1) => {
      const kind = id === '' ? 'section' : findItem(items, id)?.kind
      if (!kind) return
      setPages((previous) => new Map(previous).set(id, page))
      if (isStructureLoaded(archive, id, kind, page)) return
      await queryClient.fetchQuery({
        ...getArchiveStructureOptions(api, entryId, id, kind, page),
        staleTime: 0,
      })
    },
    [items, archive, queryClient, api, entryId],
  )

  // Sections can be added and removed in the tree where the archive page
  // offers it: same permissions, same rules, same changes.
  const {writable, preview, isEditable} = useArchiveEditable()
  const sectionsWritable = writable && !preview
  const itemActions = useCallback(
    (item: TreeContextValue['items'][number]) => (
      <ArchiveTreeItemActions
        item={item as ArchiveTreeItem}
        entryId={entryId}
        path={path}
        basePath={basePath}
        writable={sectionsWritable}
        isEditable={isEditable}
      />
    ),
    [entryId, path, basePath, sectionsWritable, isEditable],
  )

  const value = useMemo(
    () =>
      ({
        items,
        expandedItems,
        setExpandedItems,
        loadFolderChildren,
        selectedItem: outlinePath,
        rootPagination: rootPagination as TreeContextValue['rootPagination'],
        reloadFilesTree: async () => {
          await queryClient.invalidateQueries({
            queryKey: getArchiveOptions(api, entryId, path).queryKey,
          })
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
        path: outlinePath,
        showIcons: false,
        loadChildrenOnNavigate: false,
        emptyItemLabel: 'No subsections',
        // only editable entries get the actions
        itemActions: sectionsWritable ? itemActions : undefined,
      }) satisfies TreeContextValue,
    [
      items,
      expandedItems,
      loadFolderChildren,
      outlinePath,
      rootPagination,
      queryClient,
      api,
      entryId,
      path,
      isTreeOpen,
      isDrawerMode,
      isMobileSmall,
      isMobileMedium,
      sectionsWritable,
      itemActions,
    ],
  )

  const renderLoadingTree = (headerAction?: ReactNode) =>
    isPending && items.length === 0 ? (
      <ArchiveTreeLoadingContent headerAction={headerAction} />
    ) : isError && items.length === 0 ? (
      <ArchiveTreeLoadingContent
        message='Unable to load the archive tree.'
        headerAction={headerAction}
      />
    ) : null

  if (isDrawerMode) {
    return (
      <TreeContext.Provider value={value}>
        <PageDrawer
          open={isTreeOpen}
          onClose={() => setIsTreeOpen(false)}
          anchor='left'
          title={ARCHIVE_TREE_TITLE}
          width={drawerWidths.standard}
          disableContentPadding
        >
          {renderLoadingTree() ?? (
            <FilesTreeInner
              hideHeader
              collapsible={false}
              width={isMobileSmall ? '90vw' : `${drawerWidths.standard}px`}
            />
          )}
        </PageDrawer>
      </TreeContext.Provider>
    )
  }

  const collapseButton = <ArchiveTreeCollapseButton />
  return (
    <TreeContext.Provider value={value}>
      <ArchiveTreeFrame
        width={width}
        onResize={(delta) => setWidth((previous) => previous + delta)}
      >
        {renderLoadingTree(collapseButton) ?? (
          <FilesTreeInner
            title={ARCHIVE_TREE_TITLE}
            collapsible={false}
            width='100%'
            headerAction={collapseButton}
          />
        )}
      </ArchiveTreeFrame>
    </TreeContext.Provider>
  )
}
