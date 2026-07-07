import {Button} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'

import {useCreateProject} from '../../api/mutations'

export default function CreateProjectAction() {
  const navigate = useNavigate()
  const createProject = useCreateProject()

  const handleClick = () => {
    createProject.mutate(undefined, {
      onSuccess: (result) => {
        if (typeof result.upload_id === 'string') {
          navigate({to: `./${result.upload_id}`})
        }
      },
    })
  }

  return (
    <Button variant='contained' color='primary' onClick={handleClick}>
      New Project
    </Button>
  )
}
