import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import RunActionDialog from './RunActionDialog'

const mockActionForm = vi.fn()

const mockSchema = {
  action_id: 'test.action',
  name: 'Test Action',
  description: 'This is a test action description.',
  json_schema: {
    type: 'object',
    properties: {},
  },
  uiSchema: {
    prompt: {
      'ui:widget': 'textarea',
      'ui:options': {rows: 5},
    },
  },
}

vi.mock('../../hooks/useActions', () => ({
  useActionSchemas: () => ({
    data: [mockSchema],
    isLoading: false,
  }),
}))

vi.mock('../userStorage/useUserStorage', () => ({
  useUserStorage: () => [[], vi.fn(), vi.fn(), true],
  useUserStorageEnabled: () => true,
}))

vi.mock('../userStorage/useUserStorageRecent', () => ({
  default: () => ({
    recent: [],
    add: vi.fn(),
    remove: vi.fn(),
    reset: vi.fn(),
    enabled: true,
  }),
}))

const mockShowError = vi.fn()
vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showSnackbar: vi.fn(),
    showError: mockShowError,
  }),
}))

vi.mock('./ActionsTable', () => ({
  default: ({onSelect}: {onSelect?: (schema: typeof mockSchema) => void}) => (
    <button type='button' onClick={() => onSelect?.(mockSchema)}>
      Select from table
    </button>
  ),
}))

vi.mock('./ActionForm', () => ({
  default: (props: unknown) => {
    mockActionForm(props)
    return <div data-testid='action-form'>Action form</div>
  },
}))

beforeEach(() => {
  mockActionForm.mockClear()
})

describe('RunActionDialog', () => {
  it('auto-advances to the form after selecting an action', async () => {
    const user = userEvent.setup()

    render(<RunActionDialog open={true} onClose={vi.fn()} />)

    expect(screen.getByText('Select an action to run')).toBeInTheDocument()
    expect(screen.queryByTestId('action-form')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: 'Select from table'}))

    expect(screen.getByTestId('action-form')).toBeInTheDocument()
    expect(screen.getByText('Fill the action input to run.')).toBeInTheDocument()
    expect(mockActionForm).toHaveBeenCalledWith(
      expect.objectContaining({
        schema: mockSchema.json_schema,
        uiSchema: mockSchema.uiSchema,
      }),
    )
  })

  it('navigates back from the form step to the selection step', async () => {
    const user = userEvent.setup()

    render(<RunActionDialog open={true} onClose={vi.fn()} />)

    await user.click(screen.getByRole('button', {name: 'Select from table'}))
    expect(screen.getByTestId('action-form')).toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: /back/i}))
    expect(
      screen.getByRole('button', {name: 'Select from table'}),
    ).toBeInTheDocument()
    expect(screen.queryByTestId('action-form')).not.toBeInTheDocument()
  })

  it('passes source action instance to the form when recreating an action', async () => {
    render(
      <RunActionDialog
        open={true}
        onClose={vi.fn()}
        initialActionId='test.action'
        initialActionInstanceId='source-instance-1'
        initialFormData={{image_file: {filename: 'old.png'}}}
      />,
    )

    await waitFor(() => expect(screen.getByTestId('action-form')).toBeInTheDocument())
    await waitFor(() =>
      expect(mockActionForm).toHaveBeenCalledWith(
        expect.objectContaining({
          actionId: 'test.action',
          sourceActionInstanceId: 'source-instance-1',
          formData: {image_file: {filename: 'old.png'}},
        }),
      ),
    )
  })

  it('calls onClose when Cancel is clicked', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(<RunActionDialog open={true} onClose={onClose} />)

    await user.click(screen.getByRole('button', {name: /cancel/i}))
    expect(onClose).toHaveBeenCalled()
  })
})
