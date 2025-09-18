import {Box, Button, IconButton, Stack} from '@mui/material'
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
import {RemoveIcon} from '../../misc/icons'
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
  primitiveProps.onChange = (value) => onValueChange(value, index)

  return (
    <propsContext.Provider value={primitiveProps}>
      <Box sx={{pr: 1}}>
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
      </Box>
    </propsContext.Provider>
  )
}

const MemoizedListItem = React.memo(
  UnMemoizedListItem,
) as typeof UnMemoizedListItem

function ListItem<Value>(props: ListItemProps<Value>) {
  props = useProps(props)
  return <MemoizedListItem {...props} />
}

function ListContainer({
  variant,
  sx,
  children,
}: PropsWithChildren & SxProps & {variant: ListProps['variant']}) {
  const {edit, fullWidth} = useProps<ListProps>()

  return (
    <Box
      sx={{
        ...sx,
        width: fullWidth ? '100%' : undefined,
        display: 'flex',
        rowGap: edit ? 1 : 0,
        ...(variant == 'vertical'
          ? {flexDirection: 'column'}
          : {
              flexDirection: 'row',
              flexWrap: 'wrap',
              columnGap: 1,
            }),
      }}
    >
      {children}
    </Box>
  )
}

function ListActions({
  variant,
  children,
  onAddItem,
}: PropsWithChildren & {onAddItem: () => void; variant: ListProps['variant']}) {
  const {edit} = useProps<ListProps>()

  return (
    edit && (
      <Box
        sx={{
          alignSelf: 'flex-start',
          ...(variant === 'vertical' && {marginTop: 1}),
          display: 'flex',
          flexDirection: 'row',
          width: '100%',
        }}
      >
        {children}
        <Box sx={{flexGrow: 10}} />
        <Button
          color='primary'
          variant='contained'
          size='small'
          onClick={onAddItem}
        >
          add item
        </Button>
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
   * The variant of the list. The vertical variant will show items
   * in a column, the horizontal variant will show items in a wrapping row.
   */
  variant?: 'horizontal' | 'vertical'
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
  Pick<ListProps, 'variant'> & {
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
  variant = 'vertical',
  itemSize = 32,
  maxRows = 10,
  children,
  ...props
}: ListProps<Value>) {
  props = useProps(props)
  const [hover, setHover] = useState({dragged: 0, dropped: 0})
  const {value, onChange, label} = props
  const valueRef = useRef<Value[]>(value || [])
  const listRef = useRef<VListHandle>()
  valueRef.current = value || []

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
    const shuffledValue = [...(value || [])]
    if (shuffledValue.length === 0) {
      return shuffledValue
    }
    const movedValueItem = shuffledValue[hover.dragged]
    shuffledValue.splice(hover.dragged, 1)
    shuffledValue.splice(hover.dropped, 0, movedValueItem)
    return shuffledValue
  }, [hover.dragged, hover.dropped, value])

  const sortedValueRef = useRef(shuffledValue)
  sortedValueRef.current = shuffledValue
  const nItems = shuffledValue.length
  const height =
    variant === 'vertical'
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
        variant={variant === 'horizontal' ? 'vertical' : 'horizontal'}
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
    variant,
  ])

  return (
    <ContainerControl showLabel {...props}>
      <ListContainer
        variant={variant}
        sx={{marginTop: label ? (variant === 'vertical' ? 3 : 2) : 0}}
      >
        {value?.length === 0 && (
          <DisplayString
            placeholder={
              props.placeholder ||
              (props.label && `no ${props.label}`) ||
              'no items'
            }
          />
        )}
        {value && value.length > 0 && (
          <Box
            sx={{
              width: '100%',
              display: variant === 'horizontal' ? 'flex' : undefined,
            }}
          >
            <DndProvider backend={HTML5Backend} context={window}>
              {nItems > maxRows ? (
                <VList
                  style={{height: height, width: '100%'}}
                  horizontal={variant === 'horizontal'}
                  ref={listRef as React.RefObject<VListHandle>}
                >
                  {items}
                </VList>
              ) : (
                <Box
                  sx={{
                    width: '100%',
                    display: 'flex',
                    overflow: 'auto',
                    flexDirection: variant === 'horizontal' ? 'row' : 'column',
                  }}
                >
                  {items}
                </Box>
              )}
            </DndProvider>
          </Box>
        )}
        <ListActions variant={variant} onAddItem={handleAddItem}>
          {children}
        </ListActions>
      </ListContainer>
    </ContainerControl>
  )
}
