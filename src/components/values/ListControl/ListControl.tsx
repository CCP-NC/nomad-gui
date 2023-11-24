import {Box} from '@mui/material'
import {range} from 'lodash'
import React, {PropsWithChildren, useState} from 'react'

import {SxProps} from '../../../utils/types'
import {useFieldContext} from '../Field/Field'
import Value from '../Value/Value'
import Pagination from './Pagination'

interface ListControlProps {
  /**
   * The raw data
   */
  data?: (string | number)[]
  /**
   * Initial number of shown data
   */
  nTop: number
  /**
   * The size of pagination
   */
  pageSize: number
  /**
   * The value content will fill all available horizontal space.
   */
  fullWidth?: boolean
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
const ListControl = function ListControl(
  props: PropsWithChildren<ListControlProps> & SxProps,
) {
  const {data, children, nTop, pageSize, fullWidth, sx} = props
  const {onChange} = useFieldContext()
  const [nShownTop, setNShownTop] = useState(0)
  const nBottom = 0

  if (!data || data?.length === 0) {
    return null
  }

  const topEnd = Math.min(data.length, nTop + nShownTop)
  const bottomStart = Math.max(topEnd, data.length - nBottom)

  return (
    <Box>
      {range(0, topEnd)
        .map((index) => data[index])
        .map((value, index) => (
          <Value
            key={index}
            value={value}
            fullWidth={fullWidth}
            sx={sx}
            onChange={
              onChange
                ? (value: string | undefined) => {
                    onChange(value, index)
                  }
                : undefined
            }
          >
            {children}
          </Value>
        ))}
      {nTop > 0 && (
        <Pagination
          showMore={topEnd < data?.length}
          showLess={nShownTop > 0}
          onMore={() =>
            setNShownTop((x) => Math.min(bottomStart, x + pageSize))
          }
          onLess={() => setNShownTop((x) => Math.max(0, x - pageSize))}
          variant='down'
        />
      )}
    </Box>
  )
}

ListControl.defaultProps = {
  nTop: 5,
  pageSize: 5,
}

export default ListControl
