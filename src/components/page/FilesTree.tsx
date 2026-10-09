import {
  Checkbox,
  Chip,
  CircularProgress,
  Collapse,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material'
import {Box, useTheme} from '@mui/system'
import {
  RichTreeView,
  TreeViewCollapseIcon,
  TreeViewExpandIcon,
} from '@mui/x-tree-view'
import {
  TreeItemContent,
  TreeItemGroupTransition,
  TreeItemProps,
  TreeItemRoot,
} from '@mui/x-tree-view/TreeItem'
import {TreeItemDragAndDropOverlay} from '@mui/x-tree-view/TreeItemDragAndDropOverlay'
import {TreeItemProvider} from '@mui/x-tree-view/TreeItemProvider'
import {useTreeItem} from '@mui/x-tree-view/useTreeItem'
import {Link} from '@tanstack/react-router'
import {Resizable} from 're-resizable'
import React, {
  ReactNode,
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import {drawerWidths} from '../../constants'
import {getParentFolderPath} from '../../utils/filePaths'
import {DirectoryIconOutlined, FileIcon, FileTreeIcon} from '../misc/icons'
import Pagination, {PaginationType} from './CustomPagination'
import {FileTreeItem} from './FilesTreeContext'
import PageDrawer from './PageDrawer'
import {SIDEBAR_WIDTH} from './constants'
import useFilesTree from './useFilesTree'
import useFillScrollport from './useFillScrollport'

const TreeItemLabel = forwardRef<
  HTMLAnchorElement,
  {
    item: FileTreeItem
    onNavigateCallback?: () => Promise<void>
    handleExpandleToogle?: () => Promise<void>
  }
>(function TreeItemLabel(
  {onNavigateCallback, item, handleExpandleToogle},
  ref,
) {
  'use no memo'

  const {href, m_is, label, id, chip, chipTooltip, emphasized} = item
  const {
    mode,
    selectedFiles,
    setSelectedFiles,
    selectedFolder,
    setSelectedFolder,
    path,
    showIcons,
    itemAdornment,
    itemActions,
  } = useFilesTree()
  const theme = useTheme()
  const icon = !(showIcons ?? true) ? null : m_is == 'File' ? (
    <FileIcon sx={{fontSize: 16}} />
  ) : (
    <DirectoryIconOutlined sx={{fontSize: 16}} />
  )

  const isFileSelectMode =
    mode === 'single-file-select' || mode === 'multi-file-select'
  const isFileSelected = selectedFiles.includes(id)
  const toggleSelectedFile = () => {
    if (mode === 'multi-file-select') {
      setSelectedFiles((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
      )
    } else {
      setSelectedFiles(isFileSelected ? [] : [id])
    }
  }
  const toggleSelectedFolder = () =>
    setSelectedFolder(selectedFolder === id ? null : id)

  const handleContentClick = async () => {
    if (isFileSelectMode) {
      if (m_is === 'File') {
        toggleSelectedFile()
      } else {
        await handleExpandleToogle?.()
      }
    } else if (mode === 'single-folder-select' && m_is === 'Directory') {
      await handleExpandleToogle?.()
    } else if (mode === 'navigation' && !href && m_is === 'Directory') {
      // Directories without a page of their own only expand and collapse.
      await handleExpandleToogle?.()
    }
  }

  const content = (
    <Box
      className='FilesTree-itemLabel'
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        py: 0.25,
        width: '100%',
      }}
      onClick={handleContentClick}
    >
      {isFileSelectMode && m_is === 'File' && (
        <Checkbox
          size='small'
          checked={isFileSelected}
          onClick={(e) => e.stopPropagation()}
          onChange={toggleSelectedFile}
          sx={{p: 0.5}}
        />
      )}
      {mode === 'single-folder-select' && m_is === 'Directory' && (
        <Checkbox
          size='small'
          checked={selectedFolder === id}
          onClick={(e) => e.stopPropagation()}
          onChange={toggleSelectedFolder}
          sx={{p: 0.5}}
        />
      )}
      {icon && (
        <Box
          component='span'
          sx={{
            display: 'flex',
            alignItems: 'center',
            color: 'action.active',
            '& svg': {fontSize: '1.25rem'},
          }}
        >
          {icon}
        </Box>
      )}
      {itemAdornment?.(item)}
      <Box
        component='span'
        sx={{
          flexGrow: 1,
          fontSize: 14,
          fontWeight: emphasized ? 700 : undefined,
        }}
      >
        {label === '/' ? '/ (root)' : label}
      </Box>
      {chip && (
        <Tooltip title={chipTooltip}>
          <Chip
            label={chip}
            size='small'
            sx={{borderRadius: 1, color: 'text.secondary'}}
          />
        </Tooltip>
      )}
      {mode === 'single-folder-select' &&
        (getParentFolderPath(path) === id ||
          // items that exist in folder does not include a "/" in the path
          (!path.includes('/') && id === '/')) && (
          <Chip
            label={'current location'}
            size='small'
            sx={{borderRadius: 1, color: 'text.secondary'}}
          />
        )}
    </Box>
  )

  // The actions are placed next to the label, not inside the link: buttons
  // must not be part of a link and its accessible name.
  const actions = itemActions && (
    <Box
      component='span'
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexShrink: 0,
        opacity: 0,
        '.FilesTree-itemRow:hover &, .FilesTree-itemRow:focus-within &': {
          opacity: 1,
        },
      }}
    >
      {itemActions(item)}
    </Box>
  )

  const labelLink =
    href && mode === 'navigation' ? (
      <Box
        component={Link}
        to={href}
        ref={ref}
        sx={{
          textDecoration: 'none',
          color: 'inherit',
          display: 'block',
          boxSizing: 'border-box',
          flexGrow: 1,
          minWidth: 0,
          // Extend into TreeItemContent's own padding so clicks there still
          // hit the link, on the right only if no actions follow.
          margin: theme.spacing(-0.5, actions ? 0 : -1, -0.5, -1),
          padding: theme.spacing(0.5, actions ? 0 : 1, 0.5, 1),
        }}
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation()
          onNavigateCallback?.()
        }}
      >
        {content}
      </Box>
    ) : (
      content
    )

  return (
    <Box
      className='FilesTree-itemRow'
      sx={{display: 'flex', alignItems: 'center', width: '100%', minWidth: 0}}
    >
      {labelLink}
      {actions}
    </Box>
  )
})

