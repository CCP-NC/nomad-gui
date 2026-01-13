import {Button} from '@mui/material'
import {useQueryClient} from '@tanstack/react-query'
import {useNavigate} from '@tanstack/react-router'

import useApi from '../../api/useApi'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

export default function CreateProjectAction() {
  const navigate = useNavigate()
  const api = useApi()
  const client = useQueryClient()

  const handleClick = () => {
    if (!api) {
      return
    }

    api.post(`uploads`).then((result) => {
      client.invalidateQueries({queryKey: ['projects']})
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
