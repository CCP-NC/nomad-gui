import {Card, CardContent, CardHeader, Grid, Stack} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'

import ActionStopButton from '../../components/actions/ActionStopButton'
import JsonViewer from '../../components/fileviewer/JsonViewer'
import Page, {PageTitle} from '../../components/page/Page'
import {ActionResponse} from '../../hooks/useActions'
import useApi from '../../hooks/useApi'
import {getActionInstanceQuery} from '../../queries/queries'
import {Route as actionInstanceRoute} from '../../routes/actions/$instanceId'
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
  const api = useApi()
  const {instanceId} = actionInstanceRoute.useParams()
  const {data} = useSuspenseQuery(getActionInstanceQuery(api!, instanceId))

  return (
    <Page>
      <Stack spacing={2} sx={{marginTop: 2}}>
        <Stack direction='row' spacing={1} alignItems='center'>
          <PageTitle>Action Instance: {instanceId}</PageTitle>
          {data && (
            <ActionStopButton instanceId={instanceId} status={data.status} />
          )}
        </Stack>
        {data && <ActionInstanceData {...data} />}
      </Stack>
    </Page>
  )
}

export default ActionInstancePage
