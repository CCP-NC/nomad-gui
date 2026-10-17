import {useState} from 'react'

import RunActionDialog from '../../actions/RunActionDialog'
import QuickActionCard from './QuickActionCard'
import {QuickActionProps} from './useQuickActions'

export default function RunActionQuickAction({label, icon}: QuickActionProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <QuickActionCard
        icon={icon}
        label={label}
        onClick={() => setOpen(true)}
      />
      <RunActionDialog open={open} onClose={() => setOpen(false)} />
    </>
  )
}
