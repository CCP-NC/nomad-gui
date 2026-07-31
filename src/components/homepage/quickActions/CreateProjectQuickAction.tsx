import {useCreateProjectDialog} from '../../../pages/projects/useCreateProjectDialog'
import {AddIcon} from '../../misc/icons'
import QuickActionCard from './QuickActionCard'

export default function CreateProjectQuickAction() {
  const {open, dialog, isProcessing, isPending} = useCreateProjectDialog()
  const isBusy = isProcessing || isPending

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
