import {Button, Tooltip} from '@mui/material'
import {useCallback} from 'react'

import {ValueFormControl} from '../containers/ContainerControl'
import {ControlProps} from '../containers/ContainerProps'
import useProps from '../utils/useProps'
import PrimitiveProps, {DynamicPrimitiveProps} from './PrimitiveProps'

export type ActionButtonProps = PrimitiveProps<boolean | undefined> & {
  /**
   * Optional text shown on the action button.
   */
  buttonLabel?: string
  /**
   * Optional helper text shown as a tooltip when hovering the button.
   */
  helpDescription?: string
}

export type DynamicActionButtonProps = DynamicPrimitiveProps &
  Pick<ActionButtonProps, 'buttonLabel' | 'helpDescription'>

/**
 * Renders an action trigger button used by ActionEditQuantity.
 *
 * Clicking the button sets the value to true and keeps it disabled afterwards.
 */
export default function ActionButton(props: ActionButtonProps) {
  const {
    value,
    onChange,
    helpDescription,
    buttonLabel,
    editable,
    label,
    edit,
    fullWidth,
    onBlur,
    onFocus,
    error,
    helperText,
  } = useProps<ActionButtonProps & ControlProps>(props)

  const showEdit = edit === undefined ? editable : edit
  const disabled = !showEdit || Boolean(value)

  const handleClick = useCallback(() => {
    if (disabled) return
    onChange?.(true)
  }, [disabled, onChange])

  const button = (
    <Button variant='outlined' onClick={handleClick} disabled={disabled}>
      {buttonLabel || label || 'Run Action'}
    </Button>
  )
  const content = helpDescription ? (
    <Tooltip title={helpDescription}>
      <span>{button}</span>
    </Tooltip>
  ) : (
    button
  )

  return (
    <ValueFormControl
      variant='standard'
      hiddenLabel
      fullWidth={fullWidth}
      error={error}
      helperText={helperText}
      onBlur={onBlur}
      onFocus={onFocus}
      edit={showEdit}
    >
      {content}
    </ValueFormControl>
  )
}
