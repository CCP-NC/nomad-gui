import {Box, Button} from '@mui/material'
import {useState} from 'react'

import {EditOutlinedIcon, RocketLaunchIcon} from '../misc/icons'
import {PageActions} from '../page/PageActions'
import QuickActionsCustomizeDialog from './quickActions/QuickActionsCustomizeDialog'
import {useQuickActions} from './quickActions/useQuickActions'

export function HomePageQuickActions() {
  const {items, toggle, reorder} = useQuickActions()
  const [isCustomizing, setIsCustomizing] = useState(false)

  const visibleItems = items.filter((item) => item.enabled)

  return (
    <Box sx={{mb: 2}} data-tour-id='quick-actions'>
      <PageActions
        icon={<RocketLaunchIcon />}
        title='Quick Actions'
        xs={{
          right: (
            <Button
              size='small'
              startIcon={<EditOutlinedIcon fontSize='small' />}
              onClick={() => setIsCustomizing(true)}
            >
              Customise
            </Button>
          ),
        }}
      />
      {visibleItems.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          }}
        >
          {visibleItems.map((item) => (
            <Box
              key={item.descriptor.id}
              sx={{gridColumn: item.descriptor.wide ? 'span 2' : undefined}}
            >
              {item.descriptor.render({
                label: item.descriptor.label,
                icon: item.descriptor.icon,
              })}
            </Box>
          ))}
        </Box>
      )}
      <QuickActionsCustomizeDialog
        open={isCustomizing}
        onClose={() => setIsCustomizing(false)}
        items={items}
        onToggle={toggle}
        onReorder={reorder}
      />
    </Box>
  )
}

export default HomePageQuickActions
