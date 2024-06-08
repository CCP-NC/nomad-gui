import React from 'react'
import {AutoSizer, Grid, GridCellProps} from 'react-virtualized'

import {SxProps} from '../../../utils/types'
import {assert} from '../../../utils/utils'
import useProps from '../utils/useProps'
import LayoutControl from './LayoutControl'
import LayoutProps from './LayoutProps'
import Value, {ValueProps} from './Value'

export type MatrixProps<Value = unknown> = LayoutProps<Value[][]> & {
  /**
   * Determines how to render each item value. The passed props
   * can be used make render decisions. They do not have to be
   * passed to a child Value component as this can also receive
   * all props via context.
   */
  renderValue: (props: ValueProps<Value>) => React.ReactNode

  /**
   * The height of the matrix. By default the hight of a five
   * row matrix of text set numbers is calculated.
   */
  height?: number
  /**
   * The width of the matrix. With fullWidth, the matrix
   * will fill the available space.
   */
  width?: number
  /**
   * The height reserved for each row.
   */
  rowHeight?: number
  /**
   * The width reserved for each column.
   */
  columnWidth?: number
} & SxProps

/**
 * A format that allows to display a matrix of values.
 *
 * For large matrices, only a small portion of the values are
 * shown. The rest is hidden and virtualized. Use the
 * hight, width, rowHeight, and columnWidth props to control
 * the size of the matrix.
 *
 * Matrix is a readonly format and does not support editing.
 *
 * You can use [[1,2,3]] or [[1],[2],[3]] to display row or column vectors.
 */
export default function Matrix<Value = unknown>({
  renderValue,
  height,
  width,
  rowHeight,
  columnWidth,
  sx = {},
  ...layoutProps
}: MatrixProps<Value>) {
  const {value, fullWidth, helperText, label, ...valueProps} =
    useProps(layoutProps)
  const {editable, error} = valueProps

  const cellRenderer = ({columnIndex, key, rowIndex, style}: GridCellProps) => {
    const childProps = {
      ...valueProps,
      value: value[rowIndex][columnIndex],
      fullWidth: true,
    } as LayoutProps<Value>

    return (
      <div
        key={key}
        style={{...style, paddingLeft: 4, paddingRight: 4, textAlign: 'center'}}
      >
        <Value {...childProps}>{renderValue(childProps)}</Value>
      </div>
    )
  }

  assert(!editable, 'Matrix does not support editing')

  return (
    <LayoutControl
      fullWidth={fullWidth}
      helperText={helperText}
      error={error}
      label={label}
      sx={{
        borderLeft: 1,
        borderRight: 1,
        paddingX: 0.5,
        ...(fullWidth
          ? {width: '100%'}
          : {...(width !== undefined && {width: width + 8})}),
        height: height || Math.min(5 * 32, value.length * 32),
        ...sx,
      }}
    >
      <AutoSizer>
        {({height, width}) => (
          <Grid
            cellRenderer={cellRenderer}
            columnCount={value[0].length}
            columnWidth={columnWidth || 60}
            height={height}
            rowCount={value.length}
            rowHeight={rowHeight || 32}
            width={width}
          />
        )}
      </AutoSizer>
    </LayoutControl>
  )
}
