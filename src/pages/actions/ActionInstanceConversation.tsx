import {
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  Typography,
} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'

import {getActionInstanceOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import ActionConversationThread from '../../components/actions/ActionConversationThread'
import {Route as actionInstanceRoute} from '../../routes/actions/$instanceId'

export default function ActionInstanceConversation() {
  const api = useApi()
  const {instanceId} = actionInstanceRoute.useParams()
  const {data} = useSuspenseQuery(getActionInstanceOptions(api!, instanceId))
  const hasConversationHistory = data.signal_inputs_submitted.length > 0

  return (
    <Grid container spacing={3}>
      <Grid size={{xs: 12, lg: 12}}>
        <Card sx={{borderRadius: 2}}>
          <CardHeader title='Conversation History' />
          <Divider />
          <CardContent>
            {hasConversationHistory ? (
              <ActionConversationThread
                submitted={data.signal_inputs_submitted}
              />
            ) : (
              <Typography variant='body2' color='text.secondary'>
                No conversation history available for this action instance.
              </Typography>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )
}
