import {Box, Pagination} from '@mui/material'
import {get, set} from 'lodash'
import React, {useLayoutEffect, useRef, useState} from 'react'
import AutoSizer, {Size} from 'react-virtualized-auto-sizer'
import {FixedSizeGrid, GridChildComponentProps} from 'react-window'

import {SxProps} from '../../../utils/types'
import Control from '../../Control'
import {ValueProps} from '../Value'
import useProps, {propsContext} from '../utils/useProps'
import {ValueType} from '../utils/utils'
import {LayoutProps} from './layout'

export type Tensor = (string | number)[] | Tensor[]
export type TensorIndex = number[]

function dimension(data: Tensor): TensorIndex {
  if (!Array.isArray(data)) return []
  const subDimensionSizes = Array.isArray(data[0]) ? dimension(data[0]) : []
  return [data.length, ...subDimensionSizes]
}

type MatrixControlProps = {
  renderValue: (
    props: ValueProps & SxProps,
    index: TensorIndex,
  ) => React.ReactNode
  actions?: (props: object) => React.ReactNode[]
  /**
   * To print the matrix transpose. Note that it just transposes the last shown two dimensions in the viewport.
   */
  transpose?: boolean
  /**
   * To display the matrix in a grid view
   */
  grid?: boolean
  /**
   * Maximum height of the matrix
   */
  maxHeight?: number
}

type MatrixProps = LayoutProps & MatrixControlProps & SxProps

/**
 * A component to display n-dimensional Tensors, Matrices, and Vectors.
 */
export default function Matrix(props: MatrixProps) {
  const {
    onChange,
    value,
    renderValue,
    transpose,
    grid,
    maxHeight,
    ...fieldProps
  } = useProps<MatrixProps>(props)
  const rootRef = useRef<HTMLDivElement>(null)
  const matrixRef = useRef<HTMLDivElement>(null)
  const data = value as Tensor
  const originalShape = dimension(data)

  let tensor: Tensor = data
  if (originalShape.length == 1) {
    tensor = [[data as (string | number)[]]]
  } else if (originalShape.length == 2) {
    tensor = [data as (string | number)[][]]
  }

  const shape = dimension(tensor)
  const [pages, setPages] = useState<TensorIndex>(
    new Array(Math.max(0, shape.length - 2)).fill(0),
  )
  const pageLengths = shape.slice(0, -2)
  const values = get(tensor, pages)

  const columnWidth = useRef<number>(92)
  const rowHeight = 24
  const rowCount = transpose ? values.length : values[0].length
  const columnCount = transpose ? values[0].length : values.length

  const height = Math.min(maxHeight || 300, (rowCount - 1) * rowHeight + 30)

  useLayoutEffect(() => {
    if (matrixRef.current && rootRef.current) {
      matrixRef.current.style.width = '100%'
      columnWidth.current = Math.max(
        48,
        (rootRef.current.clientWidth - 10) / columnCount,
      )
    }
  }, [columnCount])

  const handleChange = (value: ValueType, index: TensorIndex) => {
    if (onChange) {
      onChange(set(data, index, value))
    }
  }

  let cell = function cell({
    columnIndex,
    rowIndex,
    style,
  }: GridChildComponentProps) {
    const tensorItemIndex = [
      ...originalShape.slice(0, -2),
      columnIndex,
      rowIndex,
    ]
    return (
      <Box sx={{border: grid ? 1 : 0, ...style}}>
        <Box sx={{margin: 0.5}}>
          <propsContext.Provider
            value={{
              ...fieldProps,
              value: values[columnIndex][rowIndex],
              onChange: (value: ValueType) =>
                handleChange(value, tensorItemIndex),
              label: undefined,
            }}
          >
            {renderValue({...props}, tensorItemIndex)}
          </propsContext.Provider>
        </Box>
      </Box>
    )
  }

  if (transpose) {
    cell = function cell({
      columnIndex,
      rowIndex,
      style,
    }: GridChildComponentProps) {
      const tensorItemIndex = [
        ...originalShape.slice(0, -2),
        rowIndex,
        columnIndex,
      ]
      return (
        <Box sx={{border: grid ? 1 : 0, ...style}}>
          <Box sx={{margin: 0.5}}>
            <propsContext.Provider
              value={{
                ...fieldProps,
                value: values[columnIndex][rowIndex],
                onChange: (value: ValueType) =>
                  handleChange(value, tensorItemIndex),
                label: undefined,
              }}
            >
              {renderValue({...props}, tensorItemIndex)}
            </propsContext.Provider>
          </Box>
        </Box>
      )
    }
  }

  const virtualize = function virtualize(size: Size) {
    const {width} = size
    return (
      <FixedSizeGrid
        columnCount={columnCount}
        columnWidth={columnWidth.current}
        height={height}
        rowCount={rowCount}
        rowHeight={rowHeight}
        width={width || 0}
      >
        {cell}
      </FixedSizeGrid>
    )
  }

  return (
    <Control>
      <Box sx={{height: 'inherit', width: 'inherit'}}>
        <Box
          ref={rootRef}
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'stretch',
            justifyContent: 'center',
          }}
        >
          {!grid && (
            <div
              style={{
                height: height,
                width: 1,
                border: 'solid 2px black',
                borderRight: 'none',
              }}
            >
              &nbsp;
            </div>
          )}
          <Box ref={matrixRef} sx={{height: height, width: '100%'}}>
            <AutoSizer>{virtualize}</AutoSizer>
          </Box>
          {!grid && (
            <div
              style={{
                height: height,
                width: 1,
                border: 'solid 2px black',
                borderLeft: 'none',
              }}
            >
              &nbsp;
            </div>
          )}
        </Box>
        {!(pages?.length == 1 && pageLengths[0] == 1) &&
          pages.map((page, index) => (
            <Box key={index} display={'flex'} justifyContent={'center'}>
              <Pagination
                count={pageLengths[index]}
                showFirstButton
                showLastButton
                onChange={(event: React.ChangeEvent<unknown>, page: number) => {
                  setPages([
                    ...pages.slice(0, index),
                    page - 1,
                    ...pages.slice(index + 1),
                  ])
                }}
              />
            </Box>
          ))}
      </Box>
    </Control>
  )
}
