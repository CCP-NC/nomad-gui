import {MRT_TableInstance} from 'material-react-table'
import {UploadResponse} from '../../models/responseModels'
import {IconButton, Tooltip} from '@mui/material'
import CodeIcon from '@mui/icons-material/Code'
import ReplayIcon from '@mui/icons-material/Replay'

interface UploadsTableToolbarActionsProps {
  table: MRT_TableInstance<UploadResponse>
}

export default function UploadsTableToolbarActions({
  table,
}: UploadsTableToolbarActionsProps) {
  const handleApiModal = () => {
    console.log(table.getSelectedRowModel())
    confirm('API Modal')
  }
  const handleReload = () => {
    confirm('Reload')
  }

  return (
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
  )
}
