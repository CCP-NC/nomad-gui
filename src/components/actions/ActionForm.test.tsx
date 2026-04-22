import {RJSFSchema} from '@rjsf/utils'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import ActionForm from './ActionForm'

const mockMutate = vi.fn()

vi.mock('../../api/mutations', () => ({
  useActionSubmit: () => ({
    mutate: mockMutate,
    isPending: false,
    isError: false,
    error: null,
    isSuccess: false,
    data: null,
  }),
}))

vi.mock('@rjsf/validator-ajv8', () => ({
  default: {
    validateFormData: () => ({errors: []}),
  },
}))

describe('ActionForm', () => {
  const schema: RJSFSchema = {
    type: 'object',
    properties: {
      name: {
        type: 'string',
      },
    },
  }

  it('should render the form', () => {
    render(<ActionForm schema={schema} actionId='test_action' />)
    expect(screen.getByLabelText('name')).toBeInTheDocument()
  })

  it('should call mutate on submit', async () => {
    render(<ActionForm schema={schema} actionId='test_action' />)
    await userEvent.type(screen.getByLabelText('name'), 'test name')
    await userEvent.click(screen.getByRole('button', {name: /submit/i}))
    expect(mockMutate).toHaveBeenCalledWith(
      {
        actionId: 'test_action',
        payload: {data: {name: 'test name'}},
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
      }),
    )
  })

  it('should call onCancel when cancel button is clicked', async () => {
    const onCancel = vi.fn()
    render(
      <ActionForm schema={schema} actionId='test_action' onCancel={onCancel} />,
    )
    await userEvent.click(screen.getByRole('button', {name: /cancel/i}))
    expect(onCancel).toHaveBeenCalled()
  })

  it('should not render cancel button when onCancel is not provided', () => {
    render(<ActionForm schema={schema} actionId='test_action' />)
    expect(
      screen.queryByRole('button', {name: /cancel/i}),
    ).not.toBeInTheDocument()
  })
})
