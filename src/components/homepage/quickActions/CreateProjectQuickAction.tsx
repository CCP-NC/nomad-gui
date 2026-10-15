import {useCreateProjectDialog} from '../../../pages/projects/useCreateProjectDialog'
import {AddIcon} from '../../misc/icons'
import QuickActionCard from './QuickActionCard'

export default function CreateProjectQuickAction() {
  const {open, dialog, isCreating, isPending} = useCreateProjectDialog()
  const isBusy = isCreating || isPending

  return (
    <>
      <QuickActionCard
        icon={<AddIcon />}
        label='Create Project'
        onClick={open}
        disabled={isBusy}
        progress={isBusy}
      />
      {dialog}
    </>
  )
}
