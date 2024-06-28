import {Tooltip, TooltipProps} from '@mui/material'
import IconButton from '@mui/material/IconButton'
import {useCallback, useMemo, useState} from 'react'
import {useMountedState} from 'react-use'

import VisibleOnHover from '../../VisibleOnHover'
import {Clipboard} from '../../icons'
import PrimitiveProps, {
  DynamicPrimitiveProps,
} from '../primitives/PrimitiveProps'
import useProps from './useProps'

export type CopyToClipboardProps<Value = unknown> = {
  createClipboardValue?: (value?: Value) => string
  tooltipProps?: Partial<TooltipProps>
  copiedDelay?: number
} & PrimitiveProps<Value>

export type DynamicCopyToClipboardProps = Pick<
  CopyToClipboardProps,
  keyof DynamicPrimitiveProps<unknown> | 'copiedDelay' | 'tooltipProps'
>

/**
 * An layout action that allows users to copy a value to the clipboard.
 */
export default function CopyToClipboard<Value = unknown>({
  createClipboardValue,
  tooltipProps,
  copiedDelay = 200,
  ...primitiveProps
}: CopyToClipboardProps<Value>) {
  const {value} = useProps<PrimitiveProps<Value>>(primitiveProps)
  const [isCopied, setIsCopied] = useState(false)
  const isMounted = useMountedState()
  const clipboardValue = useMemo(() => {
    if (!value) {
      return ''
    } else if (createClipboardValue) {
      return createClipboardValue(value)
    } else {
      return value.toString()
    }
  }, [value, createClipboardValue])

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation()
      navigator.clipboard.writeText(clipboardValue).then(() => {
        setIsCopied(true)
      })
    },
    [clipboardValue],
  )

  const handleMouseLeave = useCallback(() => {
    setTimeout(() => {
      if (isMounted()) {
        setIsCopied(false)
      }
    }, copiedDelay)
  }, [copiedDelay, isMounted])

  return (
    <VisibleOnHover disabled>
      <Tooltip
        title={isCopied ? 'Copied!' : 'Copy to clipboard'}
        onClose={handleMouseLeave}
        {...tooltipProps}
      >
        <IconButton onClick={handleClick} size='small'>
          <Clipboard />
        </IconButton>
      </Tooltip>
    </VisibleOnHover>
  )
}
