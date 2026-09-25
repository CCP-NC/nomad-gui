import {TooltipProps} from '@mui/material'
import {useMemo} from 'react'

import CopyToClipboard from '../../misc/CopyToClipboard'
import PrimitiveProps from '../primitives/PrimitiveProps'
import useProps from '../utils/useProps'
import Action, {ActionProps, DynamicActionProps} from './Action'

export type CopyToClipboardActionProps<Value = unknown> = {
  createClipboardValue?: (value?: Value) => string
  /**
   * The tooltip that describes what is copied, e.g. "Copy list as JSON".
   * Default is "Copy to clipboard".
   */
  title?: string
  tooltipProps?: Partial<TooltipProps>
  copiedDelay?: number
} & PrimitiveProps<Value> &
  ActionProps

export type DynamicCopyToClipboardActionProps = DynamicActionProps &
  Pick<CopyToClipboardActionProps, 'copiedDelay' | 'title'>

/**
 * Action button for the values system that copies the current value (resolved
 * from context) to the clipboard. Composes the standalone misc
 * `CopyToClipboard` and adds the hover-driven `Action` wrapper plus the
 * values-specific `createClipboardValue` hook. Arrays and objects, e.g. the
 * value of a `List` or `Matrix`, are copied as JSON.
 *
 * Primitive values should preferably use the `copyable` prop, which lets the
 * displayed value itself copy on click. Use this action where a click on the
 * value already means something else, e.g. for links, or to copy a whole
 * group of values.
 */
export default function CopyToClipboardAction<Value = unknown>({
  createClipboardValue,
  title,
  tooltipProps,
  copiedDelay,
  visibleOnHover,
  ...primitiveProps
}: CopyToClipboardActionProps<Value>) {
  const {value} = useProps<PrimitiveProps<Value>>(primitiveProps)
  const clipboardValue = useMemo(() => {
    if (value === undefined || value === null) {
      return ''
    } else if (createClipboardValue) {
      return createClipboardValue(value)
    } else if (typeof value === 'object') {
      return JSON.stringify(value)
    } else {
      return String(value)
    }
  }, [value, createClipboardValue])

  return (
    <Action visibleOnHover={visibleOnHover}>
      <CopyToClipboard
        value={clipboardValue}
        title={title}
        tooltipProps={tooltipProps}
        copiedDelay={copiedDelay}
      />
    </Action>
  )
}
