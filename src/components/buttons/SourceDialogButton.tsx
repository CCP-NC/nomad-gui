import {
  Box,
  Button,
  ButtonProps,
  Dialog,
  DialogActions,
  DialogContent,
  DialogProps,
  DialogTitle,
  Divider,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material'
import React, {useMemo, useState} from 'react'

import JsonViewer from '../../components/fileviewer/JsonViewer'
import Markdown from '../../components/markdown/Markdown'
import {ClipboardIcon2, CodeIcon} from '../../components/misc/icons'
import useApiData from '../../hooks/useApiData'
import {apiBase, appBase} from '../../legacy/config'

interface CodeProps {
  code?: string
}

export const Code = React.memo(function Code({code}: CodeProps) {
  return (
    <React.Fragment>
      <Box
        sx={{display: 'flex', flexDirection: 'row', alignItems: 'flex-start'}}
      >
        <Box
          sx={{
            flexGrow: 1,
            overflow: 'auto',
            p: '12px 18px',
            borderRadius: 1,
            backgroundColor: 'primary.lighter',
            fontSize: 16,
            fontFamily: 'monospace',
            whiteSpace: 'pre',
          }}
        >
          {code}
        </Box>
        <Box>
          <Tooltip title='Copy to clipboard'>
            <IconButton
              onClick={() => navigator.clipboard.writeText(code || '')}
            >
              <ClipboardIcon2 />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </React.Fragment>
  )
})

interface ContentButtonProps {
  tooltip?: string
  children?: React.ReactNode
  buttonContent?: React.ReactNode
  ButtonComponent?: React.ElementType
  ButtonProps?: ButtonProps
}

/**
 * Button that can display content outside the button DOM. This is important to
 * not trigger any button hover/click events on the child component.
 */
export const ContentButton = React.memo(function ContentButton({
  tooltip,
  children,
  buttonContent,
  ButtonComponent = IconButton,
  ButtonProps,
}: ContentButtonProps) {
  const button = useMemo(() => {
    return React.createElement(ButtonComponent, {...ButtonProps}, buttonContent)
  }, [ButtonComponent, buttonContent, ButtonProps])

  return (
    <React.Fragment>
      {children}
      {tooltip ? <Tooltip title={tooltip}>{button}</Tooltip> : button}
    </React.Fragment>
  )
})

interface DialogButtonProps extends Omit<DialogProps, 'open'> {
  tooltip?: string
  buttonComponent?: React.ElementType
  icon?: React.ReactNode
  label?: string
  title?: string
  children?: React.ReactNode
  buttonProps?: ButtonProps
}

/**
 * Button that displays a simple dialog.
 */
export const DialogButton = React.memo(function DialogButton(
  props: DialogButtonProps,
) {
  const {
    tooltip,
    buttonComponent,
    icon,
    label,
    title,
    children,
    buttonProps,
    ...DialogProps
  } = props
  const [open, setOpen] = useState(false)
  const handleClose = () => {
    setOpen(false)
  }

  return (
    <ContentButton
      tooltip={tooltip}
      ButtonComponent={buttonComponent || (label ? Button : IconButton)}
      ButtonProps={{...buttonProps, onClick: () => setOpen(true)}}
      buttonContent={label || icon || <CodeIcon />}
    >
      <Dialog {...DialogProps} open={open} onClose={handleClose}>
        {title && <DialogTitle>{title}</DialogTitle>}
        <DialogContent>{children}</DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Close</Button>
        </DialogActions>
      </Dialog>
    </ContentButton>
  )
})

interface SourceApiDialogButtonProps {
  description?: string
  children?: React.ReactNode
  buttonProps?: ButtonProps
}

export const SourceApiDialogButton = React.memo(function SourceApiDialogButton({
  description,
  children,
  buttonProps,
  ...props
}: SourceApiDialogButtonProps) {
  const help = `The information on this page was loaded from the NOMAD API. You can also use
    the API to retrieve this information. Visit also our [API documentation](${appBase}/docs/api.html)
    or [API dashboard](${apiBase}).`

  return (
    <DialogButton
      title='API'
      tooltip='API'
      buttonProps={buttonProps}
      {...props}
    >
      <Markdown content={description || help} />
      <SourceDialogDivider />
      {children}
    </DialogButton>
  )
})

interface CopyToClipboardButtonProps {
  code?: string
}

const CopyToClipboardButton = React.memo(function CopyToClipboardButton({
  code,
}: CopyToClipboardButtonProps) {
  return (
    <Tooltip title='Copy to clipboard'>
      <IconButton onClick={() => navigator.clipboard.writeText(code || '')}>
        <ClipboardIcon2 />
      </IconButton>
    </Tooltip>
  )
})

interface SourceApiCallProps {
  description?: string
  method?: string
  url?: string
  body?: unknown
  response?: unknown
}

export const SourceApiCall = React.memo(function SourceApiCall(
  props: SourceApiCallProps,
) {
  const apiData = useApiData()
  const {method, url, description, body, response} = {...apiData, ...props}
  let formatedBody: string | undefined
  if (body) {
    // serialized json has "private" values that might contain circles removed
    formatedBody = JSON.stringify(
      body,
      (name, value) => (name.startsWith('_') ? undefined : value),
      2,
    )
  }

  return (
    <Box>
      <Markdown content={description || ''} />
      <Typography sx={{mt: 2, mb: 1, display: 'block'}} variant='body1'>
        <b>Request</b>
      </Typography>
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          flexDirection: 'row',
          fontSize: 16,
          fontFamily: 'monospace',
          alignItems: 'center',
        }}
      >
        <Box sx={{minWidth: 60, fontWeight: 'bold'}}>{method}</Box>
        <Box
          sx={{
            flexGrow: 1,
            p: '12px 18px',
            overflow: 'auto',
            borderRadius: 4,
            backgroundColor: 'primary.lighter',
            whiteSpace: 'pre',
          }}
        >
          {url}
        </Box>
        <CopyToClipboardButton code={url} />
      </Box>
      {formatedBody && (
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            flexDirection: 'row',
            fontSize: 16,
            fontFamily: 'monospace',
            alignItems: 'flex-start',
          }}
        >
          <Box sx={{minWidth: 60, fontWeight: 'bold'}}>&nbsp;</Box>
          <Box
            sx={{
              flexGrow: 1,
              p: '12px 18px',
              overflow: 'auto',
              borderRadius: 4,
              backgroundColor: 'primary.lighter',
              whiteSpace: 'pre',
            }}
          >
            {formatedBody}
          </Box>
          <CopyToClipboardButton code={formatedBody} />
        </Box>
      )}
      <Typography sx={{mt: 2, mb: 1, display: 'block'}} variant='body1'>
        <b>Response</b>
      </Typography>
      <SourceJson data={response} />
    </Box>
  )
})

