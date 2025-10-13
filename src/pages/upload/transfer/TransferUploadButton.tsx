import {Button} from '@mui/material'
import {useState} from 'react'

import {TransferIcon} from '../../../components/misc/icons'
import useRouteData from '../../../components/routing/useRouteData'
import uploadRoute from '../uploadRoute'
import TransferUploadDialog from './TransferUploadDialog'

const TransferUploadButton = () => {
  const upload = useRouteData(uploadRoute)
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <TransferUploadDialog open={isOpen} setOpen={setIsOpen} />

      <Button
        variant='outlined'
        disabled={!upload.published}
        onClick={() => setIsOpen(true)}
        startIcon={<TransferIcon />}
      >
        Transfer Project
      </Button>
    </>
  )
}

export default TransferUploadButton
