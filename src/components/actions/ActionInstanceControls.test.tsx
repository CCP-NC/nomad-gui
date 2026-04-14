import {render, screen, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, vi} from 'vitest'

import {ActionSchema} from '../../hooks/useActions'
import ActionInstanceControls from './ActionInstanceControls'

const navigate = vi.fn()
const mutate = vi.fn()
const stopActionState = {
  mutate,
  isPending: false,
  error: null as Error | null,
}

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigate,
}))

vi.mock('../../api/mutations', () => ({
  useStopAction: () => stopActionState,
}))

vi.mock('./ActionDialog', () => ({
  default: ({open}: {open: boolean}) =>
    open ? <div>Action Dialog Open</div> : null,
}))

describe('ActionInstanceControls', () => {
  beforeEach(() => {
    navigate.mockReset()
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

  it('should navigate to recreate route when recreate icon is clicked', async () => {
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

    expect(navigate).toHaveBeenCalledTimes(1)
    const navigateArg = navigate.mock.calls[0][0]
    expect(navigateArg.to).toBe('/actions/new')
    expect(navigateArg.search).toEqual({actionId: 'action-1'})
    expect(navigateArg.state).toEqual(expect.any(Function))
  })

  it('should open action dialog on recreate when schema is provided', async () => {
    const recreateSchema: ActionSchema = {
      action_id: 'action-1',
      name: 'Action',
      description: 'desc',
      plugin_package: 'pkg',
      task_queue: 'default',
      json_schema: {type: 'object', properties: {}},
      uiSchema: {},
    }

    render(
      <ActionInstanceControls
        instanceId='instance-1'
        actionId='action-1'
        status='SUCCESS'
        recreateActionSchema={recreateSchema}
      />,
    )

    await userEvent.click(
      screen.getByRole('button', {name: /recreate action/i}),
    )
    expect(screen.getByText('Action Dialog Open')).toBeInTheDocument()
    expect(navigate).not.toHaveBeenCalled()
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
