import ClearIcon from '@mui/icons-material/Clear'
import {Box} from '@mui/material'
import IconButton from '@mui/material/IconButton'
import {range} from 'lodash'
import React, {PropsWithChildren, useState} from 'react'
import {DndProvider} from 'react-dnd'
import {HTML5Backend} from 'react-dnd-html5-backend'

import {SxProps} from '../../../utils/types'
import Control from '../../Control'
import SortableContainer from '../../DragDrop/SortableContainer'
import {ValueProps} from '../Value'
import useProps, {propsContext} from '../utils/useProps'
import {SimpleValueType, ValueType} from '../utils/utils'
import Pagination from './Pagination'
import {LayoutProps} from './layout'

export type ListControlProps = {
  renderValue: (props: ValueProps & SxProps, index: number) => React.ReactNode
  /**
   * The size of pagination
   */
  pageSize?: number
}

type ListProps = LayoutProps & PropsWithChildren<ListControlProps> & SxProps

/**
 * A control designed to display a list of values in various ways, such as plain text, numbers, date-time, or monospace IDs.
 * It allows you to customize the display of a list of values based on your specific requirements and add additional actions
 * to it. It can be configured to display its content differently based on its children.
 */
export default function List(props: ListProps) {
  const {error, helperText, ...itemProps} = props
  const {
    onChange,
    value,
    editable,
    renderValue,
    children,
    pageSize = 10,
    sx,
  } = useProps<ListProps>(props)

  const [nShownTop, setNShownTop] = useState(0)
  const nBottom = 0
  const originalData = value as ValueType[]
  const [data, setData] = useState(originalData)

  if (!data || data?.length === 0) {
    return null
  }

  const topEnd = Math.min(data.length, pageSize + nShownTop)
  const bottomStart = Math.max(topEnd, data.length - nBottom)

  const handleChange = (value: ValueType, index: number) => {
    if (onChange) {
      const newData = [...data]
      newData[index] = value as number | string
      onChange(newData)
    }
  }

  const handleHover = (draggedIndex: number, droppedIndex: number) => {
    const newData = [...originalData]
    const element = newData.splice(draggedIndex, 1)[0]
    newData.splice(droppedIndex, 0, element)
    setData(newData)
  }

  const handleDropped = () => {
    if (onChange) {
      onChange(data)
    }
  }

  const handleCanceled = () => {
    setData(originalData)
  }

  const handleDeleteItem = (index: number) => {
    if (onChange) {
      const newData = [...data]
      newData.splice(index, 1)
      onChange(newData)
    }
  }

  return (
    <Control actions={children} error={error} helperText={helperText}>
      <Box sx={{display: 'flex', flexDirection: 'column', gap: 1, marginY: 1}}>
        <DndProvider backend={HTML5Backend}>
          {range(0, topEnd)
            .map((index) => data[index])
            .map((value, index) => (
              <SortableContainer
                key={index}
                index={index}
                onHover={handleHover}
                onDropped={handleDropped}
                onCanceled={handleCanceled}
                withHandle
                disabled={!editable}
              >
                <propsContext.Provider
                  value={{
                    value: value as SimpleValueType,
                    onChange: (value: ValueType) => handleChange(value, index),
                    label: undefined,
                  }}
                >
                  {editable ? (
                    <Box display={'flex'}>
                      {renderValue({...itemProps, sx: sx}, index)}
                      <IconButton
                        onClick={() => handleDeleteItem(index)}
                        size='small'
                        sx={sx}
                      >
                        <ClearIcon fontSize='small' />
                      </IconButton>
                    </Box>
                  ) : (
                    renderValue({...itemProps, sx: sx}, index)
                  )}
                </propsContext.Provider>
              </SortableContainer>
            ))}
        </DndProvider>
      </Box>
      <Pagination
        showMore={topEnd < data?.length}
        showLess={nShownTop > 0}
        onMore={() => setNShownTop((x) => Math.min(bottomStart, x + pageSize))}
        onLess={() => setNShownTop((x) => Math.max(0, x - pageSize))}
        variant='down'
      />
    </Control>
  )
}
