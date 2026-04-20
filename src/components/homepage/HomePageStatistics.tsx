import {
  Card,
  CardContent,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'

import {InfoModel} from '../../models/infoModels'
import {approxInteger} from '../../utils/utils'
import {StatisticsIcon} from '../misc/icons'
import {PageActions} from '../page/PageActions'

export function HomePageStatistics({
  data,
  isLoading,
}: {
  data?: InfoModel
  isLoading: boolean
}) {
  return (
    <>
      <PageActions
        icon={<StatisticsIcon color='primary' />}
        title='Deployment Statistics'
      />
      <Card>
        {isLoading ? (
          <Skeleton variant='rounded' height={100} />
        ) : (
          <CardContent sx={{px: 4}}>
            <Grid container>
              <Grid size={{xs: 4}}>
                <HomePageStatistic
                  value={data?.statistics?.n_uploads}
                  label='Projects'
                />
              </Grid>
              <Grid size={{xs: 4}}>
                <HomePageStatistic
                  value={data?.statistics?.n_entries}
                  label='Entries'
                />
              </Grid>
              <Grid size={{xs: 4}}>
                <HomePageStatistic
                  value={data?.plugin_packages?.length}
                  label='Plugin Packages'
                />
              </Grid>
            </Grid>
          </CardContent>
        )}
      </Card>
    </>
  )
}

export interface HomePageStatisticProps {
  value: number | string | undefined
  label: string
  unit?: string
}

function HomePageStatistic({value, label, unit = ''}: HomePageStatisticProps) {
  const approxValue = typeof value === 'number' ? approxInteger(value) : value

  return (
    <Stack>
      <Typography variant='h1' color='primary'>
        {approxValue ?? '?'} {unit}
      </Typography>
      <Typography color='text.secondary' variant='subtitle2'>
        {label}
      </Typography>
    </Stack>
  )
}
