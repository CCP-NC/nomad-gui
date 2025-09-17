import {
  Alert,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Grid2 as Grid,
  Stack,
} from '@mui/material'

import ActionStopButton from '../../components/actions/ActionStopButton'
import JsonViewer from '../../components/fileviewer/JsonViewer'
import Page, {PageTitle} from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import {ActionResponse, useActionInstance} from '../../hooks/useActions'
import ActionInstanceMetadata from './ActionInstanceMetadata'

function ActionInstanceData(props: ActionResponse) {
  const {input_data, results, ...metadata} = props
  return (
    <Grid container spacing={2}>
      <Grid size={{lg: 12}}>
        <ActionInstanceMetadata metadata={metadata} />
      </Grid>

      {results && (
        <Grid size={{lg: 12}}>
          <Card>
            <CardHeader title='Results' />
            <CardContent>
              <JsonViewer value={results} />
            </CardContent>
          </Card>
        </Grid>
      )}

      {input_data && (
        <Grid size={{lg: 12}}>
          <Card>
            <CardHeader title='Input Data' />
            <CardContent>
              <JsonViewer value={input_data} />
            </CardContent>
          </Card>
        </Grid>
      )}
    </Grid>
  )
}

function ActionInstancePage() {
  const {params} = useRoute()
  const instanceId = params.instanceId as string
  const {data, isLoading, isError, error} = useActionInstance(instanceId)

  return (
    <Page>
      <Stack spacing={2} sx={{marginTop: 2}}>
        <Stack direction='row' spacing={1} alignItems='center'>
          <PageTitle>Action Instance: {instanceId}</PageTitle>
          {data && (
            <ActionStopButton instanceId={instanceId} status={data.status} />
          )}
        </Stack>
        {isLoading && <CircularProgress />}
        {isError && <Alert severity='error'>{error.message}</Alert>}
        {data && <ActionInstanceData {...data} />}
      </Stack>
    </Page>
  )
}

export default ActionInstancePage
