import {Button} from '@mui/material'
import {useState} from 'react'

import {TransferIcon} from '../../../components/misc/icons'
import useRouteData from '../../../components/routing/useRouteData'
import projectRoute from '../projectRoute'
import TransferProjectDialog from './TransferProjectDialog'

const TransferProjectButton = () => {
  const project = useRouteData(projectRoute)
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <TransferProjectDialog open={isOpen} setOpen={setIsOpen} />

      <Button
        variant='outlined'
        disabled={!project.published}
        onClick={() => setIsOpen(true)}
        startIcon={<TransferIcon />}
      >
        Transfer Project
      </Button>
    </>
  )
}

export default TransferProjectButton
