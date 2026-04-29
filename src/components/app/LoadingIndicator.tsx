import {LinearProgress} from '@mui/material'

import {useIsApiLoading} from '../../api/useApi'

export function LoadingIndicator() {
  const loading = useIsApiLoading()[0]
  return loading ? (
    <LinearProgress
      sx={(theme) => ({
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: theme.zIndex.appBar + 1,
      })}
    />
  ) : null
}
