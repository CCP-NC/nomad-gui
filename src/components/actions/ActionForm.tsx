import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControlLabel,
  Stack,
  Switch,
} from '@mui/material'
import {IChangeEvent} from '@rjsf/core'
import Form from '@rjsf/mui'
import {Templates, Widgets} from '@rjsf/mui'
import {
  BaseInputTemplateProps,
  RJSFSchema,
  UiSchema,
  WidgetProps,
} from '@rjsf/utils'
import validator from '@rjsf/validator-ajv8'
import {ComponentType, useState} from 'react'

import type {Api} from '../../api/ApiContext'
import {useActionSubmit} from '../../api/mutations'
import useApi from '../../api/useApi'
import {ActionAssetRef, isActionAssetRef} from '../../hooks/useActions'
import {JSONObject} from '../../utils/types'
import {ActionAssetFormContext} from './actionFormContext'
import {normalizeActionAssetPayload} from './normalizeActionAssetPayload'
import {normalizeNullableAnyOfSchema} from './schemaNormalization'
import {
  buildActionWidgetsUiSchema,
  getActionFields,
  mergeUiSchemas,
} from './schemaWidgets'
import useActionAssetUploadQueue from './widgets/useActionAssetUploadQueue'

const BaseInputTemplate = Templates.BaseInputTemplate as ComponentType<
  BaseInputTemplateProps & {
    variant?: 'filled' | 'outlined' | 'standard'
    size?: 'small' | 'medium'
    InputLabelProps?: {shrink?: boolean}
  }
>
const SelectWidget = Widgets.SelectWidget as ComponentType<
  WidgetProps & {
    variant?: 'filled' | 'outlined' | 'standard'
    size?: 'small' | 'medium'
    label?: string
    InputLabelProps?: {shrink?: boolean}
  }
>

const OutlinedTextFieldTemplate = (props: BaseInputTemplateProps) => (
  <BaseInputTemplate {...props} variant='outlined' size='small' />
)

const OutlinedSelectWidget = (props: WidgetProps) => (
  <SelectWidget {...props} variant='outlined' size='small' />
)

const ToggleWidget = ({
  id,
  value,
  required,
  disabled,
  readonly,
  label,
  onChange,
  onBlur,
  onFocus,
}: WidgetProps) => (
  <FormControlLabel
    sx={{m: 0}}
    control={
      <Switch
        id={id}
        checked={Boolean(value)}
        required={required}
        disabled={disabled || readonly}
        onChange={(_event, checked) => onChange(checked)}
        onBlur={() => onBlur(id, Boolean(value))}
        onFocus={() => onFocus(id, Boolean(value))}
      />
    }
    label={label}
  />
)

type ActionFormProps = {
  schema: RJSFSchema
  uiSchema?: UiSchema
  formData?: JSONObject
  actionId: string
  onCancel?: () => void
  formId?: string
  showFormActions?: boolean
  showSubmissionFeedback?: boolean
  onSuccess?: (result: {action_instance_id: string}) => void
  onError?: (error: Error) => void
  sourceActionInstanceId?: string
}

function collectCloneableActionAssetRefs(
  node: unknown,
  uploadedAssetIds: Set<string>,
  assets: Map<string, ActionAssetRef>,
) {
  if (isActionAssetRef(node)) {
    const refId = node.filename
    if (refId && !uploadedAssetIds.has(refId)) {
      assets.set(refId, node)
    }
    return
  }

  if (Array.isArray(node)) {
    node.forEach((item) =>
      collectCloneableActionAssetRefs(item, uploadedAssetIds, assets),
    )
    return
  }

  if (node && typeof node === 'object') {
    Object.values(node as Record<string, unknown>).forEach((child) =>
      collectCloneableActionAssetRefs(child, uploadedAssetIds, assets),
    )
  }
}

