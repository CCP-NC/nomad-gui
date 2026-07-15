import {Box, IconButton, Stack, Theme} from '@mui/material'
import {SystemCssProperties} from '@mui/system'
import React, {
  PropsWithChildren,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react'
import {DndProvider} from 'react-dnd'
import {HTML5Backend} from 'react-dnd-html5-backend'
import {VList, VListHandle} from 'virtua'

import {SxProps} from '../../../utils/types'
import {AddCircleIcon, RemoveIcon} from '../../misc/icons'
import PrimitiveProps from '../primitives/PrimitiveProps'
import DisplayString from '../utils/DisplayString'
import SortableItem, {SortableItemProps} from '../utils/SortableItem'
import useProps, {propsContext} from '../utils/useProps'
import ContainerControl from './ContainerControl'
import ContainerProps, {DynamicContainerProps} from './ContainerProps'
import Value from './Value'

const scrollSize = 15
const editActionsHeight = 32
const editPadding = 8

type ListItemProps<Value> = {
  index: number
  onValueChange: (value: Value, index: number) => void
  onRemove?: (index: number) => void
  renderValue: () => React.ReactNode
  variant?: 'horizontal' | 'vertical'
} & PrimitiveProps<Value> &
  SortableItemProps

function UnMemoizedListItem<Value>({
  index,
  onValueChange,
  onRemove,
  renderValue,
  onHover,
  onDropped,
  onCanceled,
  variant,
  children,
  ...primitiveProps
}: ListItemProps<Value>) {
  const {edit} = primitiveProps
  const controlledPrimitiveProps = {
    ...primitiveProps,
    onChange: (value: Value) => onValueChange(value, index),
  }

  return (
    <propsContext.Provider value={controlledPrimitiveProps}>
      {edit ? (
        <Stack direction='row' alignItems='center'>
          <SortableItem
            index={index}
            onHover={onHover}
            onDropped={onDropped}
            onCanceled={onCanceled}
            variant={variant}
            action={
              edit &&
              onRemove && (
                <IconButton size='small' onClick={() => onRemove(index)}>
                  <RemoveIcon />
                </IconButton>
              )
            }
          >
            <Value>{renderValue()}</Value>
          </SortableItem>
        </Stack>
      ) : (
        <Value>{renderValue()}</Value>
      )}
    </propsContext.Provider>
  )
}

const MemoizedListItem = React.memo(
  UnMemoizedListItem,
) as typeof UnMemoizedListItem

function ListItem<Value>(props: ListItemProps<Value>) {
  const resolvedProps = useProps(props)
  return <MemoizedListItem {...resolvedProps} />
}

function ListContainer({
  direction,
  empty,
  sx,
  children,
}: PropsWithChildren &
  SxProps & {direction: ListProps['direction']; empty: boolean}) {
  const {fullWidth} = useProps<ListProps>()

  return (
    <Box
      sx={{
        ...sx,
        width:
          fullWidth && direction === 'vertical'
            ? '100%'
            : Array.isArray(sx)
              ? undefined
              : (sx as SystemCssProperties<Theme>)?.width,
        display: 'flex',
        gap: 1,
        ...(direction == 'vertical'
          ? {flexDirection: 'column'}
          : {
              flexDirection: 'row',
              flexWrap: 'wrap',
            }),
        ...(empty && {flexDirection: 'row', wrap: 'nowrap'}),
      }}
      data-testid='list-container'
    >
      {children}
    </Box>
  )
}

function ListActions({
  children,
  onAddItem,
}: PropsWithChildren & {
  onAddItem: () => void
  direction: ListProps['direction']
}) {
  const {edit} = useProps<ListProps>()

  return (
    edit && (
      <Box
        sx={{
          alignSelf: 'flex-start',
          display: 'flex',
          flexDirection: 'row',
          width: '100%',
        }}
      >
        {children}
        <Box sx={{flexGrow: 10}} />
        <IconButton size='small' onClick={onAddItem} aria-label='Add item'>
          <AddCircleIcon />
        </IconButton>
      </Box>
    )
  )
}

export type ListProps<Value = unknown> = ContainerProps<Value[]> & {
  /**
   * Determines how to render each item value.
   */
  renderValue: (props: PrimitiveProps<Value>) => React.ReactNode
  /**
   * Determines how to create an empty value for added list items.
   * Without this, the list will not have an add or remove item
   * functionality even when edit is true.
   */
  createEmptyValue?: () => Value
  /**
   * The direction of the list. The vertical direction will show items
   * in a column, the horizontal direction will show items in a wrapping row.
   */
  direction?: 'horizontal' | 'vertical'
  /**
   * Estimate for the size of a single item.
   */
  itemSize?: number
  /**
   * Maximum number of rows to display without scrolling and virtualization.
   */
  maxRows?: number
} & PropsWithChildren

export type DynamicListProps = DynamicContainerProps &
  Pick<ListProps, 'direction'> & {
    emptyValue?: unknown
  }

/**
 * A value container that allows to display and edit values that are lists of items. The
 * items can be edited, reordered, added and removed. Uses virtualization for large lists
 * with variable item sizes.
 */
export default function List<Value = unknown>({
  createEmptyValue,
  renderValue,
  direction = 'vertical',
  itemSize = 32,
  maxRows = 10,
  children,
  ...props
}: ListProps<Value>) {
  props = useProps(props)
  const [hover, setHover] = useState({dragged: 0, dropped: 0})
  const {value, onChange, label} = props
  // Archive values can be malformed while a custom schema is being resolved.
  // Treat a non-array runtime value as empty instead of crashing while trying
  // to spread it during render.
  const listValue = Array.isArray(value) ? value : undefined
  const valueRef = useRef<Value[]>(listValue || [])
  const listRef = useRef<VListHandle>()
  valueRef.current = listValue || []

  const handleChangeItemValue = useCallback(
    (changedItemValue: unknown, index: number) => {
      const newValue = [...valueRef.current]
      newValue[index] = changedItemValue as Value
      onChange?.(newValue)
    },
    [onChange, valueRef],
  )

  const handleRemoveItem = useCallback(
    (index: number) => {
      const changedValue = [...valueRef.current]
      changedValue.splice(index, 1)
      onChange?.(changedValue)
    },
    [onChange, valueRef],
  )

  const handleAddItem = useCallback(() => {
    const changedValue = [...valueRef.current, createEmptyValue?.() as Value]
    onChange?.(changedValue)
    requestAnimationFrame(() => {
      if (listRef.current) {
        // Scroll to the end after adding an item
        const itemCount = changedValue.length
        listRef.current.scrollToIndex(itemCount - 1, {align: 'end'})
      }
    })
  }, [onChange, createEmptyValue, valueRef])

  const handleHover = useCallback(
    (draggedIndex: number, droppedIndex: number) => {
      setHover((hover) => {
        if (hover.dragged === draggedIndex && hover.dropped === droppedIndex) {
          return hover
        }
        return {
          dragged: draggedIndex,
          dropped: droppedIndex,
        }
      })
    },
    [],
  )

  // ShuffledValue is the value that has an dragged items already reshuffled before they
  // are dropped and before onChange is called to change the actual value.
  const shuffledValue = useMemo(() => {
    const shuffledValue = [...(listValue || [])]
    if (shuffledValue.length === 0) {
      return shuffledValue
    }
    const movedValueItem = shuffledValue[hover.dragged]
    shuffledValue.splice(hover.dragged, 1)
    shuffledValue.splice(hover.dropped, 0, movedValueItem)
    return shuffledValue
  }, [hover.dragged, hover.dropped, listValue])

  const sortedValueRef = useRef(shuffledValue)
  sortedValueRef.current = shuffledValue
  const nItems = shuffledValue.length
  const height =
    direction === 'vertical'
      ? Math.min(nItems, maxRows) *
        (itemSize + (props.editable ? editPadding : 0))
      : itemSize +
        scrollSize +
        (props.editable ? editActionsHeight + editPadding : 0)

  const handleDropped = useCallback(() => {
    if (
      valueRef.current.some(
        (value, index) => value !== sortedValueRef.current[index],
      )
    ) {
      onChange?.(sortedValueRef.current)
    }
    setHover({dragged: 0, dropped: 0})
  }, [onChange, sortedValueRef, valueRef])

  const handleCanceled = useCallback(() => {
    setHover({dragged: 0, dropped: 0})
  }, [])

  const items = useMemo(() => {
    return shuffledValue.map((val, i) => (
      <ListItem
        key={i}
        index={i}
        value={val}
        variant={direction === 'horizontal' ? 'vertical' : 'horizontal'}
        onValueChange={handleChangeItemValue}
        onRemove={handleRemoveItem}
        renderValue={renderValue}
        onHover={handleHover}
        onDropped={handleDropped}
        onCanceled={handleCanceled}
        onError={undefined}
      ></ListItem>
    ))
  }, [
    handleCanceled,
    handleChangeItemValue,
    handleDropped,
    handleHover,
    handleRemoveItem,
    renderValue,
    shuffledValue,
    direction,
  ])

  return (
    <ContainerControl showLabel {...props}>
      <ListContainer
        direction={direction}
        empty={!listValue?.length}
        sx={{maxWidth: '100%'}}
      >
        {!listValue?.length && (
          <DisplayString
            placeholder={
              props.placeholder ||
              (props.label && `no ${props.label}`) ||
              'no items'
            }
          />
        )}
        {listValue && listValue.length > 0 && (
          <Box
            sx={{
              marginTop: label ? (direction === 'vertical' ? 1 : 0) : 0,
              width: '100%',
              maxWidth: '100%',
              display: direction === 'horizontal' ? 'flex' : undefined,
            }}
          >
            <DndProvider backend={HTML5Backend} context={window}>
              {nItems > maxRows ? (
                <VList
                  style={{height: height, width: '100%'}}
                  horizontal={direction === 'horizontal'}
                  ref={listRef as React.RefObject<VListHandle>}
                >
                  {items}
                </VList>
              ) : (
                <Box
                  sx={{
                    width: '100%',
                    maxWidth: '100%',
                    display: 'flex',
                    overflowX: 'auto',
                    overflowY: 'hidden',
                    flexDirection:
                      direction === 'horizontal' ? 'row' : 'column',
                  }}
                >
                  {items}
                </Box>
              )}
            </DndProvider>
          </Box>
        )}
        <ListActions direction={direction} onAddItem={handleAddItem}>
          {children}
        </ListActions>
      </ListContainer>
    </ContainerControl>
  )
}
