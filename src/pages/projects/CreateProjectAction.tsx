import {Button} from '@mui/material'
import React from 'react'

import useRoute from '../../components/routing/useRoute'
import useApi from '../../hooks/useApi'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

export default function CreateProjectAction() {
  const {navigate} = useRoute()
  const api = useApi()

  const handleClick = () => {
    if (!api) {
      return
    }

    api.post(`uploads`).then((result) => {
      const data = result as ProjectResponse
      if (typeof data.upload_id === 'string') {
        navigate({path: `./${data.upload_id}`})
      }
    })
  }

  return (
    <Button variant='contained' color='primary' onClick={handleClick}>
      New Project
    </Button>
  )
}