interface SourceJsonDialogButtonProps extends DialogButtonProps {
  description?: string
  data?: unknown
}

export const SourceJsonDialogButton = React.memo(
  function SourceJsonDialogButton({
    description,
    data,
    ...props
  }: SourceJsonDialogButtonProps) {
    return (
      <DialogButton title='Json' tooltip='Json data' {...props}>
        {description && (
          <React.Fragment>
            <Markdown content={description} />
            <SourceDialogDivider />
          </React.Fragment>
        )}
        <SourceJson data={data} />
      </DialogButton>
    )
  },
)

interface SourceJsonProps {
  data?: unknown
}

export const SourceJson = React.memo(function SourceJson({
  data,
}: SourceJsonProps) {
  const dataToRender = typeof data === 'object' ? data : {data: data}
  // serialized json has "private" values that might contain circles removed
  // might still have circles and fail
  let code: string | null = null
  try {
    code = JSON.stringify(
      data,
      (name, value) => (name.startsWith('_') ? undefined : value),
      2,
    )
  } catch {
    code = null
  }

  return (
    <>
      {code && (
        <Box
          sx={{
            zIndex: 1,
            width: '100%',
            height: 0,
            position: 'sticky',
            left: 0,
          }}
        >
          <Box sx={{position: 'relative'}}>
            <Box
              sx={{
                position: 'absolute',
                right: 0,
                top: '1rem',
                transform: 'translate(0, -50%)',
              }}
            >
              <CopyToClipboardButton code={code} />
            </Box>
          </Box>
        </Box>
      )}
      <Box minHeight='2rem' display='flex' alignItems='center'>
        <JsonViewer value={dataToRender} defaultInspectDepth={2} />
      </Box>
    </>
  )
})

interface SourceJsonCodeProps {
  data?: unknown
}

export const SourceJsonCode = React.memo(function SourceJsonCode({
  data,
}: SourceJsonCodeProps) {
  // serialized json has "private" values that might contain circles removed
  const code = JSON.stringify(
    data,
    (name, value) => (name.startsWith('_') ? undefined : value),
    2,
  )
  return <Code code={code} />
})

export const SourceDialogDivider = () => (
  <Box marginY={2}>
    <Divider />
  </Box>
)
