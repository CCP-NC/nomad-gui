import {ContentPaste} from '@mui/icons-material'
import {Tooltip, TooltipProps} from '@mui/material'
import IconButton from '@mui/material/IconButton'
import React, {useState} from 'react'

import {SxProps} from '../../../../utils/types'
import useValue from '../../Value/useValue'

type CopyToClipboardProps = {
  /**
   * A function to customize and modify the raw value gotten from Value Component
   */
  getCopyToClipboard?: (value?: string) => string
  /**
   * An event to alert the parent component fired when the value is copied
   */
  onCopied?: (copiedValue?: string) => void
} & Pick<TooltipProps, 'enterDelay'> &
  SxProps

/**
 * An action to copy the content to clipboard.
 * This component can only be used within the Value context.
 */
const CopyToClipboard = function CopyToClipboard({
  getCopyToClipboard,
  onCopied,
  sx,
  ...tooltipProps
}: CopyToClipboardProps) {
  const {value} = useValue()
  const [isCopied, setIsCopied] = useState(false)

  const handleCopyToClipboard = (e: React.MouseEvent) => {
    const copiedValue = getCopyToClipboard
      ? getCopyToClipboard(value as string)
      : value
    navigator.clipboard.writeText(copiedValue as string).then(() => {
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 1500)
      if (onCopied) {
        onCopied(copiedValue as string)
      }
    })
    e.stopPropagation()
  }

  return (
    <Tooltip
      title={isCopied ? 'Copied!' : 'Copy to clipboard'}
      {...tooltipProps}
    >
      <IconButton onClick={handleCopyToClipboard} size='small' sx={sx}>
        <ContentPaste fontSize='small' />
      </IconButton>
    </Tooltip>
  )
}

export default CopyToClipboard
