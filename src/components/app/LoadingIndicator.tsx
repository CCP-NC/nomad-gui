import {LinearProgress} from '@mui/material'

import {useIsApiLoading} from '../../hooks/useApi'
import useRoute from '../routing/useRoute'

export function LoadingIndicator() {
  const {isLoading, fullMatch} = useRoute()
  const projectIsProcessing = !!fullMatch?.find(
    (i) => i.route.routeId === 'projects/project',
  )?.response?.process_running

  const loading = useIsApiLoading()[0]

  return isLoading || loading || projectIsProcessing ? (
    <LinearProgress sx={{position: 'absolute', top: 0, left: 0, right: 0}} />
  ) : null
}
