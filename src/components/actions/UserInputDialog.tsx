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
import {
  BaseInputTemplateProps,
  RJSFSchema,
  WidgetProps,
} from '@rjsf/utils'
import validator from '@rjsf/validator-ajv8'
import {ComponentType, useState} from 'react'

import {useActionUserInput} from '../../api/mutations'
import Markdown from '../../components/markdown/Markdown'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {JSONObject} from '../../utils/types'
import {ActionAssetFormContext} from './actionFormContext'
import {extractUiSchema} from './extractUiSchema'
import {normalizeActionAssetPayload} from './normalizeActionAssetPayload'
import {normalizeNullableAnyOfSchema} from './schemaNormalization'
import {
  buildActionWidgetsUiSchema,
  getActionFields,
  mergeUiSchemas,
} from './schemaWidgets'
import useActionAssetUploadQueue from './widgets/useActionAssetUploadQueue'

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
  const uploadQueue = useActionAssetUploadQueue()

  const displayTitle = title || signalName
  const normalizedSchema = normalizeNullableAnyOfSchema(schema) as RJSFSchema
  const generatedUiSchema = buildActionWidgetsUiSchema(normalizedSchema)
  const extractedUiSchema = extractUiSchema(normalizedSchema)
  const mergedUiSchema = mergeUiSchemas(generatedUiSchema, extractedUiSchema)

  const onSubmit = ({formData}: IChangeEvent) => {
    const normalized = normalizeActionAssetPayload(
      normalizedSchema,
      formData ?? {},
      uploadQueue.assetRefs,
    ) as JSONObject

    mutate(
      {actionInstanceId, signalName, payload: normalized},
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

  const formContext: ActionAssetFormContext = {
    actionAssetUploadQueue: uploadQueue,
    actionAssetScope: {
      purpose: 'action_signal',
      actionInstanceId,
      signalFnName: signalName,
    },
  }

  return (
    <Dialog
      open={open}
      onClose={isPending || uploadQueue.isUploading ? undefined : onClose}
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
            uiSchema={mergedUiSchema}
            validator={validator}
            onSubmit={onSubmit}
            onChange={({formData: nextFormData}) =>
              setCurrentFormData(nextFormData)
            }
            widgets={widgets}
            fields={getActionFields()}
            templates={templates}
            formContext={formContext}
            disabled={isPending || uploadQueue.isUploading}
          >
            <DialogActions sx={{px: 0}}>
              <Button
                onClick={onClose}
                disabled={isPending || uploadQueue.isUploading}
                variant='outlined'
              >
                Close
              </Button>
              <Button
                type='submit'
                variant='contained'
                disabled={isPending || uploadQueue.isUploading}
              >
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
