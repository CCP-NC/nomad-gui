import {Button} from '@mui/material'
import {useQueryClient} from '@tanstack/react-query'
import {useNavigate} from '@tanstack/react-router'

import {queryKeys} from '../../api/queryKeys'
import useApi from '../../api/useApi'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

export default function CreateProjectAction() {
  const navigate = useNavigate()
  const api = useApi()
  const client = useQueryClient()
  const {showError} = useSnackbar()

  const handleClick = async () => {
    if (!api) {
      return
    }

    try {
      const result = await api.post(`uploads`)
      client.invalidateQueries({queryKey: queryKeys.projects.all})
      const data = result as ProjectResponse
      if (typeof data.upload_id === 'string') {
        navigate({to: `./${data.upload_id}`})
      }
    } catch (error) {
      showError(error)
    }
  }

  return (
    <Button variant='contained' color='primary' onClick={handleClick}>
      New Project
    </Button>
  )
}
