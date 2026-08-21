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

const mockNavigate = vi.fn()
const mockBuildLocation = vi.fn(
  ({to, params}: {to: string; params?: Record<string, string>}) => {
    let href = to
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        href = href.replace(`$${key}`, value)
      })
    }
    return {href}
  },
)

vi.mock('@tanstack/react-router', () => ({
  useRouter: () => ({
    navigate: mockNavigate,
    buildLocation: mockBuildLocation,
  }),
}))

const mockShowSnackbar = vi.fn()
const mockShowError = vi.fn()
vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showSnackbar: mockShowSnackbar,
    showError: mockShowError,
  }),
}))

vi.mock('./ActionsList', () => ({
  default: ({onSelect}: {onSelect?: (schema: typeof mockSchema) => void}) => (
    <button type='button' onClick={() => onSelect?.(mockSchema)}>
      Select from list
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

    await user.click(screen.getByRole('button', {name: 'Select from list'}))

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

    await user.click(screen.getByRole('button', {name: 'Select from list'}))
    expect(screen.getByTestId('action-form')).toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: /back/i}))
    expect(
      screen.getByRole('button', {name: 'Select from list'}),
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

  it('shows success snackbar with action link and closes on success', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    mockShowSnackbar.mockClear()
    mockNavigate.mockClear()

    render(
      <RunActionDialog
        open={true}
        onClose={onClose}
        initialActionId='test.action'
      />,
    )

    await waitFor(() =>
      expect(screen.getByTestId('action-form')).toBeInTheDocument(),
    )

    // Call the onSuccess callback passed to ActionForm
    const actionFormProps = mockActionForm.mock.calls[0][0] as {
      onSuccess: (result: {action_instance_id: string}) => void
    }
    actionFormProps.onSuccess({action_instance_id: 'instance-456'})

    expect(onClose).toHaveBeenCalled()
    expect(mockShowSnackbar).toHaveBeenCalledTimes(1)

    const [snackbarContent, snackbarOptions] = mockShowSnackbar.mock.calls[0]
    expect(snackbarOptions).toEqual({
      variant: 'success',
      duration: 9000,
    })

    // Render the snackbar content in a standalone container without RouterProvider (matching SnackBar placement)
    const {container} = render(<div>{snackbarContent}</div>)
    const link = screen.getByRole('link', {name: 'View action'})
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/actions/instance-456')

    // Clicking the link triggers router.navigate
    await user.click(link)
    expect(mockNavigate).toHaveBeenCalledWith({
      to: '/actions/$instanceId',
      params: {instanceId: 'instance-456'},
    })
  })
})
