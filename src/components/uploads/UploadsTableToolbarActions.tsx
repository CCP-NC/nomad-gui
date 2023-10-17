import {MRT_TableInstance} from 'material-react-table'
import {UploadResponse} from '../../models/responseModels'
import {IconButton, Tooltip} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import CodeIcon from '@mui/icons-material/Code'
import ReplayIcon from '@mui/icons-material/Replay'
import ShareIcon from '@mui/icons-material/Share'

interface UploadsTableToolbarActionsProps {
  table: MRT_TableInstance<UploadResponse>
}

export default function UploadsTableToolbarActions({
  table,
}: UploadsTableToolbarActionsProps) {
  const handleDeleteProjects = () => {
    confirm('Are you sure you want to delete the selected projects?')
  }
  const handleShareProjects = () => {
    confirm('Are you sure you want to share the selected projects?')
  }
  const handleApiModal = () => {
    confirm('API Modal')
  }
  const handleReload = () => {
    confirm('Reload')
  }

  return (
    <>
      {table.getSelectedRowModel().flatRows.length === 0 ? (
        <>
          <Tooltip arrow title='API'>
            <IconButton onClick={handleApiModal} color='inherit'>
              <CodeIcon />
            </IconButton>
          </Tooltip>
          <Tooltip arrow title='Reload the projects'>
            <IconButton onClick={handleReload} color='inherit'>
              <ReplayIcon />
            </IconButton>
          </Tooltip>
        </>
      ) : (
        <>
          <Tooltip arrow title='Delete project'>
            <IconButton
              disabled={table.getSelectedRowModel().flatRows.length === 0}
              onClick={handleDeleteProjects}
              color='inherit'
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
          <Tooltip arrow title='Share project'>
            <IconButton
              disabled={table.getSelectedRowModel().flatRows.length === 0}
              onClick={handleShareProjects}
              color='inherit'
            >
              <ShareIcon />
            </IconButton>
          </Tooltip>

          <Tooltip arrow title='Reload the projects'>
            <IconButton onClick={handleReload} color='inherit'>
              <ReplayIcon />
            </IconButton>
          </Tooltip>
        </>
      )}
    </>
  )
}
