import {Tooltip, TooltipProps} from '@mui/material'
import IconButton from '@mui/material/IconButton'
import {useState} from 'react'
import useMountedState from '../../hooks/useMountedState'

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
  const [isCopied, setIsCopied] = useState(false)
  const isMounted = useMountedState()

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()
    navigator.clipboard.writeText(value).then(() => {
      setIsCopied(true)
    })
  }

  const handleClose = () => {
    setTimeout(() => {
      if (isMounted()) {
        setIsCopied(false)
      }
    }, copiedDelay)
  }

  return (
    <Tooltip
      title={isCopied ? 'Copied!' : 'Copy to clipboard'}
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
