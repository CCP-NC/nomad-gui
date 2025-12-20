import {Button} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'

function ActionNewButton() {
  const navigate = useNavigate()

  return (
    <Button
      variant='contained'
      color='primary'
      onClick={() => navigate({to: '/actions/new'})}
    >
      New action
    </Button>
  )
}

export default ActionNewButton
