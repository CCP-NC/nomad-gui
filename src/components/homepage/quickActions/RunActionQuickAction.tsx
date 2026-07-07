import {useState} from 'react'

import RunActionDialog from '../../actions/RunActionDialog'
import {PlayArrowOutlinedIcon} from '../../misc/icons'
import QuickActionCard from './QuickActionCard'

export default function RunActionQuickAction() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <QuickActionCard
        icon={<PlayArrowOutlinedIcon />}
        label='Run Action'
        onClick={() => setOpen(true)}
      />
      <RunActionDialog open={open} onClose={() => setOpen(false)} />
    </>
  )
}
