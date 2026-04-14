import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, vi} from 'vitest'

import ActionUserInputBanner from './ActionUserInputBanner'

const useActionSchemasMock = vi.fn()
const userInputDialogMock = vi.fn()

vi.mock('../../hooks/useActions', async () => {
  const actual = await vi.importActual<typeof import('../../hooks/useActions')>(
    '../../hooks/useActions',
  )
  return {
    ...actual,
    useActionSchemas: () => useActionSchemasMock(),
  }
})

vi.mock('./UserInputDialog', () => ({
  default: (props: Record<string, unknown>) => {
    userInputDialogMock(props)
    if (!props.open) return null
    return <div data-testid='user-input-dialog'>{String(props.signalName)}</div>
  },
}))

describe('ActionUserInputBanner', () => {
  beforeEach(() => {
    useActionSchemasMock.mockReset()
    userInputDialogMock.mockReset()
    useActionSchemasMock.mockReturnValue({data: []})
  })

  it('should not render when there are no pending requests', () => {
    render(
      <ActionUserInputBanner
        actionId='action-1'
        actionInstanceId='instance-1'
        requests={[]}
      />,
    )

    expect(screen.queryByText('Pending User Input')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', {name: /provide input/i})).toBeNull()
  })

  it('should show pending information and open dialog for first request', async () => {
    useActionSchemasMock.mockReturnValue({
      data: [
        {
          action_id: 'action-1',
          json_schema: {type: 'object'},
          signals: [{approve_number: {type: 'integer'}}],
        },
      ],
    })

    render(
      <ActionUserInputBanner
        actionId='action-1'
        actionInstanceId='instance-1'
        requests={[
          {
            signal_fn_name: 'approve_number',
            description: 'Please approve or reject number 14.',
          },
          {
            signal_fn_name: 'confirm_value',
            description: 'Second request',
          },
        ]}
      />,
    )

    expect(screen.getByText('Pending User Input')).toBeInTheDocument()
    expect(
      screen.getByText('Please approve or reject number 14.'),
    ).toBeInTheDocument()
    expect(screen.getByText('1 more pending request.')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', {name: /provide input/i}))

    expect(screen.getByTestId('user-input-dialog')).toHaveTextContent(
      'approve_number',
    )
    expect(userInputDialogMock).toHaveBeenCalled()
    const lastProps = userInputDialogMock.mock.calls.at(-1)?.[0] as Record<
      string,
      unknown
    >
    expect(lastProps.actionInstanceId).toBe('instance-1')
    expect(lastProps.schema).toEqual({type: 'integer'})
  })
})
