import {Alert, CircularProgress, Stack} from '@mui/material'
import {useQuery} from '@tanstack/react-query'

import {getActionInstanceOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import ActionLogsStream from '../../components/actions/ActionLogsStream'
import {Route as actionInstanceRoute} from '../../routes/actions/$instanceId'

export default function ActionInstanceLogs() {
  const api = useApi()
  const {instanceId} = actionInstanceRoute.useParams()
  const {data, isPending, error} = useQuery(
    getActionInstanceOptions(api!, instanceId),
  )

  if (isPending && !data) {
    return (
      <Stack alignItems='center' sx={{py: 2}}>
        <CircularProgress size={24} />
      </Stack>
    )
  }

  if (error) {
    return <Alert severity='error'>{error.message}</Alert>
  }

  if (!data) {
    return null
  }

  return <ActionLogsStream instanceId={instanceId} status={data.status} />
}
