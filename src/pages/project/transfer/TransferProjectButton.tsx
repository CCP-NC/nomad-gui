import {Button, Tooltip} from '@mui/material'
import {useState} from 'react'

import {TransferIcon} from '../../../components/misc/icons'
import {UploadResponse as ProjectResponse} from '../../../models/graphResponseModels'
import TransferProjectDialog from './TransferProjectDialog'

export type TransferProjectButtonProps = {
  project: ProjectResponse
}

const TransferProjectButton = ({project}: TransferProjectButtonProps) => {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <TransferProjectDialog
        project={project}
        open={isOpen}
        setOpen={setIsOpen}
      />

      <Tooltip
        title={project.published ? '' : 'Publish the project before transferring it.'}
      >
        <span>
          <Button
            variant='outlined'
            disabled={!project.published}
            onClick={() => setIsOpen(true)}
            startIcon={<TransferIcon />}
          >
            Transfer Project
          </Button>
        </span>
      </Tooltip>
    </>
  )
}

export default TransferProjectButton
