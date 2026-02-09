import {Alert, Box, Button, CircularProgress, Link, Stack} from '@mui/material'
import {IChangeEvent} from '@rjsf/core'
import Form from '@rjsf/mui'
import {Templates, Widgets} from '@rjsf/mui'
import {BaseInputTemplateProps, RJSFSchema, WidgetProps} from '@rjsf/utils'
import validator from '@rjsf/validator-ajv8'
import {Link as RouterLink} from '@tanstack/react-router'
import {ComponentType, FormEvent} from 'react'

import {useActionSubmit} from '../../api/mutations'
import {JSONObject} from '../../utils/types'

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

type ActionFormProps = {
  schema: RJSFSchema
  formData?: JSONObject
  actionId: string
  onCancel?: () => void
}

function ActionForm({schema, formData, actionId, onCancel}: ActionFormProps) {
  const {mutate, isPending, isError, error, isSuccess, data} = useActionSubmit()

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const onSubmit = (data: IChangeEvent, _e: FormEvent<HTMLFormElement>) => {
    mutate({actionId, payload: {data: data.formData}})
  }
  const widgets = {
    CheckboxWidget: Widgets.RadioWidget,
    SelectWidget: FilledSelectWidget,
  }

  const templates = {
    BaseInputTemplate: FilledTextFieldTemplate,
  }

  return (
    <Stack spacing={2}>
      <Form
        formData={formData}
        schema={schema}
        validator={validator}
        onSubmit={onSubmit}
        widgets={widgets}
        templates={templates}
        disabled={isPending}
      >
        <Box sx={{display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2}}>
          {onCancel && (
            <Button variant='outlined' onClick={onCancel} disabled={isPending}>
              Cancel
            </Button>
          )}
          <Button type='submit' variant='contained' disabled={isPending}>
            Submit
          </Button>
        </Box>
      </Form>
      {isPending && <CircularProgress />}
      {isError && <Alert severity='error'>{error.message}</Alert>}
      {isSuccess && (
        <Alert severity='success'>
          Action created with id:{' '}
          <Link
            component={RouterLink}
            to={`/actions/${data.action_instance_id}`}
          >
            {data.action_instance_id}
          </Link>
        </Alert>
      )}
    </Stack>
  )
}

export default ActionForm
