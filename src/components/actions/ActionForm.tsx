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
import {BaseInputTemplateProps, RJSFSchema, UiSchema, WidgetProps} from '@rjsf/utils'
import validator from '@rjsf/validator-ajv8'
import {ComponentType, FormEvent} from 'react'

import {useActionSubmit} from '../../api/mutations'
import {JSONObject} from '../../utils/types'
import {normalizeNullableAnyOfSchema} from './schemaNormalization'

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
}: ActionFormProps) {
  const {mutate, isPending, isError, error} = useActionSubmit()
  const normalizedSchema = normalizeNullableAnyOfSchema(schema)

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const onSubmit = (data: IChangeEvent, _e: FormEvent<HTMLFormElement>) => {
    mutate(
      {actionId, payload: {data: data.formData}},
      {
        onSuccess: (result) => {
          onSuccess?.(result)
        },
        onError: (error) => {
          onError?.(error)
        },
      },
    )
  }
  const widgets = {
    CheckboxWidget: ToggleWidget,
    SelectWidget: OutlinedSelectWidget,
  }

  const templates = {
    BaseInputTemplate: OutlinedTextFieldTemplate,
  }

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
          uiSchema={uiSchema}
          validator={validator}
          onSubmit={onSubmit}
          widgets={widgets}
          templates={templates}
          disabled={isPending}
        >
          {showFormActions && (
            <Box
              sx={{display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2}}
            >
              {onCancel && (
                <Button
                  variant='outlined'
                  onClick={onCancel}
                  disabled={isPending}
                >
                  Cancel
                </Button>
              )}
              <Button type='submit' variant='contained' disabled={isPending}>
                Submit
              </Button>
            </Box>
          )}
          {!showFormActions && <Box component='span' sx={{display: 'none'}} />}
        </Form>
      </Box>
      {showSubmissionFeedback && isPending && <CircularProgress />}
      {showSubmissionFeedback && isError && (
        <Alert severity='error'>{error.message}</Alert>
      )}
    </Stack>
  )
}

export default ActionForm
