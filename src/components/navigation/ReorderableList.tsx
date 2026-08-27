import {Box, IconButton, List, Paper, Typography} from '@mui/material'
import {
  Children,
  MouseEvent,
  PropsWithChildren,
  ReactNode,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react'
import {useDrag, useDrop} from 'react-dnd'
import {DndProvider} from 'react-dnd'
import {HTML5Backend} from 'react-dnd-html5-backend'

import ShowMoreButton from '../buttons/ShowMoreButton'
import TextActionButton from '../buttons/TextActionButton'
import ListItemBase from '../list/ListItemBase'
import {CloseIcon, DragHandleIcon} from '../misc/icons'
import {PageActions} from '../page/PageActions'
import {
  ReorderableListActionsVisibility,
  ReorderableListContext,
  ReorderableListItemActionPosition,
  defaultItemPadding,
} from './ReorderableListContext'
import {reorderableListItemHeight} from './common'
import {useReorderableListContext} from './useReorderableListContext'

export type ReorderableListContentProps = PropsWithChildren<{
  /**
   * Whether the list is currently in editing mode, i.e. whether items can be
   * dragged and removed.
   */
  editing?: boolean
  /**
   * Maximum number of items to show while not expanded. When undefined, all
   * items are shown and no expand toggle is rendered.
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
   * Removes the separator drawn between the items. Useful where the items do
   * not sit on a card of their own, e.g. inside a navigation menu.
   */
  disableDividers?: boolean
  /**
   * Removes the card the items sit on. Useful where the surroundings already
   * provide one, e.g. inside a navigation menu.
   */
  disablePaper?: boolean
  /**
   * When the drag handle and the remove button of an item are shown. Defaults
   * to `always`.
   */
  actionsVisibility?: ReorderableListActionsVisibility
  /**
   * Which side of an item its drag handle sits on. Defaults to `right`.
   */
  reorderPosition?: ReorderableListItemActionPosition
  /**
   * Which side of an item its remove button sits on. In a pinned list this is
   * the unpin button. Defaults to `right`.
   */
  removePosition?: ReorderableListItemActionPosition
  /**
   * Horizontal padding of the items, in theme spacing units. Narrow lists can
   * lower this, e.g. where the buttons already keep the content off the edges.
   */
  itemPadding?: number
}>

/**
 * The bare reorderable list: the drag-and-drop context and the items themselves
 * on a card of their own, with the expand toggle below that card. Shows at most
 * `maxVisibleItems` items and expands inline when there are more.
 *
 * Use this directly wherever the section header and the reserved height that
 * `ReorderableList` adds would be out of place, e.g. inside a navigation menu,
 * where `disablePaper` drops the card as well.
 */
export function ReorderableListContent({
  children,
  editing = true,
  maxVisibleItems,
  expanded: controlledExpanded,
  onExpandToggle,
  disableDividers = false,
  disablePaper = false,
  actionsVisibility = 'always',
  reorderPosition = 'right',
  removePosition = 'right',
  itemPadding = defaultItemPadding,
}: ReorderableListContentProps) {
  // Convert children to array and filter out falsy values
  const childArray = useMemo(
    () => Children.toArray(children).filter(Boolean),
    [children],
  )

  // Use internal state if not controlled
  const [internalExpanded, setInternalExpanded] = useState(false)
  const isExpanded = controlledExpanded ?? internalExpanded
  const canExpand =
    maxVisibleItems !== undefined && childArray.length > maxVisibleItems

  const handleExpandToggle = useCallback(
    (newExpanded: boolean) => {
      setInternalExpanded(newExpanded)
      onExpandToggle?.(newExpanded)
    },
    [onExpandToggle],
  )

  const contextValue = useMemo(
    () => ({
      editing,
      actionsVisibility,
      reorderPosition,
      removePosition,
      itemPadding,
    }),
    [editing, actionsVisibility, reorderPosition, removePosition, itemPadding],
  )

  const visibleChildren =
    canExpand && !isExpanded ? childArray.slice(0, maxVisibleItems) : childArray

  const list = (
    <ReorderableListContext.Provider value={contextValue}>
      {/* Rendered as a div so that the list can be nested inside other
      lists without producing invalid markup. */}
      <List
        component='div'
        disablePadding
        sx={{
          ...(!disableDividers && {
            '& > *:not(:last-child)': {
              borderBottom: '1px solid',
              borderColor: 'divider',
            },
          }),
        }}
      >
        {visibleChildren}
      </List>
    </ReorderableListContext.Provider>
  )

  return (
    <DndProvider backend={HTML5Backend} context={window}>
      {/* The items sit on a card of their own. The expand toggle below is
      deliberately left outside it, so that the card ends where the items end. */}
      {disablePaper ? list : <Paper>{list}</Paper>}
      {canExpand && (
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            mt: 0.5,
            pr: 1,
          }}
        >
          <ShowMoreButton
            expanded={isExpanded}
            expandedLabel='View less'
            label='View all'
            onToggle={handleExpandToggle}
          />
        </Box>
      )}
    </DndProvider>
  )
}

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
   * Message displayed when there are no items.
   */
  emptyMessage?: string
  /**
   * Number of item slots to reserve space for in the layout.
   * This sets a minimum height to avoid layout shift, but does not
   * limit the number of items that can be displayed.
   */
  reservedSlots: number
  /**
   * Whether the list has no items. The children are replaced by the
   * `emptyMessage` placeholder when true.
   */
  isEmpty?: boolean
  /**
   * Whether the list is currently in editing mode.
   */
  editing: boolean
  /**
   * Callback when all items are cleared.
   * When provided, a "Clear all" button is shown in editing mode.
   */
  onClearAll?: () => void
}>

