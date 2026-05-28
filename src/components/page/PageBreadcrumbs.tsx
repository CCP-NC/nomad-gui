import {Box, Button} from '@mui/material'
import {Theme} from '@mui/material'

import {MenuIcon} from '../misc/icons'
import {NotificationsMenu} from '../notifications/NotificationsMenu'
import Breadcrumbs from '../routing/Breadcrumbs'
import PageContainer from './PageContainer'

type PageBreadcrumbsProps = {
  maxWidth: string | number
  showNavigation?: boolean
  onOpenNavigation?: () => void
}

export default function PageBreadcrumbs({
  maxWidth,
  showNavigation,
  onOpenNavigation,
}: PageBreadcrumbsProps) {
  return (
    <Box
      sx={(theme: Theme) => ({
        borderBottom: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
      })}
    >
      <PageContainer maxWidth={maxWidth}>
        <Box
          sx={(theme: Theme) => ({
            display: 'flex',
            flexDirection: 'row',
            gap: theme.spacing(2),
            py: theme.spacing(0.75),
            alignItems: 'center',
            '&>.MuiIconButton-root:first-of-type': {
              marginLeft: '-6px',
            },
          })}
        >
          {showNavigation && (
            <Button
              data-testid='navigation-button'
              color='primary'
              size='small'
              variant='outlined'
              onClick={onOpenNavigation}
            >
              <MenuIcon sx={{height: '28px', width: '16px'}} />
            </Button>
          )}
          <Box sx={{flexGrow: 1, minWidth: 0}}>
            <Breadcrumbs />
          </Box>
          <span data-tour-id='notifications'>
            <NotificationsMenu />
          </span>
        </Box>
      </PageContainer>
    </Box>
  )
}
