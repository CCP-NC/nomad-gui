import {
  CircularProgress,
  Collapse,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material'
import {Box, useTheme} from '@mui/system'
import {
  RichTreeView,
  TreeItem2Content,
  TreeItem2DragAndDropOverlay,
  TreeItem2GroupTransition,
  TreeItem2Props,
  TreeItem2Provider,
  TreeItem2Root,
  TreeViewCollapseIcon,
  TreeViewExpandIcon,
  useTreeItem2,
} from '@mui/x-tree-view'
import {Link} from '@tanstack/react-router'
import React, {forwardRef, useCallback, useState} from 'react'

import {
  DirectoryIcon,
  FileIcon,
  FileTreeIcon,
  FirstPageIcon,
  KeyboardArrowLeftIcon,
  KeyboardArrowRightIcon,
  LastPageIcon,
} from '../misc/icons'
import {FilePagination, FileTreeItem} from './FilesTreeContext'
import PageDrawer from './PageDrawer'
import useFilesTree from './useFilesTree'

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

  const {href, m_is, label} = item
  const {mode, setSelectedFile} = useFilesTree()
  const icon = m_is == 'File' ? <FileIcon /> : <DirectoryIcon />

  const content = (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        py: 0.25,
        width: '100%',
      }}
      onClick={
        mode === 'single-file-select'
          ? async () => {
              if (m_is === 'File') {
                setSelectedFile(item.id)
              } else {
                // Toggle folder expansion when clicking on it in single file select mode
                await handleExpandleToogle?.()
              }
            }
          : undefined
      }
    >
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
      <Box component='span' sx={{flexGrow: 1}}>
        {label}
      </Box>
    </Box>
  )

  if (href && mode === 'navigation') {
    return (
      <Box
        component={Link}
        to={href}
        ref={ref}
        sx={{
          textDecoration: 'none',
          color: 'inherit',
          display: 'block',
          width: '100%',
        }}
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation()
          onNavigateCallback?.()
        }}
      >
        {content}
      </Box>
    )
  }

  return content
})

const LEVEL_SCALES: Record<number, number> = {
  0: 1.2,
  1: 1.0,
  2: 0.9,
  3: 0.8,
}

interface PaginationProps {
  nestedLevel?: number
  pagination: FilePagination
  loadPage: (page: number) => Promise<void>
  items: number
  baseTestId: string
}

const Pagination = ({
  nestedLevel = 0,
  pagination,
  items,
  loadPage,
  baseTestId,
}: PaginationProps) => {
  'use no memo'

  const clampedLevel = Math.min(3, Math.max(0, nestedLevel))
  const scale = LEVEL_SCALES[clampedLevel]
  // page starts at 1
  const {total, page_size, page} = pagination
  const calculatedTotalPages = Math.ceil(total / page_size)
  const leftCount = page_size * (page - 1) + 1
  const rightCount = leftCount + Math.min(page_size, items) - 1

  return (
    <Box
      padding={`${5 * scale}px`}
      display={'flex'}
      alignItems={'center'}
      justifyContent={'center'}
      marginBottom={`${3 * scale}px`}
      gap={`${6 * scale}px`}
      data-testid={`pagination-${baseTestId}-container`}
    >
      <IconButton
        size='small'
        aria-label='go-to-first-page'
        sx={{transform: `scale(${scale})`}}
        disabled={page <= 1}
        onClick={() => loadPage(1)}
      >
        <FirstPageIcon />
      </IconButton>
      <Box
        display='flex'
        alignItems={'center'}
        justifyContent={'center'}
        gap={`${3 * scale}px`}
      >
        <IconButton
          size='small'
          aria-label='go-to-previous-page'
          sx={{transform: `scale(${scale})`}}
          disabled={page <= 1}
          onClick={() => loadPage(page - 1)}
        >
          <KeyboardArrowLeftIcon />
        </IconButton>
        <Box sx={{fontSize: `${scale}rem`, whiteSpace: 'nowrap'}}>
          {leftCount}-{rightCount} of {total}
        </Box>
        <IconButton
          size='small'
          aria-label='go-to-next-page'
          sx={{transform: `scale(${scale})`}}
          onClick={() => loadPage(page + 1)}
          disabled={page >= calculatedTotalPages}
        >
          <KeyboardArrowRightIcon />
        </IconButton>
      </Box>
      <IconButton
        size='small'
        aria-label='go-to-last-page'
        sx={{transform: `scale(${scale})`}}
        onClick={() => loadPage(calculatedTotalPages)}
        disabled={page >= calculatedTotalPages}
      >
        <LastPageIcon />
      </IconButton>
    </Box>
  )
}

