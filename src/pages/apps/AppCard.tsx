import {
  Card,
  CardActionArea,
  CardActions,
  CardContent,
  Stack,
  Typography,
} from '@mui/material'

import {AppIcon} from '../../components/misc/icons'
import useRoute from '../../components/routing/useRoute'
import {App} from '../../models/configModels'
import {AppConfigAction, AppPinAction, AppReadmeAction} from './AppActions'

export type AppProps = {
  app: App
  pinned?: boolean
  onPin?: () => void
}

export default function AppCard({app, pinned, onPin}: AppProps) {
  const {navigate} = useRoute()

  return (
    <Card>
      <CardActionArea
        onClick={() => navigate({path: app.path, search: {}})}
        sx={{
          height: 138,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'flex-start',
        }}
      >
        <CardContent>
          <Stack spacing={1}>
            <Stack alignItems='center' direction='row' spacing={1}>
              <AppIcon />
              <Typography
                variant='h3'
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                }}
              >
                {app.label}
              </Typography>
            </Stack>
            <Typography
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
              }}
              color='text.secondary'
            >
              {app.description}
            </Typography>
          </Stack>
        </CardContent>
      </CardActionArea>
      <CardActions sx={{justifyContent: 'flex-end'}}>
        <AppConfigAction app={app} />
        <AppReadmeAction app={app} />
        <AppPinAction pinned={pinned} onPin={onPin} />
      </CardActions>
    </Card>
  )
}
