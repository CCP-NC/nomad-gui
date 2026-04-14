import {
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  Stack,
  Typography,
} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import React from 'react'

import {
  getActionInstanceQuery,
  getActionInstanceRefetchInterval,
} from '../../api/queries'
import useApi from '../../api/useApi'
import ActionUserInputBanner from '../../components/actions/ActionUserInputBanner'
import JsonDataViewer, {
  type JsonObject,
} from '../../components/fileviewer/JsonDataViewer'
import ProcessStatus from '../../components/misc/ProcessStatus'
import {ActionResponse} from '../../hooks/useActions'
import {Route as actionInstanceRoute} from '../../routes/actions/$instanceId'

type MetadataRowProps = {
  label: string
  value: React.ReactNode
}

function MetadataRow({label, value}: MetadataRowProps) {
  return (
    <Stack direction='row' alignItems='center' spacing={2}>
      <Typography variant='h6' sx={{fontWeight: 700, minWidth: 180}}>
        {label}
      </Typography>
      <Typography variant='body1'>{value}</Typography>
    </Stack>
  )
}

function ActionInstanceData(props: ActionResponse) {
  const {
    action_id,
    action_instance_id,
    status,
    created_at,
    updated_at,
    input_data,
    results,
    signal_input_requests,
  } = props
  const createdAt = new Date(created_at).toLocaleString()
  const updatedAt = new Date(updated_at).toLocaleString()

  return (
    <Grid container spacing={3}>
      {signal_input_requests?.length > 0 && (
        <Grid size={{xs: 12, lg: 12}}>
          <ActionUserInputBanner
            actionId={action_id}
            actionInstanceId={action_instance_id}
            requests={signal_input_requests}
          />
        </Grid>
      )}

      <Grid size={{xs: 12, lg: 12}}>
        <Card sx={{borderRadius: 2}}>
          <CardHeader title='General Information' />
          <Divider />
          <CardContent>
            <Stack spacing={2.5}>
              <MetadataRow label='Action Id:' value={action_id} />
              <MetadataRow
                label='Action Instance Id:'
                value={action_instance_id}
              />
              <Stack direction='row' alignItems='center' spacing={2}>
                <Typography variant='h6' sx={{fontWeight: 700, minWidth: 180}}>
                  Status:
                </Typography>
                <ProcessStatus entity={{process_status: status}} />
              </Stack>
              <MetadataRow label='Created At:' value={createdAt} />
              <MetadataRow label='Updated At:' value={updatedAt} />
            </Stack>
          </CardContent>
        </Card>
      </Grid>

      {results && (
        <Grid size={{xs: 12, lg: 12}}>
          <JsonDataViewer data={results as JsonObject} title='Results' />
        </Grid>
      )}

      {input_data && (
        <Grid size={{xs: 12, lg: 12}}>
          <JsonDataViewer data={input_data as JsonObject} title='Input Data' />
        </Grid>
      )}
    </Grid>
  )
}

export default function ActionInstanceOverview() {
  const api = useApi()
  const {instanceId} = actionInstanceRoute.useParams()
  const {data} = useSuspenseQuery({
    ...getActionInstanceQuery(api!, instanceId),
    refetchInterval: (query) =>
      getActionInstanceRefetchInterval(
        (query.state.data as ActionResponse | undefined)?.status,
      ),
  })

  return <ActionInstanceData {...data} />
}
