import {Box, Button, IconButton} from '@mui/material'
import React, {
  PropsWithChildren,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react'
import {DndProvider} from 'react-dnd'
import {HTML5Backend} from 'react-dnd-html5-backend'

import {assert} from '../../../utils/utils'
import VisibleOnHover from '../../VisibleOnHover'
import {Remove} from '../../icons'
import * as units from '../../units/units'
import PrimitiveProps from '../primitives/PrimitiveProps'
import PropsProvider from '../utils/PropsProvider'
import SortableItem, {SortableItemProps} from '../utils/SortableItem'
import useControlledProps from '../utils/useControlledProps'
import {propsContext} from '../utils/useProps'
import ContainerControl from './ContainerControl'
import ContainerProps, {DynamicContainerProps} from './ContainerProps'
import Value from './Value'

type ListItemProps<Value> = {
  index: number
  onValueChange: (value: Value, index: number) => void
  onRemove?: (index: number) => void
  renderValue: (props: PrimitiveProps<Value>) => React.ReactNode
} & PrimitiveProps<Value> &
  SortableItemProps

function ListItem<Value>({
  index,
  onValueChange,
  onRemove,
  renderValue,
  onHover,
  onDropped,
  onCanceled,
  ...primitiveProps
}: ListItemProps<Value>) {
  const {editable} = primitiveProps
  primitiveProps.onChange = (value) => onValueChange(value, index)
  if (editable) {
    return (
      <propsContext.Provider value={primitiveProps}>
        <Value>
          <SortableItem
            index={index}
            onHover={onHover}
            onDropped={onDropped}
            onCanceled={onCanceled}
          >
            {renderValue(primitiveProps)}
            {editable && onRemove && (
              <VisibleOnHover>
                <IconButton size='small' onClick={() => onRemove(index)}>
                  <Remove />
                </IconButton>
              </VisibleOnHover>
            )}
          </SortableItem>
        </Value>
      </propsContext.Provider>
    )
  }
  return (
    <propsContext.Provider value={primitiveProps}>
      <Value>{renderValue(primitiveProps)}</Value>
    </propsContext.Provider>
  )
}

const MemoizedListItem = React.memo(ListItem) as typeof ListItem

export type ListProps<Value = unknown> = ContainerProps<Value[], Value> & {
  /**
   * Determines how to render each item value.
   */
  renderValue: (props: PrimitiveProps<Value>) => React.ReactNode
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
} & PropsWithChildren

export type DynamicListProps = Pick<
  ListProps,
  keyof DynamicContainerProps | 'variant'
>

/**
 * A value container that allows to display and edit
 * values that are lists of items. The items can be edited, reordered,
 * added and removed.
 */
export default function List<Value = unknown>({
  createEmptyValue,
  renderValue,
  variant = 'block',
  children,
  ...containerProps
}: ListProps<Value>) {
  const {
    value,
    onChange,
    helperText,
    label,
    adornments,
    error,
    onError,
    onBlur,
    onFocus,
    onDisplayUnitChange,
    displayUnitLocked = true,
    onDisplayUnitLockedChange,
    ...primitiveProps
  } = useControlledProps(containerProps)
  const {editable, fullWidth, unit, displayUnit} = primitiveProps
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

  const handleDisplayUnitChange = useCallback(
    (changedDisplayUnit: string) => {
      assert(value !== undefined, 'value must be defined')
      assert(unit !== undefined, 'unit must be defined')
      assert(displayUnit !== undefined, 'displayUnit must be defined')

      onDisplayUnitChange?.(changedDisplayUnit)
      if (!displayUnitLocked) {
        onChange?.(
          value.map(
            (value) =>
              units
                .unit(
                  units
                    .unit(value as number, unit)
                    .to(displayUnit)
                    .toNumber(),
                  changedDisplayUnit,
                )
                .to(unit)
                .toNumber() as Value,
          ),
        )
      }
    },
    [
      unit,
      displayUnitLocked,
      value,
      onChange,
      displayUnit,
      onDisplayUnitChange,
    ],
  )

  return (
    <ContainerControl
      helperText={helperText}
      error={error}
      label={label}
      adornments={adornments}
      fullWidth={fullWidth}
      focused={focused}
      unit={unit}
      displayUnit={displayUnit}
      displayUnitLocked={displayUnitLocked}
      sx={{
        display: 'flex',
        ...(variant === 'block'
          ? {flexDirection: 'column'}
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
              value={value as Value}
              onValueChange={handleChangeItemValue}
              index={index}
              onRemove={handleRemoveItem}
              onHover={handleHover}
              onDropped={handleDropped}
              onCanceled={handleCanceled}
              onBlur={handleBlur}
              onFocus={handleFocus}
              displayUnitLocked={true}
              renderValue={renderValue}
              {...primitiveProps}
            />
          )
          assert(
            variant === 'block' || variant === 'inline',
            'variant must be "block" or "inline"',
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
      <PropsProvider
        propagate
        onBlur={handleBlur}
        onFocus={handleFocus}
        onDisplayUnitLockedChange={onDisplayUnitLockedChange}
        onDisplayUnitChange={handleDisplayUnitChange}
        onError={onError}
      >
        {editable && (
          <Box
            sx={{
              alignSelf: 'flex-start',
              ...(variant === 'block' && {marginTop: 1}),
              display: 'flex',
              flexDirection: 'row',
              width: '100%',
            }}
          >
            <Button
              color='inherit'
              variant='contained'
              size='small'
              onClick={handleAddItem}
            >
              add
            </Button>
            <Box sx={{flexGrow: 10}} />

            {children}
          </Box>
        )}
      </PropsProvider>
    </ContainerControl>
  )
}
