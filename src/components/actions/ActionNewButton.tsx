import {Button} from '@mui/material'

import useRoute from '../routing/useRoute'

function ActionNewButton() {
  const {navigate} = useRoute()

  const handleCreate = () => {
    navigate({path: 'new'})
  }

  return (
    <Button variant='contained' color='primary' onClick={handleCreate}>
      New action
    </Button>
  )
}

export default ActionNewButton
