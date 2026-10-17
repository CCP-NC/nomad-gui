import {useCreateProjectDialog} from '../../../pages/projects/useCreateProjectDialog'
import QuickActionCard from './QuickActionCard'
import {QuickActionProps} from './useQuickActions'

export default function CreateProjectQuickAction({
  label,
  icon,
}: QuickActionProps) {
  const {open, dialog, isCreating, isPending} = useCreateProjectDialog()
  const isBusy = isCreating || isPending

  return (
    <>
      <QuickActionCard
        icon={icon}
        label={label}
        onClick={open}
        disabled={isBusy}
        progress={isBusy}
      />
      {dialog}
    </>
  )
}
