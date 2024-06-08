import {Tooltip} from '@mui/material'
import IconButton from '@mui/material/IconButton'
import {useMemo, useState} from 'react'

import {Clipboard} from '../../icons'
import FormatProps from '../formats/FormatProps'
import useProps from './useProps'

type CopyToClipboardProps<Value = unknown> = {
  createClipboardValue?: (value?: Value) => string
}

/**
 * An layout action that allows users to copy a value to the clipboard.
 */
export default function CopyToClipboard<Value = unknown>({
  createClipboardValue,
}: CopyToClipboardProps<Value>) {
  const {value} = useProps<FormatProps<Value>>({})
  const [isCopied, setIsCopied] = useState(false)
  const stringValue = useMemo(() => {
    if (!value) {
      return ''
    } else if (createClipboardValue) {
      return createClipboardValue(value)
    } else {
      return value.toString()
    }
  }, [value, createClipboardValue])

  const handleClick = () => {
    const clipboardValue = stringValue
    navigator.clipboard.writeText(clipboardValue).then(() => {
      setIsCopied(true)
    })
  }

  const handleMouseLeave = () => {
    setTimeout(() => setIsCopied(false), 200)
  }

  return (
    <Tooltip
      title={isCopied ? 'Copied!' : 'Copy to clipboard'}
      onClose={handleMouseLeave}
    >
      <IconButton onClick={handleClick} size='small'>
        <Clipboard />
      </IconButton>
    </Tooltip>
  )
}
