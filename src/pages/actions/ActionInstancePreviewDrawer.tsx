import {
  Box,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  Link,
  Stack,
  Typography,
} from '@mui/material'
import {useQuery} from '@tanstack/react-query'
import {Link as RouterLink} from '@tanstack/react-router'

import {getActionInstanceQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import ActionInstanceControls from '../../components/actions/ActionInstanceControls'
import JsonDataViewer, {
  type JsonObject,
} from '../../components/fileviewer/JsonDataViewer'
import ProcessStatus from '../../components/misc/ProcessStatus'
import {CloseIcon} from '../../components/misc/icons'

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
    ...getActionInstanceQuery(api!, instanceId || ''),
    enabled: open && !!instanceId,
  })

  return (
    <Drawer
      anchor='right'
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: {xs: '100%', sm: 600},
          maxWidth: '100vw',
        },
      }}
    >
      <Box sx={{display: 'flex', alignItems: 'center', px: 3, py: 2}}>
        <Typography variant='h4' sx={{fontWeight: 700, flex: 1}}>
          Action Details
        </Typography>
        {data && (
          <Box sx={{mr: 1.5}}>
            <ActionInstanceControls
              instanceId={data.action_instance_id}
              actionId={data.action_id}
              status={data.status}
              inputData={data.input_data}
            />
          </Box>
        )}
        {instanceId && (
          <Link
            component={RouterLink}
            to={`/actions/${instanceId}`}
            sx={{mr: 1.5, fontWeight: 500}}
          >
            Open full page
          </Link>
        )}
        <IconButton onClick={onClose} aria-label='Close action preview'>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />

      <Box sx={{p: 3, overflowY: 'auto', flex: 1}}>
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
            <Box>
              <Typography variant='h5' sx={{fontWeight: 700, mb: 1.5}}>
                General Information
              </Typography>
              <Divider />
              <PreviewRow label='Action Id:' value={data.action_id} />
              <PreviewRow
                label='Instance Id:'
                value={data.action_instance_id}
              />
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
            </Box>

            <Box>
              <Typography variant='h5' sx={{fontWeight: 700, mb: 1.5}}>
                Results
              </Typography>
              <Box
                sx={{
                  backgroundColor: 'theme.palette.background.highlight',
                  borderRadius: 1.5,
                  p: 1.5,
                }}
              >
                <JsonDataViewer data={data.results as JsonObject} />
              </Box>
            </Box>

            <Box>
              <Typography variant='h5' sx={{fontWeight: 700, mb: 1.5}}>
                Input Data
              </Typography>
              <Box
                sx={{
                  backgroundColor: 'theme.palette.background.highlight',
                  borderRadius: 1.5,
                  p: 1.5,
                }}
              >
                <JsonDataViewer data={data.input_data as JsonObject} />
              </Box>
            </Box>

            <Link
              component={RouterLink}
              to={`/actions/${data.action_instance_id}`}
              sx={{
                display: 'block',
                textAlign: 'center',
                py: 2,
                border: 1,
                borderColor: 'divider',
                borderRadius: 1.5,
                fontWeight: 600,
              }}
            >
              Open full page to view logs
            </Link>
          </Stack>
        )}
      </Box>
    </Drawer>
  )
}
