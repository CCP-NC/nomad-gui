import {Tooltip} from '@mui/material'
import {ReactNode, forwardRef, useImperativeHandle, useState} from 'react'

export type RowTooltipHandle = {
  /** Shows the tooltip centered below the given row. */
  show: (rowElement: HTMLElement, data: unknown) => void
  hide: () => void
}

type RowTooltipProps = {
  /** Returns the tooltip of a row, or undefined if it has none. */
  getTitle: (data: unknown) => ReactNode | undefined
}

type RowTooltipState = {
  rowElement: HTMLElement
  data: unknown
}

/**
 * A single tooltip that is shared by all rows of a table. Table rows cannot be
 * wrapped in a `Tooltip`, so it is anchored to the hovered row instead. Keeping
 * the hover state in here avoids re-rendering the whole table on hover.
 *
 * The title is resolved on every render, so the tooltip closes by itself when
 * the hovered row no longer has a tooltip.
 */
const RowTooltip = forwardRef<RowTooltipHandle, RowTooltipProps>(
  function RowTooltip({getTitle}, ref) {
    const [state, setState] = useState<RowTooltipState>()

    useImperativeHandle(
      ref,
      () => ({
        show: (rowElement, data) => setState({rowElement, data}),
        hide: () => setState(undefined),
      }),
      [],
    )

    const title = state?.rowElement.isConnected && getTitle(state.data)

    return (
      <Tooltip
        open={!!title}
        title={title || ''}
        placement='bottom'
        disableFocusListener
        disableHoverListener
        disableTouchListener
        slotProps={{popper: {anchorEl: state?.rowElement}}}
      >
        <span />
      </Tooltip>
    )
  },
)

export default RowTooltip
