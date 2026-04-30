import {TooltipProps} from '@mui/material'
import {useMemo} from 'react'

import CopyToClipboard from '../../misc/CopyToClipboard'
import PrimitiveProps from '../primitives/PrimitiveProps'
import useProps from '../utils/useProps'
import Action, {ActionProps, DynamicActionProps} from './Action'

export type CopyToClipboardActionProps<Value = unknown> = {
  createClipboardValue?: (value?: Value) => string
  tooltipProps?: Partial<TooltipProps>
  copiedDelay?: number
} & PrimitiveProps<Value> &
  ActionProps

export type DynamicCopyToClipboardActionProps = DynamicActionProps &
  Pick<CopyToClipboardActionProps, 'copiedDelay'>

/**
 * Action button for the values system that copies the current value (resolved
 * from context) to the clipboard. Composes the standalone misc
 * `CopyToClipboard` and adds the hover-driven `Action` wrapper plus the
 * values-specific `createClipboardValue` hook.
 */
export default function CopyToClipboardAction<Value = unknown>({
  createClipboardValue,
  tooltipProps,
  copiedDelay,
  visibleOnHover,
  ...primitiveProps
}: CopyToClipboardActionProps<Value>) {
  const {value} = useProps<PrimitiveProps<Value>>(primitiveProps)
  const clipboardValue = useMemo(() => {
    if (!value) {
      return ''
    } else if (createClipboardValue) {
      return createClipboardValue(value)
    } else {
      return value.toString()
    }
  }, [value, createClipboardValue])

  return (
    <Action visibleOnHover={visibleOnHover}>
      <CopyToClipboard
        value={clipboardValue}
        tooltipProps={tooltipProps}
        copiedDelay={copiedDelay}
      />
    </Action>
  )
}
