import {Box, CircularProgress, Divider, Stack, Typography} from '@mui/material'
import {useQuery} from '@tanstack/react-query'

import {
  getActionEventStreamAvailabilityOptions,
  getActionInstanceOptions,
  getActionInstanceRefetchInterval,
} from '../../api/queries'
import useApi from '../../api/useApi'
import ActionEventStreamPanel from '../../components/actions/ActionEventStreamPanel'
import ActionInstanceControls from '../../components/actions/ActionInstanceControls'
import ActionUserInputBanner from '../../components/actions/ActionUserInputBanner'
import JsonDataViewer, {
  type JsonObject,
} from '../../components/fileviewer/JsonDataViewer'
import ProcessStatus from '../../components/misc/ProcessStatus'
import PageDrawer from '../../components/page/PageDrawer'
import OpenFullPageLink from '../../components/routing/OpenFullPageLink'
import {ActionResponse} from '../../hooks/useActions'
import useRefreshProjectQueriesOnActionSuccess from '../../hooks/useRefreshProjectQueriesOnActionSuccess'

type ActionInstancePreviewDrawerProps = {
  instanceId?: string
  open: boolean
  onClose: () => void
}

type PreviewRowProps = {
  label: string
  value: React.ReactNode
}

function PreviewRow({label, value}: PreviewRowProps) {
  return (
    <>
      <Stack direction='row' spacing={2} sx={{py: 1.5}}>
        <Typography sx={{minWidth: 130, color: 'text.secondary'}}>
          {label}
        </Typography>
        <Typography sx={{wordBreak: 'break-word'}}>{value}</Typography>
      </Stack>
      <Divider />
    </>
  )
}

export default function ActionInstancePreviewDrawer({
  instanceId,
  open,
  onClose,
}: ActionInstancePreviewDrawerProps) {
  const api = useApi()
  const {data, isLoading, error} = useQuery({
    ...getActionInstanceOptions(api!, instanceId || ''),
    enabled: open && !!instanceId,
    refetchInterval: (query) =>
      getActionInstanceRefetchInterval(
        (query.state.data as ActionResponse | undefined)?.status,
      ),
  })
  const {data: streamAvailable = false} = useQuery({
    ...getActionEventStreamAvailabilityOptions(api!, instanceId || ''),
    enabled: open && !!instanceId,
  })
  const conversationTurns = data?.signal_inputs_submitted?.length ?? 0
  const hasConversationHistory = conversationTurns > 0
  const latestConversationTurn = hasConversationHistory
    ? data!.signal_inputs_submitted[conversationTurns - 1]
    : null
  const conversationLabel =
    conversationTurns === 1 ? '1 turn' : `${conversationTurns} turns`

  useRefreshProjectQueriesOnActionSuccess(data ? [data] : [], open)

  const headerActions = (
    <>
      {data && (
        <Box sx={{mr: 1}}>
          <ActionInstanceControls
            instanceId={data.action_instance_id}
            actionId={data.action_id}
            status={data.status}
            inputData={data.input_data}
          />
        </Box>
      )}
      {instanceId && <OpenFullPageLink to={`/actions/${instanceId}`} />}
    </>
  )

  return (
    <PageDrawer
      open={open}
      onClose={onClose}
      title='Action Details'
      width={600}
      headerActions={headerActions}
    >
      {isLoading && (
        <Box sx={{display: 'flex', justifyContent: 'center', pt: 5}}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Typography color='error'>
          Failed to load action details: {error.message}
        </Typography>
      )}

      {data && (
        <Stack spacing={3}>
          <ActionUserInputBanner
            actionId={data.action_id}
            actionInstanceId={data.action_instance_id}
            requests={data.signal_input_requests}
          />
          <Box>
            <Typography variant='h5' sx={{fontWeight: 700, mb: 1.5}}>
              General Information
            </Typography>
            <Divider />
            <PreviewRow label='Action Id:' value={data.action_id} />
            <PreviewRow label='Instance Id:' value={data.action_instance_id} />
            <PreviewRow label='Upload Id:' value={data.upload_id || '-'} />
            <PreviewRow
              label='Status:'
              value={<ProcessStatus entity={{process_status: data.status}} />}
            />
            <PreviewRow
              label='Created At:'
              value={new Date(data.created_at).toLocaleString()}
            />
            <Stack direction='row' spacing={2} sx={{py: 1.5}}>
              <Typography sx={{minWidth: 130, color: 'text.secondary'}}>
                Updated At:
              </Typography>
              <Typography>
                {new Date(data.updated_at).toLocaleString()}
              </Typography>
            </Stack>
            {streamAvailable && (
              <Box sx={{mt: 1}}>
                <ActionEventStreamPanel action={data} />
              </Box>
            )}
          </Box>

          {data.results !== undefined && data.results !== null && (
            <JsonDataViewer data={data.results as JsonObject} title='Results' />
          )}

          <JsonDataViewer
            data={data.input_data as JsonObject}
            title='Input Data'
          />

          {hasConversationHistory && latestConversationTurn && (
            <Box>
              <Typography variant='h5' sx={{fontWeight: 700, mb: 1.5}}>
                Conversation History
              </Typography>
              <Box
                sx={{
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 2,
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                }}
              >
                <Box>
                  <Typography variant='h5' sx={{fontWeight: 700}}>
                    {conversationLabel} - last at{' '}
                    {new Date(
                      latestConversationTurn.timestamp,
                    ).toLocaleString()}
                  </Typography>
                  <Typography color='text.secondary'>
                    {latestConversationTurn.signal_fn_name} - Response sent
                  </Typography>
                </Box>
                <OpenFullPageLink
                  to={`/actions/${data.action_instance_id}/conversation`}
                  label='View full'
                />
              </Box>
            </Box>
          )}

          <OpenFullPageLink
            to={`/actions/${data.action_instance_id}/logs`}
            label='Open full page to view logs'
            sx={{
              display: 'block',
              textAlign: 'center',
              py: 2,
              border: 1,
              borderColor: 'divider',
              borderRadius: 1.5,
              fontWeight: 500,
            }}
          />
        </Stack>
      )}
    </PageDrawer>
  )
}
