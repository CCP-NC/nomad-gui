import {LinearProgress} from '@mui/material'

import {useIsApiLoading} from '../../hooks/useApi'

export function LoadingIndicator() {
  const loading = useIsApiLoading()[0]
  return loading ? (
    <LinearProgress sx={{position: 'absolute', top: 0, left: 0, right: 0}} />
  ) : null
}
