import {Tooltip, TooltipProps} from '@mui/material'
import IconButton from '@mui/material/IconButton'

import useCopyToClipboard from '../../hooks/useCopyToClipboard'
import {ClipboardIcon} from './icons'

export type CopyToClipboardProps = {
  value: string
  /**
   * The tooltip that describes what is copied. Default is "Copy to clipboard".
   */
  title?: string
  tooltipProps?: Partial<TooltipProps>
  copiedDelay?: number
}

export default function CopyToClipboard({
  value,
  title = 'Copy to clipboard',
  tooltipProps,
  copiedDelay = 200,
}: CopyToClipboardProps) {
  const {copied, copy, reset} = useCopyToClipboard()

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()
    void copy(value)
  }

  const handleClose = () => {
    reset(copiedDelay)
  }

  return (
    <Tooltip
      title={copied ? 'Copied!' : title}
      onClose={handleClose}
      {...tooltipProps}
    >
      <IconButton
        tabIndex={-1}
        onClick={handleClick}
        size='small'
        onMouseDown={(event: React.MouseEvent<HTMLButtonElement>) =>
          event.preventDefault()
        }
      >
        <ClipboardIcon />
      </IconButton>
    </Tooltip>
  )
}
