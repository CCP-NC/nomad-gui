import {Tooltip, TooltipProps} from '@mui/material'
import IconButton from '@mui/material/IconButton'

import useCopyToClipboard from '../../hooks/useCopyToClipboard'
import {ClipboardIcon} from './icons'

export type CopyToClipboardProps = {
  value: string
  tooltipProps?: Partial<TooltipProps>
  copiedDelay?: number
}

export default function CopyToClipboard({
  value,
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
      title={copied ? 'Copied!' : 'Copy to clipboard'}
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