function replaceClonedActionAssetRefs(
  node: unknown,
  cloneCache: Map<string, ActionAssetRef>,
): unknown {
  if (isActionAssetRef(node)) {
    const refId = node.filename
    return cloneCache.get(refId) || node
  }

  if (Array.isArray(node)) {
    return node.map((item) => replaceClonedActionAssetRefs(item, cloneCache))
  }

  if (node && typeof node === 'object') {
    return Object.fromEntries(
      Object.entries(node as Record<string, unknown>).map(([key, child]) => [
        key,
        replaceClonedActionAssetRefs(child, cloneCache),
      ]),
    )
  }

  return node
}

async function cloneActionAssetRefs(
  value: unknown,
  api: Api,
  actionId: string,
  uploadedAssetIds: Set<string>,
  sourceActionInstanceId?: string,
): Promise<unknown> {
  const assetsToClone = new Map<string, ActionAssetRef>()
  collectCloneableActionAssetRefs(value, uploadedAssetIds, assetsToClone)

  const cloneCache = new Map<string, ActionAssetRef>()
  await Promise.all(
    Array.from(assetsToClone.values()).map(async (node) => {
      const refId = node.filename
      if (!refId) {
        throw new Error('Asset reference is missing filename.')
      }
      const clonedRef = (await api.post(
        `actions/assets/${encodeURIComponent(refId)}/clone`,
        {
          purpose: 'action_start',
          action_id: actionId,
          ...(sourceActionInstanceId
            ? {source_action_instance_id: sourceActionInstanceId}
            : {}),
        },
      )) as ActionAssetRef
      cloneCache.set(refId, clonedRef)
    }),
  )

  return replaceClonedActionAssetRefs(value, cloneCache)
}

