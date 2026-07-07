import {useNavigate} from '@tanstack/react-router'

import {useCreateProject} from '../../../api/mutations'
import {AddIcon} from '../../misc/icons'
import QuickActionCard from './QuickActionCard'

export default function CreateProjectQuickAction() {
  const navigate = useNavigate()
  const createProject = useCreateProject()

  const handleClick = () => {
    if (createProject.isPending) return
    createProject.mutate(undefined, {
      onSuccess: (result) => {
        if (typeof result.upload_id === 'string') {
          navigate({to: `/projects/${result.upload_id}`})
        }
      },
    })
  }

  return (
    <QuickActionCard
      icon={<AddIcon />}
      label='Create Project'
      onClick={handleClick}
      disabled={createProject.isPending}
      progress={createProject.isPending ? true : undefined}
    />
  )
}
