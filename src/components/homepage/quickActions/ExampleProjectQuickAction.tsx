import {useCreateExampleProjectDialog} from '../../../pages/projects/useCreateExampleProjectDialog'
import {DescriptionOutlinedIcon} from '../../misc/icons'
import QuickActionCard from './QuickActionCard'

export default function ExampleProjectQuickAction() {
  const {open, dialog, hasExampleProjects} = useCreateExampleProjectDialog()

  return (
    <>
      <QuickActionCard
        icon={<DescriptionOutlinedIcon />}
        label='Add Example Project'
        onClick={open}
        disabled={!hasExampleProjects}
      />
      {dialog}
    </>
  )
}