function ActionForm({
  schema,
  uiSchema,
  formData,
  actionId,
  onCancel,
  formId,
  showFormActions = true,
  showSubmissionFeedback = true,
  onSuccess,
  onError,
  sourceActionInstanceId,
}: ActionFormProps) {
  const api = useApi()
  const {mutate, isPending, isError, error} = useActionSubmit()
  const uploadQueue = useActionAssetUploadQueue()
  const [isCloningAssets, setIsCloningAssets] = useState(false)
  const [cloneError, setCloneError] = useState<string | null>(null)

  const normalizedSchema = normalizeNullableAnyOfSchema(schema)

  const uploadedAssetIds = new Set(
    Object.values(uploadQueue.assetRefs)
      .filter(isActionAssetRef)
      .map((assetRef) => assetRef.filename)
      .filter(Boolean),
  )

  const onSubmit = async (data: IChangeEvent) => {
    setCloneError(null)
    const normalizedPayload = normalizeActionAssetPayload(
      normalizedSchema,
      data.formData,
      uploadQueue.assetRefs,
    ) as JSONObject

    try {
      setIsCloningAssets(true)
      const clonedPayload = (await cloneActionAssetRefs(
        normalizedPayload,
        api,
        actionId,
        uploadedAssetIds,
        sourceActionInstanceId,
      )) as JSONObject
      mutate(
        {actionId, payload: {data: clonedPayload}},
        {
          onSuccess: (result) => {
            onSuccess?.(result)
          },
          onError: (submitError) => {
            onError?.(submitError)
          },
        },
      )
    } catch (cloneErr) {
      const wrapped =
        cloneErr instanceof Error
          ? cloneErr
          : new Error('Failed to clone action assets.')
      setCloneError(wrapped.message)
      onError?.(wrapped)
    } finally {
      setIsCloningAssets(false)
    }
  }

  const generatedUiSchema = buildActionWidgetsUiSchema(normalizedSchema)
  const mergedUiSchema = mergeUiSchemas(generatedUiSchema, uiSchema)

  const widgets = {
    CheckboxWidget: ToggleWidget,
    SelectWidget: OutlinedSelectWidget,
  }

  const templates = {
    BaseInputTemplate: OutlinedTextFieldTemplate,
  }

  const formContext: ActionAssetFormContext = {
    actionAssetUploadQueue: uploadQueue,
    actionAssetScope: {purpose: 'action_start', actionId},
  }

  const isBusy = isPending || uploadQueue.isUploading || isCloningAssets

  return (
    <Stack spacing={1}>
      <Box
        sx={{
          mt: 0,
          '& .field-object > fieldset': {
            border: 0,
            p: 0,
            m: 0,
            display: 'grid',
            rowGap: 1,
          },
          '& .field-object > fieldset > legend': {
            color: 'text.primary',
            fontSize: '1.1rem',
            fontWeight: 700,
            lineHeight: 1.35,
            mb: 0,
          },
          '& .field-object > fieldset > .field-description': {
            color: 'text.secondary',
            fontSize: '0.95rem',
            lineHeight: 1.45,
            mb: 0,
          },
          '& .field': {
            m: 0,
          },
          '& .field + .field': {
            mt: 1,
          },
          '& .MuiGrid-root.MuiGrid-container': {
            '--Grid-rowSpacing': '5px',
            '--Grid-columnSpacing': '5px',
          },
          '& .MuiGrid-root[style*="margin-bottom"]': {
            marginBottom: '3px !important',
          },
          '& .MuiInputBase-root': {
            backgroundColor: 'background.paper',
            borderRadius: 1,
          },
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'divider',
          },
          '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'text.disabled',
          },
          '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline':
            {
              borderColor: 'primary.main',
              borderWidth: 1,
            },
          '& .MuiOutlinedInput-input': {
            color: 'text.primary',
            fontSize: '1rem',
            lineHeight: 1.4,
            padding: '9px 12px',
            display: 'flex',
            alignItems: 'center',
          },
          '& .MuiSelect-select.MuiInputBase-input': {
            color: 'text.primary',
            fontSize: '1rem',
            lineHeight: 1.4,
            padding: '9px 36px 9px 12px !important',
            display: 'flex',
            alignItems: 'center',
          },
          '& .MuiFormHelperText-root': {
            color: 'text.secondary',
            fontSize: '0.9rem',
            mt: 0.25,
            ml: 0,
            lineHeight: 1.35,
          },
          '& .MuiFormControl-root': {
            m: 0,
          },
          '& .MuiFormGroup-root': {
            gap: 0.25,
          },
          '& .MuiFormGroup-root[role="radiogroup"]': {
            flexDirection: 'row',
            alignItems: 'center',
            columnGap: 2,
            rowGap: 0.5,
          },
          '& .MuiFormControlLabel-root': {
            m: 0,
            p: 0,
            alignItems: 'center',
          },
          '& .MuiFormControlLabel-label': {
            lineHeight: 1.25,
          },
          '& .MuiRadio-root': {
            p: 0.1,
          },
        }}
      >
        <Form
          id={formId}
          formData={formData}
          schema={normalizedSchema}
          uiSchema={mergedUiSchema}
          validator={validator}
          onSubmit={onSubmit}
          widgets={widgets}
          fields={getActionFields()}
          templates={templates}
          formContext={formContext}
          disabled={isBusy}
        >
          {showFormActions && (
            <Box
              sx={{display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2}}
            >
              {onCancel && (
                <Button variant='outlined' onClick={onCancel} disabled={isBusy}>
                  Cancel
                </Button>
              )}
              <Button type='submit' variant='contained' disabled={isBusy}>
                Submit
              </Button>
            </Box>
          )}
          {!showFormActions && <Box component='span' sx={{display: 'none'}} />}
        </Form>
      </Box>
      {showSubmissionFeedback && isBusy && <CircularProgress />}
      {showSubmissionFeedback && cloneError && (
        <Alert severity='error'>{cloneError}</Alert>
      )}
      {showSubmissionFeedback && isError && (
        <Alert severity='error'>{error.message}</Alert>
      )}
    </Stack>
  )
}

export default ActionForm