export const CustomTreeItem2 = forwardRef(function CustomTreeItem(
  {id, itemId, label, disabled, children}: TreeItem2Props,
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
  } = useTreeItem2({id, itemId, children, label, disabled, rootRef: ref})
  const item: FileTreeItem = publicAPI.getItem(itemId)
  const nestedLevel = item.id.split('/').filter(Boolean).length

  const [isLoading, setIsLoading] = useState<boolean>(false)
  const {setExpandedItems, loadFolderChildren, isDrawerMode, setIsTreeOpen} =
    useFilesTree()
  const theme = useTheme()

  const loadChildrenDataIntoTheTreeIfNeeded = useCallback(
    async (page?: number) => {
      if (
        (!item.children || item.children.length == 0 || page) &&
        item.m_is == 'Directory'
      ) {
        setIsLoading(true)
        await loadFolderChildren(item.id, page || 1)
        setIsLoading(false)
      }
    },
    [loadFolderChildren, item],
  )
  const handleExpandToggle = useCallback(async () => {
    await loadChildrenDataIntoTheTreeIfNeeded()
    setExpandedItems((prev) =>
      prev.includes(item.id)
        ? prev.filter((x) => x != item.id)
        : [...prev, item.id],
    )
  }, [loadChildrenDataIntoTheTreeIfNeeded, item, setExpandedItems])

  return (
    <TreeItem2Provider itemId={itemId}>
      <TreeItem2Root {...getRootProps()}>
        <TreeItem2Content
          {...getContentProps({
            sx: {
              display: 'flex',
            },
          })}
        >
          {(status.expandable || item.m_is == 'Directory') && !item.isEmpty && (
            <>
              {isLoading ? (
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
                    <TreeViewCollapseIcon />
                  </IconButton>
                </React.Fragment>
              ) : (
                <IconButton
                  onClick={handleExpandToggle}
                  aria-label='Expand item'
                  sx={{width: '20px', height: '20px'}}
                >
                  <TreeViewExpandIcon />
                </IconButton>
              )}
            </>
          )}
          <TreeItemLabel
            item={item}
            handleExpandleToogle={handleExpandToggle}
            onNavigateCallback={
              // This will load the children when user navigates
              // only happens when mode = "navigation"
              async () => {
                if (item.m_is === 'File' && isDrawerMode) {
                  setIsTreeOpen(false)
                }
                await loadChildrenDataIntoTheTreeIfNeeded()
              }
            }
          />

          <TreeItem2DragAndDropOverlay {...getDragAndDropOverlayProps()} />
        </TreeItem2Content>
        {children && (
          <>
            <TreeItem2GroupTransition
              {...getGroupTransitionProps({
                sx: {
                  borderLeft: `1px solid ${theme.palette.divider}`,
                  marginLeft: '17.3px',
                  paddingLeft: '9px',
                },
              })}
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
                />
              )}
          </>
        )}
      </TreeItem2Root>
    </TreeItem2Provider>
  )
})
const SIDEBAR_WIDTH = 270
const COLLAPSED_SIDEBAR = 0

type Props = {
  hideHeader?: boolean
  width?: string
}
const FilesTreeInner = ({hideHeader, width = `${SIDEBAR_WIDTH}px`}: Props) => {
  const {
    items,
    expandedItems,
    isTreeOpen,
    setIsTreeOpen,
    selectedItem,
    rootPagination,
    loadFolderChildren,
  } = useFilesTree()
  return (
    <Collapse
      in={isTreeOpen}
      orientation='horizontal'
      collapsedSize={COLLAPSED_SIDEBAR}
      sx={{height: '100%'}}
    >
      <Box
        sx={{
          width: width,
          minWidth: width,
          maxWidth: width,
          minHeight: 0,
          overflowY: 'auto',
          transition: 'width 0.3s ease, min-width 0.3s ease',
          height: '100%',
        }}
      >
        {!hideHeader && (
          <Box
            sx={{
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
            <Collapse in={isTreeOpen} unmountOnExit orientation='horizontal'>
              <Typography variant='h4'>Files</Typography>
            </Collapse>
            <Tooltip
              title={isTreeOpen ? 'Collapse file tree' : 'Expand file tree'}
            >
              <IconButton onClick={() => setIsTreeOpen((prev) => !prev)}>
                <FileTreeIcon />
              </IconButton>
            </Tooltip>
          </Box>
        )}
        <Collapse
          in={isTreeOpen}
          orientation='horizontal'
          collapsedSize={0}
          sx={{width: '100%'}}
        >
          <Box
            sx={{
              width: width,
              maxWidth: width,
              overflowX: 'auto',
              minHeight: 0,
              overflowY: 'auto',
              paddingBottom: 2,
            }}
          >
            <Box
              sx={{
                maxWidth: 'fit-content',
                width: 'fit-content',
                minWidth: width,
                marginTop: 1,
                display: isTreeOpen ? undefined : 'none',
              }}
            >
              <RichTreeView
                items={items}
                slots={{
                  item: CustomTreeItem2,
                }}
                expandedItems={expandedItems}
                selectedItems={selectedItem}
              />
              {rootPagination &&
                rootPagination.total > (rootPagination.page_size || 0) && (
                  <Pagination
                    items={items.length}
                    nestedLevel={0}
                    pagination={rootPagination as FilePagination}
                    loadPage={(page) => loadFolderChildren('', page)}
                    baseTestId='root'
                  />
                )}
            </Box>
          </Box>
        </Collapse>
      </Box>
    </Collapse>
  )
}

const FilesTree = () => {
  'use no memo'
  const {isTreeOpen, setIsTreeOpen, isDrawerMode, isMobileSmall} =
    useFilesTree()
  return (
    <>
      {isDrawerMode ? (
        <PageDrawer
          open={isTreeOpen && isDrawerMode}
          onClose={() => setIsTreeOpen(false)}
          anchor='left'
          title={'Files'}
        >
          <FilesTreeInner hideHeader width={isMobileSmall ? '90vw' : '450px'} />
        </PageDrawer>
      ) : (
        <FilesTreeInner />
      )}
    </>
  )
}

export default FilesTree
export {FilesTreeInner}
