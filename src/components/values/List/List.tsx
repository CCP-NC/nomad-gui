import {Box, Typography} from '@mui/material'
import {range} from 'lodash'
import React, {PropsWithChildren, useState} from 'react'
import {DndProvider} from 'react-dnd'
import {HTML5Backend} from 'react-dnd-html5-backend'

import {SxProps} from '../../../utils/types'
import SortableContainer from '../../DragDrop/SortableContainer'
import useField, {fieldContext} from '../Field/useField'
import Value from '../Value/Value'
import {SimpleValueType, ValueType} from '../utils'
import Pagination from './Pagination'

export type ListControlProps = {
  /**
   * The size of pagination
   */
  pageSize?: number
  /**
   * A control could be customized with an additional Icon Button.
   */
  action?: React.ReactNode
}

/**
 * A control designed to display a list of values in various ways, such as plain text, numbers, date-time, or monospace IDs.
 * It allows you to customize the display of a list of values based on your specific requirements and add additional actions
 * to it. It can be configured to display its content differently based on its children.
 */
const List = function List({
  children,
  pageSize = 10,
  sx,
}: PropsWithChildren<ListControlProps> & SxProps) {
  const {onChange, ...fieldProps} = useField()
  const {value, editable, fullWidth} = fieldProps
  const [nShownTop, setNShownTop] = useState(0)
  const nBottom = 0
  const originalData = value as ValueType[]
  const [data, setData] = useState(originalData)

  if (!data || data?.length === 0) {
    return <Typography sx={{fontStyle: 'italic'}}>No values</Typography>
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

  return (
    <DndProvider backend={HTML5Backend}>
      <Box>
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
              <fieldContext.Provider
                value={{
                  ...fieldProps,
                  ...{
                    onChange: (value) =>
                      handleChange(value as ValueType, index),
                  },
                }}
              >
                <Value
                  value={value as SimpleValueType}
                  fullWidth={fullWidth}
                  sx={sx}
                >
                  {children}
                </Value>
              </fieldContext.Provider>
            </SortableContainer>
          ))}
        <Pagination
          showMore={topEnd < data?.length}
          showLess={nShownTop > 0}
          onMore={() =>
            setNShownTop((x) => Math.min(bottomStart, x + pageSize))
          }
          onLess={() => setNShownTop((x) => Math.max(0, x - pageSize))}
          variant='down'
        />
      </Box>
    </DndProvider>
  )
}

List.defaultProps = {
  nTop: 5,
  pageSize: 5,
}

export default List