/**
 * How long loading children takes before a spinner replaces the expand toggle.
 * Shorter loads would only show the first, nearly empty frames of the spinner.
 */
export const LOADING_SPINNER_DELAY_MS = 25

/** `flag`, but only once it has been set for `delay` milliseconds. */
function useDelayedFlag(flag: boolean, delay: number) {
  const [delayed, setDelayed] = useState(false)
  useEffect(() => {
    if (!flag) return
    const timeout = setTimeout(() => setDelayed(true), delay)
    return () => {
      clearTimeout(timeout)
      setDelayed(false)
    }
  }, [flag, delay])
  return flag && delayed
}

export const CustomTreeItem2 = forwardRef(function CustomTreeItem(
  {id, itemId, label, disabled, children}: TreeItemProps,
  ref: React.Ref<HTMLLIElement>,
) {
  'use no memo'

  const {
    getRootProps,
    getContentProps,
    getGroupTransitionProps,
    getDragAndDropOverlayProps,
    status,
    publicAPI,
  } = useTreeItem({id, itemId, children, label, disabled, rootRef: ref})
  const item: FileTreeItem = publicAPI.getItem(itemId)
  const nestedLevel = item.id.split('/').filter(Boolean).length

  const [isLoading, setIsLoading] = useState<boolean>(false)
  const showSpinner = useDelayedFlag(isLoading, LOADING_SPINNER_DELAY_MS)
  // Guards against repeated clicks while the toggle is still shown.
  const isLoadingRef = useRef(false)
  const {
    setExpandedItems,
    loadFolderChildren,
    isDrawerMode,
    setIsTreeOpen,
    loadChildrenOnNavigate = true,
    mode,
    emptyItemLabel = 'Empty folder',
  } = useFilesTree()
  const theme = useTheme()

  const loadChildrenDataIntoTheTreeIfNeeded = useCallback(
    async (page?: number, onLoaded?: () => void) => {
      if (
        (!item.children || item.children.length == 0 || page) &&
        item.m_is == 'Directory' &&
        !item.isLeaf
      ) {
        if (isLoadingRef.current) return
        isLoadingRef.current = true
        setIsLoading(true)
        const finishLoading = () => {
          isLoadingRef.current = false
          setIsLoading(false)
        }
        const pageNumber = page || 1
        try {
          await loadFolderChildren(item.id, pageNumber)
        } catch (error) {
          finishLoading()
          throw error
        }
        // Batched with the updates of `onLoaded`, so that no frame shows
        // the item neither loading nor in its new state.
        finishLoading()
        onLoaded?.()
      } else {
        onLoaded?.()
      }
    },
    [loadFolderChildren, item],
  )
  const handleExpandToggle = useCallback(
    () =>
      loadChildrenDataIntoTheTreeIfNeeded(undefined, () =>
        setExpandedItems((prev) =>
          prev.includes(item.id)
            ? prev.filter((x) => x != item.id)
            : [...prev, item.id],
        ),
      ),
    [loadChildrenDataIntoTheTreeIfNeeded, item, setExpandedItems],
  )

  return (
    <TreeItemProvider itemId={itemId} id={id}>
      <TreeItemRoot
        {...getRootProps({
          sx: {
            '&[data-focused], &[data-selected]': {
              borderLeft: `1px solid ${
                theme.palette.primary?.main ?? 'currentColor'
              }`,
            },
          },
        })}
      >
        <TreeItemContent
          {...getContentProps(
            mode !== 'navigation'
              ? {
                  status: status,
                  sx: {
                    '&[data-focused]': {
                      background: 'transparent',
                    },
                    '&[data-selected]': {
                      borderLeft: `3px solid ${theme.palette.primary.main}`,
                    },
                    borderRadius: '0px',
                    borderTop: `1px solid ${theme.palette.divider}`,
                    opacity:
                      item.m_is === 'File' && mode === 'single-folder-select'
                        ? 0.4
                        : 1,
                    cursor:
                      item.m_is === 'File' && mode === 'single-folder-select'
                        ? 'not-allowed'
                        : 'pointer',
                  },
                }
              : undefined,
          )}
        >
          {item.isLeaf ? (
            // keeps labels aligned with those of expandable items
            <Box component='span' sx={{width: '20px', height: '20px'}} />
          ) : (
            (status.expandable || item.m_is == 'Directory') && (
              <>
                {item.isEmpty ? (
                  <Tooltip title={emptyItemLabel}>
                    <Box
                      component='span'
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '20px',
                        height: '20px',
                      }}
                    >
                      <IconButton
                        disabled
                        aria-label='Expand item'
                        sx={{
                          width: '20px',
                          height: '20px',
                          opacity: 0.5,
                        }}
                      >
                        <TreeViewExpandIcon fontSize='small' />
                      </IconButton>
                    </Box>
                  </Tooltip>
                ) : showSpinner ? (
                  <Box
                    display={'flex'}
                    alignItems={'center'}
                    sx={{width: '20px', height: '20px'}}
                  >
                    <CircularProgress size={'20px'} />
                  </Box>
                ) : status.expanded ? (
                  <React.Fragment>
                    <IconButton
                      onClick={handleExpandToggle}
                      aria-label='collapse item'
                      sx={{width: '20px', height: '20px'}}
                    >
                      <TreeViewCollapseIcon fontSize='small' />
                    </IconButton>
                  </React.Fragment>
                ) : (
                  <IconButton
                    onClick={handleExpandToggle}
                    aria-label='Expand item'
                    sx={{width: '20px', height: '20px'}}
                  >
                    <TreeViewExpandIcon fontSize='small' />
                  </IconButton>
                )}
              </>
            )
          )}
          <TreeItemLabel
            item={item}
            handleExpandleToogle={handleExpandToggle}
            onNavigateCallback={
              // This will load the children when user navigates
              // only happens when mode = "navigation"
              loadChildrenOnNavigate
                ? async () => {
                    if (item.m_is === 'File' && isDrawerMode) {
                      setIsTreeOpen(false)
                    }
                    await loadChildrenDataIntoTheTreeIfNeeded()
                  }
                : undefined
            }
          />

          <TreeItemDragAndDropOverlay {...getDragAndDropOverlayProps()} />
        </TreeItemContent>
        {children && (
          <>
            <TreeItemGroupTransition
              {...getGroupTransitionProps(
                mode !== 'navigation'
                  ? {}
                  : {
                      sx: {
                        borderLeft: `1px solid ${theme.palette.divider}`,
                        marginLeft: '17px',
                        paddingLeft: '5px',
                      },
                    },
              )}
            />
            {status.expanded &&
              item.pagination &&
              item.pagination.total > item.pagination.page_size && (
                <Pagination
                  nestedLevel={nestedLevel}
                  baseTestId={item.id}
                  pagination={item.pagination}
                  items={item.children?.length || 0}
                  loadPage={loadChildrenDataIntoTheTreeIfNeeded}
                  sx={{
                    position: 'sticky',
                    left: 0,
                    width: 'fit-content',
                  }}
                />
              )}
          </>
        )}
      </TreeItemRoot>
    </TreeItemProvider>
  )
})
const COLLAPSED_SIDEBAR = 0
const MIN_TREE_WIDTH = 200
const MAX_TREE_WIDTH = 480
const DEFAULT_SIDEBAR_WIDTH = `${SIDEBAR_WIDTH}px`

