import {Button} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'

import useApi from '../../hooks/useApi'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

export default function CreateProjectAction() {
  const navigate = useNavigate()
  const api = useApi()

  const handleClick = () => {
    if (!api) {
      return
    }

    api.post(`uploads`).then((result) => {
      const data = result as ProjectResponse
      if (typeof data.upload_id === 'string') {
        navigate({to: `./${data.upload_id}`})
      }
    })
  }

  return (
    <Button variant='contained' color='primary' onClick={handleClick}>
      New Project
    </Button>
  )
}
