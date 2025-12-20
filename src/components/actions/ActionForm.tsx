import {Alert, CircularProgress, Link, Stack} from '@mui/material'
import {IChangeEvent} from '@rjsf/core'
import Form from '@rjsf/mui'
import {Widgets} from '@rjsf/mui'
import {RJSFSchema} from '@rjsf/utils'
import validator from '@rjsf/validator-ajv8'
import {Link as RouterLink} from '@tanstack/react-router'
import {FormEvent} from 'react'

import {useActionSubmit} from '../../hooks/useActions'
import {JSONObject} from '../../utils/types'

type ActionFormProps = {
  schema: RJSFSchema
  formData?: JSONObject
  actionId: string
}

function ActionForm({schema, formData, actionId}: ActionFormProps) {
  const {mutate, isPending, isError, error, isSuccess, data} = useActionSubmit()

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const onSubmit = (data: IChangeEvent, _e: FormEvent<HTMLFormElement>) => {
    mutate({actionId, payload: {data: data.formData}})
  }
  const widgets = {
    CheckboxWidget: Widgets.RadioWidget,
  }

  return (
    <Stack spacing={2}>
      <Form
        formData={formData}
        schema={schema}
        validator={validator}
        onSubmit={onSubmit}
        widgets={widgets}
        disabled={isPending}
      />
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
