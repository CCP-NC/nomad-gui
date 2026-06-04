import {render, screen, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, vi} from 'vitest'

import ActionInstanceControls from './ActionInstanceControls'

const mutate = vi.fn()
const stopActionState = {
  mutate,
  isPending: false,
  error: null as Error | null,
}

vi.mock('../../api/mutations', () => ({
  useStopAction: () => stopActionState,
}))

vi.mock('./RunActionDialog', () => ({
  default: ({
    open,
    initialActionId,
    initialFormData,
    initialActionInstanceId,
  }: {
    open: boolean
    initialActionId?: string
    initialFormData?: Record<string, unknown>
    initialActionInstanceId?: string
  }) =>
    open ? (
      <div data-testid='recreate-dialog'>
        recreate:{initialActionId}:{initialActionInstanceId}:
        {JSON.stringify(initialFormData ?? {})}
      </div>
    ) : null,
}))

describe('ActionInstanceControls', () => {
  beforeEach(() => {
    mutate.mockReset()
    stopActionState.isPending = false
    stopActionState.error = null
  })

  it('should render recreate and stop icon buttons for running actions', () => {
    render(
      <ActionInstanceControls
        instanceId='instance-1'
        actionId='action-1'
        status='RUNNING'
      />,
    )
    expect(
      screen.getByRole('button', {name: /recreate action/i}),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: /stop action/i}),
    ).toBeInTheDocument()
  })

  it('should hide stop icon when action is not running', () => {
    render(
      <ActionInstanceControls
        instanceId='instance-1'
        actionId='action-1'
        status='SUCCESS'
      />,
    )
    expect(
      screen.getByRole('button', {name: /recreate action/i}),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', {name: /stop action/i}),
    ).not.toBeInTheDocument()
  })

  it('should open the create action dialog when recreate icon is clicked', async () => {
    render(
      <ActionInstanceControls
        instanceId='instance-1'
        actionId='action-1'
        status='SUCCESS'
        inputData={{foo: 'bar'}}
      />,
    )

    await userEvent.click(
      screen.getByRole('button', {name: /recreate action/i}),
    )

    expect(screen.getByTestId('recreate-dialog')).toHaveTextContent(
      /recreate:action-1:instance-1:\s*\{"foo":"bar"\}/,
    )
  })

  it('should require confirmation before stopping action', async () => {
    render(
      <ActionInstanceControls
        instanceId='instance-1'
        actionId='action-1'
        status='RUNNING'
      />,
    )

    await userEvent.click(screen.getByRole('button', {name: /stop action/i}))
    expect(mutate).not.toHaveBeenCalled()

    const dialog = screen.getByRole('dialog')
    await userEvent.click(
      within(dialog).getByRole('button', {name: /stop action/i}),
    )
    expect(mutate).toHaveBeenCalledWith('instance-1')
  })

  it('should not stop action when stop confirmation is cancelled', async () => {
    render(
      <ActionInstanceControls
        instanceId='instance-1'
        actionId='action-1'
        status='RUNNING'
      />,
    )

    await userEvent.click(screen.getByRole('button', {name: /stop action/i}))
    const dialog = screen.getByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', {name: /cancel/i}))
    expect(mutate).not.toHaveBeenCalled()
  })
})
