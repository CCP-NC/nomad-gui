import {Button, ButtonProps} from '@mui/material'

import {useActionSchemas} from '../../hooks/useActions'
import {useRunActionDialog} from './useRunActionDialog'

interface RunActionButtonProps extends ButtonProps {
  buttonLabel?: string
  uploadId?: string
}

export default function RunActionButton({
  disabled = false,
  buttonLabel = 'Run action',
  uploadId,
  ...buttonProps
}: RunActionButtonProps) {
  const {data: schemas, isLoading} = useActionSchemas()
  const noSchemas = !schemas || schemas.length === 0
  const {open, dialog} = useRunActionDialog({uploadId})

  return (
    <>
      <Button
        variant='contained'
        disabled={disabled || isLoading || noSchemas}
        onClick={open}
        {...buttonProps}
      >
        {buttonLabel}
      </Button>
      {dialog}
    </>
  )
}
