import DragHandleIcon from '@mui/icons-material/DragHandle'
import {Box} from '@mui/material'
import React, {PropsWithChildren, useRef} from 'react'
import {useDrag, useDrop} from 'react-dnd'

import {SxProps} from '../../utils/types'

enum ItemTypes {
  Sortable = 'Sortable',
}

const defaultSx = {
  cursor: 'move',
}

export type SortableContainerProps = {
  index: number
  withHandle: boolean
  onHover: (draggedIndex: number, droppedIndex: number) => void
  onDropped: (draggedIndex: number, droppedIndex: number) => void
  onCanceled: (draggedIndex: number) => void
  disabled: boolean
}

type Item = {
  index: number
}

export const SortableContainer = function SortableContainer(
  props: PropsWithChildren<SortableContainerProps> & SxProps,
) {
  const {
    index,
    withHandle,
    onHover,
    onCanceled,
    onDropped,
    disabled,
    children,
    sx,
  } = props
  const dragRef = useRef<HTMLDivElement>(null)
  const dropRef = useRef<HTMLDivElement>(null)

  const [, drag, preview] = useDrag(
    () => ({
      type: ItemTypes.Sortable,
      item: () => {
        return {index: index} as Item
      },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
      end: ({index: droppedIndex}, monitor) => {
        const didDrop = monitor.didDrop()
        if (!didDrop) {
          onCanceled(droppedIndex)
        } else {
          onDropped(droppedIndex, index)
        }
      },
    }),
    [index, onCanceled, onDropped],
  )

  const [{handlerId, isOver}, drop] = useDrop(
    () => ({
      accept: ItemTypes.Sortable,
      item: () => {
        return {index}
      },
      hover({index: draggedIndex}: Item) {
        onHover(draggedIndex, index)
      },
      collect(monitor) {
        return {
          handlerId: monitor.getHandlerId(),
          isOver: monitor.isOver({shallow: true}),
        }
      },
    }),
    [index, onHover],
  )

  if (disabled) {
    return children as React.ReactElement
  }

  const opacity = isOver ? 0 : 1

  if (withHandle) {
    drag(dragRef)
    drop(preview(dropRef))
  } else {
    drag(drop(dropRef))
  }

  if (withHandle) {
    return (
      <Box
        ref={dropRef}
        sx={{
          display: 'flex',
          opacity: opacity,
          alignItems: 'top',
          gap: 1,
          ...sx,
        }}
        data-handler-id={handlerId}
      >
        <Box ref={dragRef} sx={defaultSx}>
          <DragHandleIcon />
        </Box>
        {children}
      </Box>
    )
  } else {
    return (
      <Box
        ref={dropRef}
        sx={{...defaultSx, opacity, ...sx}}
        data-handler-id={handlerId}
      >
        {children}
      </Box>
    )
  }
}

export default SortableContainer
