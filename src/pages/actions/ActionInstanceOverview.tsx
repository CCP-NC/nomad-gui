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

import {getActionInstanceQuery} from '../../api/queries'
import useApi from '../../api/useApi'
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
  } = props
  const createdAt = new Date(created_at).toLocaleString()
  const updatedAt = new Date(updated_at).toLocaleString()

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} lg={12}>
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
        <Grid item xs={12} lg={12}>
          <Card sx={{borderRadius: 2}}>
            <CardHeader title='Results' />
            <Divider />
            <CardContent>
              <JsonDataViewer data={results as JsonObject} />
            </CardContent>
          </Card>
        </Grid>
      )}

      {input_data && (
        <Grid item xs={12} md={8} lg={7}>
          <Card sx={{borderRadius: 2}}>
            <CardHeader title='Input Data' />
            <Divider />
            <CardContent>
              <JsonDataViewer data={input_data as JsonObject} />
            </CardContent>
          </Card>
        </Grid>
      )}
    </Grid>
  )
}

export default function ActionInstanceOverview() {
  const api = useApi()
  const {instanceId} = actionInstanceRoute.useParams()
  const {data} = useSuspenseQuery(getActionInstanceQuery(api!, instanceId))

  return <ActionInstanceData {...data} />
}
