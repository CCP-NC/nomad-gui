import {act, fireEvent, render, screen, waitFor} from '@testing-library/react'
import type {ReactNode} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import GroupPage from './GroupPage'

type GuardProps = {
  children: ReactNode
  isChanged: boolean
  onDiscard: () => void
  onSave: () => Promise<boolean>
}

const mocks = vi.hoisted(() => ({
  guardProps: undefined as GuardProps | undefined,
  mutateAsync: vi.fn(),
  showError: vi.fn(),
}))

vi.mock('@tanstack/react-query', () => ({
  useSuspenseQuery: () => ({
    data: {
      group_id: 'group-1',
      group_name: 'Original group',
      description: 'Original description',
      members_info: [{user_id: 'user-1', role: 'owner'}],
    },
  }),
}))

vi.mock('../../api/mutations', () => ({
  useGroupEdit: () => ({
    mutateAsync: mocks.mutateAsync,
    isPending: false,
  }),
}))
vi.mock('../../api/queries', () => ({
  getGroupOptions: () => ({}),
}))

vi.mock('../../api/useApi', () => ({default: () => ({})}))
vi.mock('../../hooks/useAuth', () => ({
  default: () => ({user: {profile: {sub: 'user-1'}}}),
}))
vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showError: mocks.showError}),
}))
vi.mock('../../routes/groups/$groupId', () => ({
  Route: {useParams: () => ({groupId: 'group-1'})},
}))

vi.mock('../../components/navigation/UnsavedChangesGuard', () => ({
  default: (props: GuardProps) => {
    mocks.guardProps = props
    return props.children
  },
}))
vi.mock('../../components/page/Page', () => ({
  default: ({children}: {children: ReactNode}) => <div>{children}</div>,
}))
vi.mock('../../components/page/PageContent', () => ({
  PageContent: ({children}: {children: ReactNode}) => <div>{children}</div>,
}))
vi.mock('../../components/page/PageHeader', () => ({
  PageHeader: ({actions}: {actions: ReactNode}) => <div>{actions}</div>,
  PageHeaderValueTitle: () => null,
}))
vi.mock('./GroupEditor', () => ({
  default: ({
    onChange,
  }: {
    onChange: (field: string, value: unknown) => void
  }) => (
    <button onClick={() => onChange('group_name', 'Changed group')}>
      Edit group
    </button>
  ),
}))
vi.mock('./GroupOwnershipActionButton', () => ({default: () => null}))
vi.mock('./GroupTransferOwnershipButton', () => ({default: () => null}))

describe('GroupPage unsaved changes', () => {
  beforeEach(() => {
    mocks.guardProps = undefined
    mocks.mutateAsync.mockReset()
    mocks.showError.mockReset()
  })

  it('reports edits to the shared guard and discards them', async () => {
    render(<GroupPage />)

    expect(mocks.guardProps?.isChanged).toBe(false)
    fireEvent.click(screen.getByRole('button', {name: 'Edit group'}))
    await waitFor(() => expect(mocks.guardProps?.isChanged).toBe(true))

    act(() => mocks.guardProps?.onDiscard())
    await waitFor(() => expect(mocks.guardProps?.isChanged).toBe(false))
  })

  it('saves through the shared guard before clearing dirty state', async () => {
    mocks.mutateAsync.mockResolvedValue(undefined)
    render(<GroupPage />)
    fireEvent.click(screen.getByRole('button', {name: 'Edit group'}))

    await act(async () => {
      expect(await mocks.guardProps?.onSave()).toBe(true)
    })

    expect(mocks.mutateAsync).toHaveBeenCalledWith({
      group_name: 'Changed group',
      description: 'Original description',
      members_info: [{user_id: 'user-1', role: 'owner'}],
    })
    expect(mocks.guardProps?.isChanged).toBe(false)
  })

  it('keeps dirty state when the user edits during an in-flight save', async () => {
    let resolveSave: (value?: unknown) => void = () => {}
    mocks.mutateAsync.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSave = resolve
        }),
    )
    render(<GroupPage />)
    fireEvent.click(screen.getByRole('button', {name: 'Edit group'}))
    await waitFor(() => expect(mocks.guardProps?.isChanged).toBe(true))

    let saveResult: Promise<boolean | undefined> = Promise.resolve(undefined)
    act(() => {
      saveResult = mocks.guardProps?.onSave() ?? saveResult
    })

    fireEvent.click(screen.getByRole('button', {name: 'Edit group'}))
    await waitFor(() => expect(mocks.guardProps?.isChanged).toBe(true))

    await act(async () => {
      resolveSave()
      await saveResult
    })

    expect(mocks.guardProps?.isChanged).toBe(true)
  })

  it('keeps dirty state and reports an error when saving fails', async () => {
    const error = new Error('Save failed')
    mocks.mutateAsync.mockRejectedValue(error)
    render(<GroupPage />)
    fireEvent.click(screen.getByRole('button', {name: 'Edit group'}))

    await act(async () => {
      expect(await mocks.guardProps?.onSave()).toBe(false)
    })

    expect(mocks.showError).toHaveBeenCalledWith(error)
    expect(mocks.guardProps?.isChanged).toBe(true)
  })
})