type Props = {
  hideHeader?: boolean
  /** Header title when the header is shown. Defaults to `Files`. */
  title?: string
  width?: string
  /**
   * Whether the tree can be collapsed away. When false the tree is always
   * shown, and the header's collapse toggle is hidden. Select modes are never
   * collapsible, regardless of this prop.
   */
  collapsible?: boolean
  /** Replaces the header's collapse toggle when given. */
  headerAction?: ReactNode
}
const FilesTreeContent = ({
  hideHeader,
  title = 'Files',
  width = DEFAULT_SIDEBAR_WIDTH,
  collapsible = true,
  headerAction,
}: Props) => {
  const {
    items,
    expandedItems,
    isTreeOpen,
    setIsTreeOpen,
    selectedItem,
    rootPagination,
    loadFolderChildren,
    mode,
  } = useFilesTree()
  return (
    <Box
      sx={{
        width: width,
        minWidth: width,
        maxWidth: width,
        minHeight: 0,
        // Only the items below the header scroll.
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s ease, min-width 0.3s ease',
        height: '100%',
      }}
    >
      {!hideHeader && (
        <Box
          sx={{
            flexShrink: 0,
            borderBottom: 1,
            borderColor: 'divider',
            px: 2,
            py: 1,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            backgroundColor: 'background.default',
            zIndex: 1,
          }}
        >
          <Typography variant='h4'>{title}</Typography>
          {headerAction}
          {!headerAction && collapsible && (
            <Tooltip
              title={isTreeOpen ? 'Collapse file tree' : 'Expand file tree'}
            >
              <IconButton onClick={() => setIsTreeOpen((prev) => !prev)}>
                <FileTreeIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      )}
      <Box
        sx={{
          flex: '1 1 auto',
          width: width,
          maxWidth: width,
          overflowX: 'auto',
          minHeight: 0,
          overflowY: 'auto',
          paddingBottom: 0,
        }}
      >
        <Box
          sx={{
            width: mode !== 'navigation' ? '100%' : 'fit-content',
            maxWidth: mode !== 'navigation' ? '100%' : 'fit-content',
            minWidth: width,
            marginTop: 1,
            display: !collapsible || isTreeOpen ? undefined : 'none',
          }}
        >
          <RichTreeView
            items={items}
            slots={{
              item: CustomTreeItem2,
            }}
            expandedItems={expandedItems}
            multiSelect={mode === 'multi-file-select'}
            selectedItems={selectedItem}
            itemChildrenIndentation={mode === 'navigation' ? 0 : 23}
          />
          {rootPagination &&
            rootPagination.total > (rootPagination.page_size || 0) && (
              <Pagination
                items={items.length}
                nestedLevel={0}
                pagination={rootPagination as PaginationType}
                loadPage={(page) => loadFolderChildren('', page)}
                baseTestId='root'
                sx={{
                  position: 'sticky',
                  left: 0,
                  width: 'fit-content',
                }}
              />
            )}
        </Box>
      </Box>
    </Box>
  )
}

const FilesTreeInner = ({
  hideHeader,
  title,
  width = DEFAULT_SIDEBAR_WIDTH,
  collapsible = true,
  headerAction,
}: Props) => {
  const {isTreeOpen, mode} = useFilesTree()
  if (!collapsible || mode !== 'navigation') {
    return (
      <FilesTreeContent
        hideHeader={hideHeader}
        title={title}
        width={width}
        collapsible={collapsible}
        headerAction={headerAction}
      />
    )
  }
  return (
    <Collapse
      in={isTreeOpen}
      orientation='horizontal'
      collapsedSize={COLLAPSED_SIDEBAR}
      sx={{height: '100%'}}
    >
      <FilesTreeContent
        hideHeader={hideHeader}
        title={title}
        width={width}
        collapsible={collapsible}
        headerAction={headerAction}
      />
    </Collapse>
  )
}

const FilesTree = () => {
  'use no memo'
  const {isTreeOpen, setIsTreeOpen, isDrawerMode, isMobileSmall} =
    useFilesTree()
  const [width, setWidth] = useState(SIDEBAR_WIDTH)
  const treeRef = useRef<HTMLDivElement>(null)
  useFillScrollport(treeRef, !isDrawerMode)
  return (
    <>
      {isDrawerMode ? (
        <PageDrawer
          open={isTreeOpen && isDrawerMode}
          onClose={() => setIsTreeOpen(false)}
          anchor='left'
          title={'Files'}
          width={drawerWidths.standard}
        >
          <FilesTreeInner
            hideHeader
            width={isMobileSmall ? '90vw' : `${drawerWidths.standard}px`}
          />
        </PageDrawer>
      ) : (
        <Collapse
          in={isTreeOpen}
          orientation='horizontal'
          collapsedSize={COLLAPSED_SIDEBAR}
          sx={{
            flexShrink: 0,
            alignSelf: 'flex-start',
            position: 'sticky',
            top: 0,
            // The tree reaches down to the bottom of the screen without
            // taking up vertical space, see `useFillScrollport`.
            height: 0,
            overflowX: 'clip',
            overflowY: 'visible',
          }}
        >
          <Box sx={{pr: 2}}>
            <Box
              ref={treeRef}
              data-testid='files-tree'
              sx={{
                display: 'flex',
                borderRight: 1,
                borderBottom: 1,
                mb: 2,
                borderColor: 'divider',
              }}
            >
              <Resizable
                size={{width, height: 'auto'}}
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
                onResizeStop={(_event, _direction, _ref, d) =>
                  setWidth((previous) => previous + d.width)
                }
                handleStyles={{
                  right: {width: 8, right: -4, cursor: 'col-resize'},
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <FilesTreeContent width='100%' />
              </Resizable>
            </Box>
          </Box>
        </Collapse>
      )}
    </>
  )
}

export default FilesTree
export {FilesTreeInner}
