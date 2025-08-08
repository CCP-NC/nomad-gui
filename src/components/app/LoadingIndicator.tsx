import {LinearProgress} from '@mui/material'

import {useIsApiLoading} from '../../hooks/useApi'
import useRoute from '../routing/useRoute'

export function LoadingIndicator() {
  const {isLoading} = useRoute()
  const loading = useIsApiLoading()[0]

  return isLoading || loading ? (
    <LinearProgress sx={{position: 'absolute', top: 0, left: 0, right: 0}} />
  ) : null
}
