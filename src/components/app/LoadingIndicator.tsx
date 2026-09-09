import {LinearProgress} from '@mui/material'

import {useIsApiLoading} from '../../api/useApi'
import useDelayedLoading, {
  DelayedLoadingOptions,
} from '../../hooks/useDelayedLoading'

export type LoadingIndicatorProps = DelayedLoadingOptions

export function LoadingIndicator({
  delayMs = 100,
  minDurationMs = 300,
}: LoadingIndicatorProps = {}) {
  const loading = useIsApiLoading()[0]
  const visible = useDelayedLoading(loading, {delayMs, minDurationMs})

  return visible ? (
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
