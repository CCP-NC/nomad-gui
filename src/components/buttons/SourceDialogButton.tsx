import {
  Box,
  Button,
  ButtonProps,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogProps,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import React, {useMemo, useState} from 'react'

import JsonViewer from '../../components/fileviewer/JsonViewer'
import Markdown from '../../components/markdown/Markdown'
import {CodeIcon} from '../../components/misc/icons'
import useApiData from '../../hooks/useApiData'
import {apiBase} from '../../legacy/config'
import {ENV} from '../../utils/env'
import CodeBlock, {CodeSurface} from '../misc/CodeBlock'
import JsonCodeBlock from '../misc/JsonCodeBlock'
import ShowMoreButton from './ShowMoreButton'

// Drops the "private" values that might contain circles. Returns undefined
// when the value still cannot be serialized.
function serializeJson(data: unknown): string | undefined {
  try {
    return JSON.stringify(
      data,
      (name, value) => (name.startsWith('_') ? undefined : value),
      2,
    )
  } catch {
    return undefined
  }
}

interface CodeProps {
  code?: string
}

export const Code = React.memo(function Code({code}: CodeProps) {
  return <CodeBlock code={code || ''} />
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
  const help =
    'This page is rendered from the NOMAD API. See the ' +
    `[API documentation](${ENV.DOCS_URL}/howto/manage/program/api.html) or the ` +
    `[API dashboard](${apiBase}).`

  return (
    <DialogButton
      title='API'
      tooltip='API'
      buttonProps={buttonProps}
      {...props}
    >
      <Box
        sx={{
          color: 'text.secondary',
          '& p': {marginY: 0, fontSize: 14},
        }}
      >
        <Markdown content={description || help} />
      </Box>
      <SourceDialogDivider />
      {children}
    </DialogButton>
  )
})

interface SourceSectionProps {
  title: string
  description?: string
  children?: React.ReactNode
}

const SourceSection = React.memo(function SourceSection({
  title,
  description,
  children,
}: SourceSectionProps) {
  return (
    <Box component='section'>
      <Typography variant='h4' component='h3' sx={{marginBottom: 0.5}}>
        {title}
      </Typography>
      {description && (
        <Typography
          variant='body2'
          color='text.secondary'
          sx={{marginBottom: 1}}
        >
          {description}
        </Typography>
      )}
      {children}
    </Box>
  )
})

interface RequestUrlProps {
  method?: string
  url?: string
}

const RequestUrl = React.memo(function RequestUrl({
  method,
  url,
}: RequestUrlProps) {
  return (
    <CodeSurface copyValue={url}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          paddingY: 1,
          paddingLeft: 1.5,
          paddingRight: 7,
        }}
      >
        {method && (
          <Chip
            label={method.toUpperCase()}
            size='small'
            color='primary'
            variant='outlined'
            sx={{
              borderRadius: 1,
              height: 22,
              fontFamily: 'monospace',
              fontWeight: 700,
              fontSize: 12,
            }}
          />
        )}
        <Box
          sx={{
            flexGrow: 1,
            minWidth: 0,
            overflowX: 'auto',
            whiteSpace: 'pre',
            fontFamily: 'monospace',
            fontSize: 14,
          }}
        >
          {url}
        </Box>
      </Box>
    </CodeSurface>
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
  const [showBody, setShowBody] = useState(true)

  const formattedBody = useMemo(
    () => (body ? serializeJson(body) : undefined),
    [body],
  )

  // The request body embeds the query, so the query is shown on its own and the
  // full body is kept behind a disclosure instead of repeated next to it.
  const formattedQuery = useMemo(() => {
    if (!body || typeof body !== 'object') return undefined
    const {owner, query} = body as {owner?: unknown; query?: unknown}
    if (query === undefined) return undefined
    return serializeJson({owner, query})
  }, [body])

  return (
    <Stack spacing={3}>
      {description && <Markdown content={description} />}
      {formattedQuery && (
        <SourceSection
          title='Query'
          description='NOMAD uses the same query format throughout its API. This is the query for the filters that are currently applied.'
        >
          <JsonCodeBlock code={formattedQuery} preSx={{fontSize: 14}} />
        </SourceSection>
      )}
      <SourceSection
        title='Request'
        description='The call used to render this page, including all displayed statistics (aggregations).'
      >
        <RequestUrl method={method} url={url} />
        {formattedBody && (
          <Box sx={{marginTop: 1}}>
            <ShowMoreButton
              expanded={showBody}
              onToggle={setShowBody}
              label='Show full request body'
              expandedLabel='Hide full request body'
            />
            <Collapse in={showBody} unmountOnExit>
              <Box sx={{marginTop: 1}}>
                <JsonCodeBlock code={formattedBody} preSx={{fontSize: 14}} />
              </Box>
            </Collapse>
          </Box>
        )}
      </SourceSection>
      <SourceSection title='Response'>
        <SourceJson data={response} />
      </SourceSection>
    </Stack>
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
  // Undefined when the data contains circles, leaving nothing to copy.
  const code = serializeJson(data)

  return (
    <CodeSurface copyValue={code}>
      <Box
        sx={{
          minHeight: '2rem',
          display: 'flex',
          alignItems: 'center',
          overflowX: 'auto',
          paddingY: 1.5,
          paddingLeft: 1.5,
          paddingRight: 7,
        }}
      >
        <JsonViewer value={dataToRender} defaultInspectDepth={2} />
      </Box>
    </CodeSurface>
  )
})

interface SourceJsonCodeProps {
  data?: unknown
}

export const SourceJsonCode = React.memo(function SourceJsonCode({
  data,
}: SourceJsonCodeProps) {
  const code = serializeJson(data)
  return <JsonCodeBlock code={code || ''} />
})

export const SourceDialogDivider = () => (
  <Box marginY={2}>
    <Divider />
  </Box>
)
