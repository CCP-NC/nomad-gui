import {Button, ButtonProps} from '@mui/material'
import {memo} from 'react'

import {useCreateEntryDialog} from './useCreateEntryDialog'

interface CreateEntryButtonProps extends ButtonProps {
  projectId: string
  path?: string
}

const CreateEntryButton = memo(function CreateEntryButton({
  projectId,
  path,
  ...buttonProps
}: CreateEntryButtonProps) {
  const {open, dialog} = useCreateEntryDialog({projectId, path})
  return (
    <>
      <Button variant='contained' onClick={open} {...buttonProps}>
        New entry
      </Button>
      {dialog}
    </>
  )
})

export default CreateEntryButton
