import {
  Box,
  ButtonBase,
  ClickAwayListener,
  IconButton,
  List,
  Paper,
  Popper,
  Tooltip,
  Typography,
} from '@mui/material'
import type {Instance} from '@popperjs/core'
import {
  Children,
  MouseEvent,
  PropsWithChildren,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {useDrag, useDrop} from 'react-dnd'
import {DndProvider} from 'react-dnd'
import {HTML5Backend} from 'react-dnd-html5-backend'

import {CloseIcon, DragHandleIcon} from '../misc/icons'
import {DeleteIcon, DoneIcon, EditIcon, ExpandMoreIcon} from '../misc/icons'
import {PageActions} from '../page/PageActions'
import {ReorderableListContext} from './ReorderableListContext'
import {reorderableListItemHeight} from './common'
import {useReorderableListContext} from './useReorderableListContext'

export type ReorderableListProps = PropsWithChildren<{
  /**
   * Title displayed in the section header.
   */
  title: string
  /**
   * Optional icon displayed before the title.
   */
  icon?: ReactNode
  /**
   * Message displayed when there are no children.
   */
  emptyMessage?: string
  /**
   * Number of item slots to reserve space for in the layout.
   * This sets a minimum height to avoid layout shift, but does not
   * limit the number of items that can be displayed.
   */
  reservedSlots: number
  /**
   * Maximum number of items to show when collapsed.
   * Set to undefined to always show all items.
   * @default 3
   */
  maxVisibleItems?: number
  /**
   * Whether the list is expanded to show all items.
   * When undefined, the component manages expansion state internally.
   */
  expanded?: boolean
  /**
   * Callback when the expand/collapse state changes.
   */
  onExpandToggle?: (expanded: boolean) => void
  /**
   * Whether items can be reordered via drag-and-drop.
   * When true, expects children to be NavListRow components with drag-and-drop props.
   */
  reorderable?: boolean
  /**
   * Whether the list supports editing mode.
   * When true, shows an Edit button that toggles editing mode.
   * In editing mode, drag handles and remove buttons become visible.
   */
  editable?: boolean
  /**
   * Whether the list is currently in editing mode.
   * When undefined, the component manages editing state internally.
   */
  editing?: boolean
  /**
   * Callback when the editing state changes.
   */
  onEditToggle?: (editing: boolean) => void
  /**
   * Callback when all items are cleared.
   * When provided, a "Clear all" button is shown in editing mode.
   */
  onClearAll?: () => void
}>

/**
 * A container component for displaying a list of items with a header.
 * Features a title on the left, optional actions on the right, and rounded corners.
 * Supports collapsible list with "Show more/less" toggle and optional drag-and-drop reordering.
 */
export default function ReorderableList({
  title,
  icon,
  children,
  emptyMessage = 'No items',
  reservedSlots = 3,
  maxVisibleItems = 3,
  expanded: controlledExpanded,
  onExpandToggle,
  editable = true,
  editing: controlledEditing,
  onEditToggle,
  onClearAll,
}: ReorderableListProps) {
  // Convert children to array and filter out falsy values
  const childArray = useMemo(
    () => Children.toArray(children).filter(Boolean),
    [children],
  )

  const totalItems = childArray.length
  const hasChildren = totalItems > 0
  const canExpand =
    maxVisibleItems !== undefined && totalItems > maxVisibleItems

  // Use internal state if not controlled
  const [internalExpanded, setInternalExpanded] = useState(false)
  const isExpanded = controlledExpanded ?? internalExpanded

  const handleExpandToggle = useCallback(() => {
    const newExpanded = !isExpanded
    setInternalExpanded(newExpanded)
    onExpandToggle?.(newExpanded)
  }, [isExpanded, onExpandToggle])

  // Editing state (controlled or uncontrolled)
  const [internalEditing, setInternalEditing] = useState(false)
  const isEditing = controlledEditing ?? internalEditing

  const handleEditToggle = () => {
    const newEditing = !isEditing
    setInternalEditing(newEditing)
    onEditToggle?.(newEditing)
  }

  const contextValue = useMemo(() => ({editing: isEditing}), [isEditing])

  // Ref for the Popper anchor and instance
  const anchorRef = useRef<HTMLDivElement>(null)
  const popperRef = useRef<Instance>(null)
  const skipClickAwayRef = useRef(false)

  // Fix to update popper position when anchor suddenly resizes (e.g. window goes
  // fullscreen). Without this the popper can end up in the wrong place.
  useEffect(() => {
    const anchor = anchorRef.current
    if (!anchor) return

    const observer = new ResizeObserver(() => {
      popperRef.current?.update()
    })
    observer.observe(anchor)
    return () => observer.disconnect()
  }, [])

  // Close the popper on click-away, but not if the click is inside the anchor
  // or on the actions (edit button). The skip flag is set on mousedown in the
  // actions area, which fires before the click-away handler.
  const handleClickAway = useCallback(
    (event: Event) => {
      if (skipClickAwayRef.current) {
        skipClickAwayRef.current = false
        return
      }
      if (anchorRef.current?.contains(event.target as Node)) {
        return
      }
      if (isExpanded) {
        handleExpandToggle()
      }
    },
    [isExpanded, handleExpandToggle],
  )

  // Approximate height per item (padding + content)
  const expandSize = 26
  const borderSize = 2
  const placeholderHeight =
    reservedSlots * reorderableListItemHeight + borderSize + expandSize

  const toggleButton =
    maxVisibleItems !== undefined ? (
      <ButtonBase
        onClick={handleExpandToggle}
        disabled={!canExpand}
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.5,
          height: expandSize,
          borderRadius: 1,
          '&:hover:not(:disabled)': {
            backgroundColor: 'action.hover',
          },
          '&:disabled': {
            opacity: 0.5,
            cursor: 'default',
          },
        }}
      >
        <Typography variant='caption' color='text.secondary'>
          {isExpanded ? 'Show less' : 'Show more'}
        </Typography>
        <ExpandMoreIcon
          fontSize='small'
          sx={{
            color: 'text.secondary',
            transition: 'transform 0.2s',
            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </ButtonBase>
    ) : null

  const visibleChildren =
    canExpand && !isExpanded ? childArray.slice(0, maxVisibleItems) : childArray

  const listContent = (
    <ReorderableListContext.Provider value={contextValue}>
      <List
        disablePadding
        sx={{
          '& > *': {
            borderBottom: '1px solid',
            borderColor: 'divider',
          },
        }}
      >
        {visibleChildren}
      </List>
    </ReorderableListContext.Provider>
  )

  const handleActionsMouseDown = () => {
    skipClickAwayRef.current = true
  }

  const actions = (
    <>
      {isEditing && onClearAll && (
        <Tooltip title='Clear all'>
          <IconButton
            size='small'
            onClick={onClearAll}
            onMouseDown={handleActionsMouseDown}
          >
            <DeleteIcon fontSize='small' />
          </IconButton>
        </Tooltip>
      )}
      {editable && (
        <Tooltip title={isEditing ? 'Done' : 'Edit'}>
          <IconButton
            size='small'
            onClick={handleEditToggle}
            onMouseDown={handleActionsMouseDown}
          >
            {isEditing ? (
              <DoneIcon fontSize='small' />
            ) : (
              <EditIcon fontSize='small' />
            )}
          </IconButton>
        </Tooltip>
      )}
    </>
  )

  return (
    <DndProvider backend={HTML5Backend} context={window}>
      <PageActions
        icon={icon}
        title={title}
        primaryActions={actions}
      ></PageActions>
      <Box
        ref={anchorRef}
        sx={{
          ...(hasChildren
            ? {minHeight: placeholderHeight}
            : {height: placeholderHeight}),
        }}
      >
        {!hasChildren && (
          <Paper
            sx={{
              height: placeholderHeight,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography variant='body2' color='text.secondary'>
              {emptyMessage}
            </Typography>
          </Paper>
        )}
        {hasChildren && !isExpanded && (
          <Paper elevation={0}>
            <Box sx={{overflow: 'hidden'}}>
              {listContent}
              {toggleButton}
            </Box>
          </Paper>
        )}
      </Box>
      {hasChildren && isExpanded && (
        <Popper
          open
          disablePortal
          popperRef={popperRef}
          anchorEl={() => anchorRef.current!}
          placement='bottom-start'
          modifiers={[
            {
              name: 'offset',
              options: {
                offset: ({reference}: {reference: {height: number}}) => [
                  0,
                  -reference.height,
                ],
              },
            },
            {
              name: 'sameWidth',
              enabled: true,
              phase: 'beforeWrite' as const,
              requires: ['computeStyles'],
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              fn({state}: {state: any}) {
                state.styles.popper.width = `${state.rects.reference.width}px`
              },
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              effect({state}: {state: any}) {
                state.elements.popper.style.width = `${(state.elements.reference as HTMLElement).offsetWidth}px`
              },
            },
            {
              name: 'preventOverflow',
              options: {
                altAxis: true,
              },
            },
            {
              name: 'flip',
              options: {
                fallbackPlacements: ['top-start'],
              },
            },
          ]}
          sx={{
            zIndex: (theme) => theme.zIndex.modal,
          }}
        >
          <Paper elevation={4}>
            <ClickAwayListener onClickAway={handleClickAway}>
              <Box sx={{maxHeight: '40vh', overflow: 'auto'}}>
                {listContent}
                {toggleButton}
              </Box>
            </ClickAwayListener>
          </Paper>
        </Popper>
      )}
    </DndProvider>
  )
}

const DRAG_TYPE = 'nav-list-row'

export type ReorderableListItemProps = PropsWithChildren<{
  /**
   * Callback when the remove button is clicked.
   * When provided and editing is active, a remove button is shown.
   */
  onRemove?: () => void
  /**
   * Index of the item in the list, used for drag-and-drop reordering.
   * Required when the parent section is reorderable.
   */
  index?: number
  /**
   * Called when an item is dragged over this item.
   */
  onHover?: (draggedIndex: number, targetIndex: number | undefined) => void
  /**
   * Called when an item is dropped.
   */
  onDropped?: (
    draggedIndex: number | undefined,
    droppedIndex: number | undefined,
  ) => void
  /**
   * Called when the drag is cancelled.
   */
  onCanceled?: (draggedIndex: number | undefined) => void
}>

/**
 * Internal component that uses react-dnd hooks.
 * Only rendered inside a DndProvider context.
 */
export function ReorderableListItem({
  children,
  onRemove,
  index,
  onHover,
  onDropped,
  onCanceled,
}: ReorderableListItemProps) {
  const {editing} = useReorderableListContext()
  const dragRef = useRef<HTMLDivElement>(null)
  const dropRef = useRef<HTMLLIElement>(null)

  const [{isDragging}, drag, preview] = useDrag(
    () => ({
      type: DRAG_TYPE,
      item: () => ({index}),
      canDrag: () => editing,
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
      end: ({index: draggedIndex}, monitor) => {
        if (!monitor.didDrop()) {
          onCanceled?.(draggedIndex)
        } else {
          onDropped?.(draggedIndex, index)
        }
      },
    }),
    [index, editing, onCanceled, onDropped],
  )

  const [, drop] = useDrop<{index: number}>(
    () => ({
      accept: DRAG_TYPE,
      hover: (item, monitor) => {
        if (!dropRef.current || item.index === index) {
          return
        }
        const dragIndex = item.index
        const hoverIndex = index!

        // Determine rectangle on screen
        const hoverBoundingRect = dropRef.current.getBoundingClientRect()
        // Get vertical middle
        const hoverMiddleY =
          (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2
        // Determine mouse position
        const clientOffset = monitor.getClientOffset()
        if (!clientOffset) return
        // Get pixels to the top
        const hoverClientY = clientOffset.y - hoverBoundingRect.top

        // Only perform the move when the mouse has crossed half of the item height
        // When dragging downwards, only move when the cursor is below 50%
        if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) return
        // When dragging upwards, only move when the cursor is above 50%
        if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) return

        onHover?.(dragIndex, hoverIndex)
        item.index = hoverIndex
      },
    }),
    [index, onHover],
  )

  const reorderable = index !== undefined

  drag(dragRef)
  drop(preview(dropRef))

  const handleRemove = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    onRemove?.()
  }

  return (
    <Box
      ref={dropRef}
      sx={{
        height: reorderableListItemHeight,
        opacity: isDragging ? 0 : 1,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {/* Note that the drag handle cannot be removed completely from the dom, because
      otherwise the dragging does not always work consistently. */}
      <Box
        ref={dragRef}
        sx={{
          cursor: 'grabbing',
          display: 'flex',
          alignItems: 'center',
          height: '100%',
          px: reorderable && editing ? 1 : 0,
          width: reorderable && editing ? '25px' : '0px',
          visibility: reorderable && editing ? 'visible' : 'hidden',
        }}
      >
        <DragHandleIcon fontSize='small' />
      </Box>
      {children}
      {onRemove && editing ? (
        <Box sx={{pr: 1}}>
          <IconButton
            className='remove-button'
            edge='end'
            size='small'
            onClick={handleRemove}
          >
            <CloseIcon fontSize='small' />
          </IconButton>
        </Box>
      ) : undefined}
    </Box>
  )
}