/**
 * A container component for displaying a list of items with a header.
 * Features a title on the left, optional actions on the right, and reserves
 * room for `reservedSlots` items so that the layout does not shift as they
 * load. The items themselves are passed as `children`, typically as a
 * `ReorderableListContent`, which brings its own card.
 */
export default function ReorderableList({
  title,
  icon,
  children,
  emptyMessage = 'No items',
  reservedSlots = 3,
  isEmpty = false,
  editing = true,
  onClearAll,
}: ReorderableListProps) {
  const borderSize = 2
  const placeholderHeight =
    reservedSlots * reorderableListItemHeight + borderSize

  const actions = (
    <>
      {editing && onClearAll && (
        <TextActionButton onClick={onClearAll}>Clear all</TextActionButton>
      )}
    </>
  )

  return (
    <>
      <PageActions icon={icon} title={title} xs={{right: actions}} />
      <Box sx={{minHeight: placeholderHeight}}>
        {isEmpty ? (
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
        ) : (
          children
        )}
      </Box>
    </>
  )
}

const DRAG_TYPE = 'nav-list-row'

/** Marks the drag handle and the remove button, so that they can be revealed together. */
const actionsClassName = 'reorderable-list-item-actions'

export type ReorderableListItemProps = PropsWithChildren<{
  /**
   * Callback when the remove button is clicked.
   * When provided and editing is active, a remove button is shown.
   */
  onRemove?: () => void
  /**
   * Icon to show for item removal.
   */
  removeIcon?: ReactNode
  /**
   * Full control to show for item removal instead of the default IconButton.
   */
  removeControl?: ReactNode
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
  removeIcon,
  removeControl,
  index,
  onHover,
  onDropped,
  onCanceled,
}: ReorderableListItemProps) {
  const {
    editing,
    actionsVisibility,
    reorderPosition,
    removePosition,
    itemPadding,
  } = useReorderableListContext()
  const dragRef = useRef<HTMLDivElement>(null)
  const dropRef = useRef<HTMLDivElement>(null)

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

  // With `hover` the actions only become visible once the item is hovered or
  // holds the focus. They keep reserving their space, so that the row does not
  // reflow as the pointer enters it.
  const revealOnHover = actionsVisibility === 'hover'

  const showHandle = reorderable && editing && reorderPosition !== 'hidden'
  const handleOnLeft = reorderPosition === 'left'
  // Note that the drag handle cannot be removed completely from the dom,
  // because otherwise the dragging does not always work consistently. A
  // `hidden` position therefore only collapses it to zero width.
  const dragHandle = (
    <Box
      ref={dragRef}
      // Only tagged when it is actually usable: the reveal-on-hover rule
      // would otherwise override the `hidden` below and show a handle that
      // has no width.
      className={showHandle ? actionsClassName : undefined}
      sx={{
        cursor: 'grabbing',
        display: 'flex',
        alignItems: 'center',
        height: '100%',
        width: showHandle ? '25px' : '0px',
        visibility: showHandle ? 'visible' : 'hidden',
        ...(showHandle &&
          (handleOnLeft ? {paddingRight: 1} : {paddingLeft: 1})),
      }}
    >
      <DragHandleIcon fontSize='small' />
    </Box>
  )

  const removeOnLeft = removePosition === 'left'
  const removeButton =
    onRemove && editing && removePosition !== 'hidden' ? (
      removeControl ? (
        <Box
          className={actionsClassName}
          sx={{display: 'flex', alignItems: 'center'}}
        >
          {removeControl}
        </Box>
      ) : (
        <IconButton
          className={`remove-button ${actionsClassName}`}
          // `edge` pulls the button into the padding of the item, so it only
          // makes sense while there is padding to pull into.
          edge={itemPadding === 0 ? false : removeOnLeft ? 'start' : 'end'}
          size='small'
          onClick={handleRemove}
        >
          {removeIcon || <CloseIcon fontSize='small' />}
        </IconButton>
      )
    ) : undefined

  return (
    <ListItemBase
      ref={dropRef}
      sx={{
        height: reorderableListItemHeight,
        opacity: isDragging ? 0 : 1,
        display: 'flex',
        alignItems: 'center',
        px: itemPadding,
        ...(revealOnHover && {
          [`& .${actionsClassName}`]: {visibility: 'hidden'},
          [`&:hover .${actionsClassName}, &:focus-within .${actionsClassName}`]:
            {visibility: 'visible'},
        }),
      }}
    >
      {handleOnLeft && dragHandle}
      {removeOnLeft && removeButton}
      {children}
      {!removeOnLeft && removeButton}
      {!handleOnLeft && dragHandle}
    </ListItemBase>
  )
}
