import {IconButton, Tooltip} from '@mui/material'
import {MRT_TableInstance} from 'material-react-table'
import {Dispatch, SetStateAction} from 'react'

import {DeleteIcon} from '../../components/misc/icons'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

interface ProjectsTableToolbarSelectActionsProps {
  table: MRT_TableInstance<ProjectResponse>
  setRowsToDelete: Dispatch<SetStateAction<ProjectResponse[]>>
  setResetRowSelection: Dispatch<SetStateAction<() => void>>
}

export default function ProjectsTableToolbarSelectActions({
  table,
  setRowsToDelete,
  setResetRowSelection,
}: ProjectsTableToolbarSelectActionsProps) {
  const handleDeleteProjects = () => {
    const selectedRows = table.getSelectedRowModel().rows.map((i) => i.original)
    setRowsToDelete(selectedRows)
    setResetRowSelection(() => table.resetRowSelection)
  }

  return (
    <>
      <Tooltip arrow title='Delete project'>
        <IconButton
          onClick={handleDeleteProjects}
          aria-label='Delete selected projects'
          color='inherit'
        >
          <DeleteIcon />
        </IconButton>
      </Tooltip>
    </>
  )
}
