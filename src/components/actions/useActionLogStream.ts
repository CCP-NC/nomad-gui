import {useQueryClient} from '@tanstack/react-query'
import {useEffect} from 'react'

import useApi from '../../api/useApi'

const STREAM_TAIL_LINES = 2000

export function useActionLogStream(
  instanceId: string,
  enabled: boolean,
  onFirstLineChange?: (firstLine: number) => void,
) {
  const api = useApi()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!api) return
    if (!enabled) return
    if (!instanceId) return

    const controller = new AbortController()

    const startStream = async () => {
      const response = await api.stream(
        `actions/${encodeURIComponent(instanceId)}/logs?stream=true&offset_lines=-${STREAM_TAIL_LINES}`,
        {signal: controller.signal},
      )
      if (!response.ok || !response.body) {
        return
      }

      const firstLineRaw = response.headers.get('X-Log-First-Line')
      const firstLine = firstLineRaw ? Number.parseInt(firstLineRaw, 10) : 1
      const normalizedFirstLine =
        Number.isFinite(firstLine) && firstLine > 0 ? firstLine : 1
      onFirstLineChange?.(normalizedFirstLine)
      queryClient.setQueryData<{logs: string; firstLine: number}>(
        ['action-instance-logs', instanceId],
        (old) => ({
          logs: old?.logs ?? '',
          firstLine: normalizedFirstLine,
        }),
      )

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const {done, value} = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, {stream: true})
        queryClient.setQueryData<{logs: string; firstLine: number}>(
          ['action-instance-logs', instanceId],
          (old) => ({
            logs: (old?.logs ?? '') + chunk,
            firstLine: old?.firstLine ?? normalizedFirstLine,
          }),
        )
      }
    }

    startStream().catch(() => {
      controller.abort()
    })

    return () => {
      controller.abort()
    }
  }, [api, instanceId, enabled, queryClient, onFirstLineChange])
}
