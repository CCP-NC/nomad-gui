import {useCreateExampleProjectDialog} from '../../../pages/projects/useCreateExampleProjectDialog'
import QuickActionCard from './QuickActionCard'
import {QuickActionProps} from './useQuickActions'

export default function ExampleProjectQuickAction({
  label,
  icon,
}: QuickActionProps) {
  const {open, dialog, hasExampleProjects} = useCreateExampleProjectDialog()

  return (
    <>
      <QuickActionCard
        icon={icon}
        label={label}
        onClick={open}
        disabled={!hasExampleProjects}
      />
      {dialog}
    </>
  )
}
