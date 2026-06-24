import {
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Typography,
} from '@mui/material'

import DashboardAvatar from '../../components/dashboards/DashboardAvatar'
import DisplayString from '../../components/values/utils/DisplayString'
import {DashboardInfo} from '../../hooks/useDashboards'
import {
  DashboardConfigAction,
  DashboardOpenInNewTabAction,
  DashboardPinAction,
  DashboardViewAction,
} from './DashboardActions'

export type DashboardCardProps = {
  dashboard: DashboardInfo
  pinned?: boolean
  onPin?: () => void
}

const DESCRIPTION_LINES = 4

export default function DashboardCard({
  dashboard,
  pinned,
  onPin,
}: DashboardCardProps) {
  const description = dashboard.description ?? ''

  return (
    <Card
      variant='outlined'
      sx={{
        height: 220,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <CardHeader
        avatar={
          <DashboardAvatar
            iconUrl={dashboard.icon}
            size={30}
            alt={dashboard.name ?? dashboard.id ?? ''}
          />
        }
        title={
          <Typography
            variant='h3'
            noWrap
            sx={{overflow: 'hidden', textOverflow: 'ellipsis'}}
          >
            {dashboard.name ?? dashboard.id}
          </Typography>
        }
        sx={{pb: 0}}
      />
      <CardContent sx={{flexGrow: 1, py: 1, overflow: 'hidden'}}>
        <DisplayString
          variant='body1'
          color='text.secondary'
          lines={DESCRIPTION_LINES}
        >
          {description}
        </DisplayString>
      </CardContent>
      <CardActions sx={{justifyContent: 'flex-end'}}>
        <DashboardPinAction pinned={pinned} onPin={onPin} />
        <DashboardConfigAction dashboard={dashboard} />
        <DashboardOpenInNewTabAction dashboard={dashboard} />
        <DashboardViewAction dashboard={dashboard} />
      </CardActions>
    </Card>
  )
}
