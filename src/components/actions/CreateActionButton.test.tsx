import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import CreateActionButton from './CreateActionButton'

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

vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showSnackbar: vi.fn(),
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

describe('CreateActionButton', () => {
  beforeEach(() => {
    mockActionForm.mockClear()
  })

  it('does not auto-advance after selecting an action', async () => {
    const user = userEvent.setup()

    render(<CreateActionButton />)

    await user.click(screen.getByRole('button', {name: 'Run action'}))
    expect(screen.getByText('No action selected')).toBeInTheDocument()
    expect(screen.getByText('Select an action to run')).toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: 'Select from table'}))

    expect(screen.getAllByText('Test Action').length).toBeGreaterThan(0)
    expect(screen.getByText('Select an action to run')).toBeInTheDocument()
    expect(screen.queryByTestId('action-form')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: 'Next'}))
    expect(screen.getByTestId('action-form')).toBeInTheDocument()
    expect(mockActionForm).toHaveBeenCalledWith(
      expect.objectContaining({
        schema: mockSchema.json_schema,
        uiSchema: mockSchema.uiSchema,
      }),
    )
  })
})
