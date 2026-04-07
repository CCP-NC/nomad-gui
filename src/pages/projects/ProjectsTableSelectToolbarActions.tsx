import {IconButton, Tooltip} from '@mui/material'
import {MRT_TableInstance} from 'material-react-table'
import {Dispatch, SetStateAction} from 'react'

import {DeleteIcon, ShareIcon} from '../../components/misc/icons'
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
  const handleShareProjects = () => {
    confirm('Are you sure you want to share the selected projects?')
  }

  return (
    <>
      <Tooltip arrow title='Delete project'>
        <IconButton onClick={handleDeleteProjects} color='inherit'>
          <DeleteIcon />
        </IconButton>
      </Tooltip>
      <Tooltip arrow title='Share project'>
        <IconButton onClick={handleShareProjects} color='inherit'>
          <ShareIcon />
        </IconButton>
      </Tooltip>
    </>
  )
}
