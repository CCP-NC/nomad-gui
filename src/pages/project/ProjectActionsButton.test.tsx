import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import * as useActions from '../../hooks/useActions'
import ProjectActionsButton from './ProjectActionsButton'

const mockSchemas = [
  {
    action_id: 'action1',
    name: 'Action 1',
    description: 'Description 1',
    plugin_package: 'plugin1',
    task_queue: 'queue1',
    json_schema: {
      properties: {
        upload_id: {
          type: 'string',
        },
      },
    },
  },
  {
    action_id: 'action2',
    name: 'Action 2',
    description: 'Description 2',
    plugin_package: 'plugin2',
    task_queue: 'queue2',
    json_schema: {
      properties: {},
    },
  },
]

const queryClient = new QueryClient()

describe('ProjectActionsButton', () => {
  it('does not render the button if there are no actions with upload_id', () => {
    vi.spyOn(useActions, 'useActionSchemas').mockReturnValue({
      data: [mockSchemas[1]],
      isLoading: false,
      isError: false,
      error: null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)

    render(
      <QueryClientProvider client={queryClient}>
        <ProjectActionsButton projectId='test-upload-id' />
      </QueryClientProvider>,
    )

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('renders the button if there are actions with upload_id', () => {
    vi.spyOn(useActions, 'useActionSchemas').mockReturnValue({
      data: mockSchemas,
      isLoading: false,
      isError: false,
      error: null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)

    render(
      <QueryClientProvider client={queryClient}>
        <ProjectActionsButton projectId='test-upload-id' />
      </QueryClientProvider>,
    )

    expect(
      screen.getByRole('button', {name: /run action/i}),
    ).toBeInTheDocument()
  })

  it('opens the menu when the button is clicked', async () => {
    vi.spyOn(useActions, 'useActionSchemas').mockReturnValue({
      data: mockSchemas,
      isLoading: false,
      isError: false,
      error: null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)

    render(
      <QueryClientProvider client={queryClient}>
        <ProjectActionsButton projectId='test-upload-id' />
      </QueryClientProvider>,
    )

    await userEvent.click(screen.getByRole('button', {name: /run action/i}))

    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('renders the correct menu items', async () => {
    vi.spyOn(useActions, 'useActionSchemas').mockReturnValue({
      data: mockSchemas,
      isLoading: false,
      isError: false,
      error: null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)

    render(
      <QueryClientProvider client={queryClient}>
        <ProjectActionsButton projectId='test-upload-id' />
      </QueryClientProvider>,
    )

    await userEvent.click(screen.getByRole('button', {name: /run action/i}))

    expect(
      screen.getByRole('menuitem', {name: /action 1/i}),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('menuitem', {name: /action 2/i}),
    ).not.toBeInTheDocument()
  })

  it('opens the modal when a menu item is clicked', async () => {
    vi.spyOn(useActions, 'useActionSchemas').mockReturnValue({
      data: mockSchemas,
      isLoading: false,
      isError: false,
      error: null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)

    render(
      <QueryClientProvider client={queryClient}>
        <ProjectActionsButton projectId='test-upload-id' />
      </QueryClientProvider>,
    )

    await userEvent.click(screen.getByRole('button', {name: /run action/i}))
    await userEvent.click(screen.getByRole('menuitem', {name: /action 1/i}))

    expect(await screen.findByTestId('action-modal')).toBeInTheDocument()
  })
})
