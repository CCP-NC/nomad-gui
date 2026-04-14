import {Box, Button, Stack, Typography} from '@mui/material'
import {Theme, alpha} from '@mui/material/styles'
import {RJSFSchema} from '@rjsf/utils'
import {useMemo, useState} from 'react'

import {ActionUserInputRequest, useActionSchemas} from '../../hooks/useActions'
import {InfoIcon} from '../misc/icons'
import UserInputDialog from './UserInputDialog'

const fallbackSignalSchema: RJSFSchema = {
  type: 'object',
  additionalProperties: true,
}

type ActionUserInputBannerProps = {
  actionId: string
  actionInstanceId: string
  requests?: ActionUserInputRequest[]
}

function getSignalSchema(
  signalSchemas: Record<string, unknown>[] | undefined,
  signalName: string,
) {
  if (!signalSchemas) return undefined

  for (const signalSchemaEntry of signalSchemas) {
    const schema = signalSchemaEntry[signalName]
    if (schema && typeof schema === 'object' && !Array.isArray(schema)) {
      return schema as RJSFSchema
    }
  }

  return undefined
}

export default function ActionUserInputBanner({
  actionId,
  actionInstanceId,
  requests,
}: ActionUserInputBannerProps) {
  const pendingRequest = requests?.[0]
  const remainingRequestCount = Math.max((requests?.length ?? 0) - 1, 0)
  const [dialogRequest, setDialogRequest] =
    useState<ActionUserInputRequest | null>(null)
  const {data: actionSchemas} = useActionSchemas()

  const signalSchema = useMemo(() => {
    if (!dialogRequest) return undefined
    const actionSchema = actionSchemas?.find(
      (schema) => schema.action_id === actionId,
    )
    return getSignalSchema(actionSchema?.signals, dialogRequest.signal_fn_name)
  }, [actionId, actionSchemas, dialogRequest])

  if (!pendingRequest) return null

  const summaryText =
    pendingRequest.description ||
    pendingRequest.title ||
    `Input required for ${pendingRequest.signal_fn_name}.`

  return (
    <>
      <Box
        sx={{
          width: '100%',
          border: 1,
          borderColor: (theme: Theme) => alpha(theme.palette.info.main, 0.35),
          backgroundColor: '#EFF6FF',
          borderRadius: 2,
          p: 1.5,
        }}
      >
        <Stack
          direction={{xs: 'column', sm: 'row'}}
          spacing={1}
          alignItems={{xs: 'flex-start', sm: 'center'}}
          justifyContent='space-between'
        >
          <Stack direction='row' spacing={2} sx={{minWidth: 0, flex: 1}}>
            <Box
              sx={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                backgroundColor: 'info.main',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <InfoIcon fontSize='small' sx={{color: '#EFF6FF'}} />
            </Box>
            <Box sx={{minWidth: 0}}>
              <Typography
                variant='h6'
                sx={{fontWeight: 700, color: 'info.dark'}}
              >
                Pending User Input
              </Typography>
              <Typography
                variant='body1'
                sx={{color: 'info.dark', wordBreak: 'break-word'}}
              >
                {summaryText}
              </Typography>
              {remainingRequestCount > 0 && (
                <Typography variant='body2' sx={{mt: 0.5, color: 'info.dark'}}>
                  {remainingRequestCount} more pending{' '}
                  {remainingRequestCount === 1 ? 'request' : 'requests'}.
                </Typography>
              )}
            </Box>
          </Stack>

          <Button
            variant='contained'
            onClick={() => setDialogRequest(pendingRequest)}
            sx={{whiteSpace: 'nowrap', minWidth: 150}}
          >
            Provide input
          </Button>
        </Stack>
      </Box>

      {dialogRequest && (
        <UserInputDialog
          open
          actionInstanceId={actionInstanceId}
          signalName={dialogRequest.signal_fn_name}
          title={dialogRequest.title || dialogRequest.signal_fn_name}
          description={dialogRequest.description}
          content={dialogRequest.content}
          initialData={dialogRequest.initial_data}
          schema={signalSchema || fallbackSignalSchema}
          onClose={() => setDialogRequest(null)}
        />
      )}
    </>
  )
}
