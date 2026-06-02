import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material'
import {IChangeEvent} from '@rjsf/core'
import Form from '@rjsf/mui'
import {Templates, Widgets} from '@rjsf/mui'
import {BaseInputTemplateProps, RJSFSchema, WidgetProps} from '@rjsf/utils'
import validator from '@rjsf/validator-ajv8'
import {ComponentType, useMemo, useState} from 'react'

import {useActionUserInput} from '../../api/mutations'
import Markdown from '../../components/markdown/Markdown'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {extractUiSchema} from './extractUiSchema'
import {normalizeNullableAnyOfSchema} from './schemaNormalization'

const BaseInputTemplate = Templates.BaseInputTemplate as ComponentType<
  BaseInputTemplateProps & {variant?: 'filled' | 'outlined' | 'standard'}
>
const SelectWidget = Widgets.SelectWidget as ComponentType<
  WidgetProps & {variant?: 'filled' | 'outlined' | 'standard'}
>

const FilledTextFieldTemplate = (props: BaseInputTemplateProps) => (
  <BaseInputTemplate {...props} variant='filled' />
)

const FilledSelectWidget = (props: WidgetProps) => (
  <SelectWidget {...props} variant='filled' />
)

type UserInputDialogProps = {
  open: boolean
  actionInstanceId: string
  signalName: string
  title: string
  description?: string
  content?: string
  initialData?: Record<string, unknown>
  schema: RJSFSchema
  onClose: () => void
}

function UserInputDialog({
  open,
  actionInstanceId,
  signalName,
  title,
  description,
  content,
  initialData,
  schema,
  onClose,
}: UserInputDialogProps) {
  const {mutate, isPending, isError, error} = useActionUserInput()
  const {showSnackbar, showError} = useSnackbar()
  const [currentFormData, setCurrentFormData] = useState<unknown>(
    initialData ?? {},
  )

  const onSubmit = ({formData}: IChangeEvent) => {
    mutate(
      {
        actionInstanceId,
        signalName,
        payload: (formData ?? {}) as Record<string, unknown>,
      },
      {
        onSuccess: () => {
          showSnackbar('Response submitted', {
            variant: 'success',
          })
          onClose()
        },
        onError: (err) => {
          showError(err)
        },
      },
    )
  }

  const widgets = {
    SelectWidget: FilledSelectWidget,
  }

  const templates = {
    BaseInputTemplate: FilledTextFieldTemplate,
  }
  const displayTitle = title || signalName
  const normalizedSchema = useMemo(
    () => normalizeNullableAnyOfSchema(schema) as RJSFSchema,
    [schema],
  )
  const uiSchema = useMemo(
    () => extractUiSchema(normalizedSchema),
    [normalizedSchema],
  )

  return (
    <Dialog
      open={open}
      onClose={isPending ? undefined : onClose}
      maxWidth='lg'
      fullWidth
    >
      <DialogTitle>Respond to {displayTitle}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{mt: 1}}>
          {description && <Typography>{description}</Typography>}
          {content && <Markdown content={content} />}
          <Form
            formData={currentFormData}
            schema={normalizedSchema}
            uiSchema={uiSchema}
            validator={validator}
            onSubmit={onSubmit}
            onChange={({formData: nextFormData}) =>
              setCurrentFormData(nextFormData)
            }
            widgets={widgets}
            templates={templates}
            disabled={isPending}
          >
            <DialogActions sx={{px: 0}}>
              <Button onClick={onClose} disabled={isPending} variant='outlined'>
                Close
              </Button>
              <Button type='submit' variant='contained' disabled={isPending}>
                Send Response
              </Button>
            </DialogActions>
          </Form>
          {isPending && <CircularProgress size={24} sx={{alignSelf: 'center'}} />}
          {isError && (
            <Alert severity='error'>
              {error?.message || 'An error occurred'}
            </Alert>
          )}
        </Stack>
      </DialogContent>
    </Dialog>
  )
}

export default UserInputDialog
