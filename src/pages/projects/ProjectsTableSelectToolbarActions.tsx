import {IconButton, Tooltip} from '@mui/material'
import {MRT_TableInstance} from 'material-react-table'

import {DeleteIcon, ShareIcon} from '../../components/misc/icons'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

interface ProjectsTableToolbarSelectActionsProps {
  table: MRT_TableInstance<ProjectResponse>
}

export default function ProjectsTableToolbarSelectActions({
  table,
}: ProjectsTableToolbarSelectActionsProps) {
  const handleDeleteProjects = () => {
    const numSelected = table.getSelectedRowModel.length
    confirm(`Are you sure you want to delete ${numSelected} projects?`)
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
