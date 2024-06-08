import {Box, Button, IconButton} from '@mui/material'
import React, {useCallback, useMemo, useRef, useState} from 'react'
import {DndProvider} from 'react-dnd'
import {HTML5Backend} from 'react-dnd-html5-backend'

import {Remove} from '../../icons'
import SortableItem, {SortableItemProps} from '../utils/SortableItem'
import useProps from '../utils/useProps'
import FieldFormControl from './LayoutControl'
import LayoutProps from './LayoutProps'
import Value, {ValueProps} from './Value'

type ListItemProps<Value> = {
  index: number
  onValueChange: (value: Value, index: number) => void
  onRemove?: (index: number) => void
  renderValue: (props: ValueProps<Value>) => React.ReactNode
} & ValueProps<Value> &
  SortableItemProps

function ListItem<Value>({
  index,
  onValueChange,
  onRemove,
  renderValue,
  onHover,
  onDropped,
  onCanceled,
  ...valueProps
}: ListItemProps<Value>) {
  const {editable} = valueProps
  valueProps.onChange = (value) => onValueChange(value, index)
  const valueElement = <Value {...valueProps}>{renderValue(valueProps)}</Value>
  if (editable) {
    return (
      <SortableItem
        index={index}
        onHover={onHover}
        onDropped={onDropped}
        onCanceled={onCanceled}
      >
        {valueElement}
        {editable && onRemove && (
          <IconButton size='small' onClick={() => onRemove(index)}>
            <Remove />
          </IconButton>
        )}
      </SortableItem>
    )
  } else {
    return valueElement
  }
}

const MemoizedListItem = React.memo(ListItem) as typeof ListItem

export type ListProps<Value = unknown> = LayoutProps<Value[]> & {
  /**
   * Determines how to render each item value. The passed props
   * can be used make render decisions. They do not have to be
   * passed to a child Value component as this can also receive
   * all props via context.
   */
  renderValue: (props: ValueProps<Value>) => React.ReactNode
  /**
   * Determines how to create an empty value for added list items.
   * Without this, the list will not have an add or remove item
   * functionality even when editable is true.
   */
  createEmptyValue?: () => Value
  /**
   * The variant of the list. The block variant will show items
   * in a column, the inline variant will show items in a wrapping row.
   */
  variant?: 'block' | 'inline'
}

/**
 * A value layout component that allows to show and edit
 * values that are lists of items. The items can be edited, reordered,
 * added and removed.
 */
export default function List<Value = unknown>({
  renderValue,
  createEmptyValue,
  variant = 'block',
  ...layoutProps
}: ListProps<Value>) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const {value, onChange, helperText, label, error, ...childProps} =
    useProps<LayoutProps<Value[]>>(layoutProps)
  const {editable, fullWidth} = childProps
  const [hover, setHover] = useState({dragged: 0, dropped: 0})
  const [focused, setFocused] = useState<boolean>(false)
  const valueRef = useRef<Value[]>(value || [])
  valueRef.current = value || []

  const handleChangeItemValue = useCallback(
    (changedItemValue: Value, index: number) => {
      const newValue = [...valueRef.current]
      newValue[index] = changedItemValue
      onChange?.(newValue)
    },
    [valueRef, onChange],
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

  // shuffledValue is the value that has an dragged items already reshuffled
  // before they are dropped and before onChange is called to change the
  // actual value.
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

  const handleBlur = useCallback(() => {
    setFocused(false)
  }, [setFocused])

  const handleFocus = useCallback(() => {
    setFocused(true)
  }, [setFocused])

  return (
    <FieldFormControl
      helperText={helperText}
      error={error}
      label={label}
      fullWidth={fullWidth}
      focused={focused}
      sx={{
        display: 'flex',
        ...(variant === 'block'
          ? {flexDirection: 'column', gap: 1}
          : {
              flexDirection: 'row',
              flexWrap: 'wrap',
              columnGap: 1,
              '& > div:after': {
                content: '", "',
              },
              '& > div:last-child:after': {
                content: '""',
              },
            }),
      }}
    >
      <DndProvider backend={HTML5Backend}>
        {shuffledValue?.map((value, index) => {
          const item = (
            <MemoizedListItem
              key={index}
              value={value}
              onValueChange={handleChangeItemValue}
              index={index}
              onRemove={createEmptyValue && handleRemoveItem}
              onHover={handleHover}
              onDropped={handleDropped}
              onCanceled={handleCanceled}
              onBlur={handleBlur}
              onFocus={handleFocus}
              renderValue={renderValue}
              {...childProps}
            />
          )
          if (variant === 'block') {
            return item
          } else {
            return (
              <Box
                key={index}
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  flexWrap: 'nowrap',
                  alignItems: 'baseline',
                }}
              >
                {item}
              </Box>
            )
          }
        })}
      </DndProvider>
      {editable && createEmptyValue && (
        <Box sx={{alignSelf: 'flex-start'}}>
          <Button
            color='inherit'
            variant='contained'
            size='small'
            onClick={handleAddItem}
          >
            add
          </Button>
        </Box>
      )}
    </FieldFormControl>
  )
}
