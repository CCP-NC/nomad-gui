import {Box, Stack, Typography} from '@mui/material'
import {useMemo} from 'react'

import {SubmittedActionUserInput} from '../../hooks/useActions'
import {formatDate} from '../../utils/date'
import JsonDataViewer, {type JsonObject} from '../fileviewer/JsonDataViewer'
import Markdown from '../markdown/Markdown'

type ActionConversationThreadProps = {
  submitted: SubmittedActionUserInput[]
}

type ConversationTurn = {id: string; value: SubmittedActionUserInput}

function formatDateTime(value: string) {
  return formatDate(value)
}

function toJsonObject(value: unknown): JsonObject {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as JsonObject
  }
  return {value: value as JsonObject[keyof JsonObject]}
}

export default function ActionConversationThread({
  submitted,
}: ActionConversationThreadProps) {
  const turns = useMemo<ConversationTurn[]>(() => {
    return [...submitted]
      .sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
      )
      .map((item, index) => ({
        id: `submitted-${item.signal_fn_name}-${item.timestamp}-${index.toString()}`,
        value: item,
      }))
  }, [submitted])

  if (turns.length === 0) {
    return (
      <Typography variant='body2' color='text.secondary'>
        No messages yet.
      </Typography>
    )
  }

  return (
    <Stack spacing={2}>
      {turns.map((turn) => {
        const response = turn.value
        return (
          <Box
            key={turn.id}
            sx={{
              border: 1,
              borderColor: 'divider',
              borderRadius: 2,
              overflow: 'hidden',
              bgcolor: 'background.paper',
            }}
          >
            <Box sx={{p: 2}}>
              <Stack spacing={1.5}>
                <Stack direction='row' alignItems='center' spacing={1}>
                  <Typography
                    variant='caption'
                    sx={{
                      fontFamily: 'monospace',
                      px: 1,
                      py: 0.25,
                      borderRadius: 1,
                      bgcolor: 'action.hover',
                    }}
                  >
                    {response.signal_fn_name}
                  </Typography>
                  <Typography variant='caption' color='success.main'>
                    Response sent
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {formatDateTime(response.timestamp)}
                  </Typography>
                </Stack>

                <Typography variant='subtitle2'>
                  {response.title || response.signal_fn_name}
                </Typography>

                {response.description && (
                  <Typography variant='body2' color='text.secondary'>
                    {response.description}
                  </Typography>
                )}

                {response.content && (
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 1.5,
                      bgcolor: 'action.hover',
                      border: 1,
                      borderColor: 'divider',
                    }}
                  >
                    <Markdown content={response.content} />
                  </Box>
                )}
              </Stack>
            </Box>

            <Box
              sx={{
                px: 2,
                pt: 2,
                pb: 2,
                borderTop: 1,
                borderColor: 'divider',
              }}
            >
              <JsonDataViewer
                data={toJsonObject(response.data)}
                title='Submitted Data'
              />
            </Box>
          </Box>
        )
      })}
    </Stack>
  )
}
