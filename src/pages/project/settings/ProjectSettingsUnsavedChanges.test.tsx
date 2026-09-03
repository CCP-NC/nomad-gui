import {act, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {useState} from 'react'
import type {ReactNode} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {
  ProjectSettingsUnsavedChangesProvider,
  useProjectSettingsUnsavedChanges,
} from './ProjectSettingsUnsavedChanges'

type GuardProps = {
  children: ReactNode
  isChanged: boolean
  onDiscard: () => void
  onSave: () => Promise<boolean>
}

const guard = vi.hoisted(() => ({props: undefined as GuardProps | undefined}))

vi.mock('../../../components/navigation/UnsavedChangesGuard', () => ({
  default: (props: GuardProps) => {
    guard.props = props
    return props.children
  },
}))

function SettingsForm({
  onDiscard,
  onSave,
}: {
  onDiscard: () => void
  onSave: () => Promise<boolean>
}) {
  const [isChanged, setIsChanged] = useState(false)
  const discard = () => {
    onDiscard()
    setIsChanged(false)
  }
  const save = async () => {
    const saved = await onSave()
    if (saved) setIsChanged(false)
    return saved
  }

  useProjectSettingsUnsavedChanges(isChanged, {
    onDiscard: discard,
    onSave: save,
  })

  return <button onClick={() => setIsChanged(true)}>Change setting</button>
}

describe('ProjectSettingsUnsavedChangesProvider', () => {
  beforeEach(() => {
    guard.props = undefined
  })

  it('forwards dirty state from the active settings subpage', async () => {
    render(
      <ProjectSettingsUnsavedChangesProvider>
        <SettingsForm onDiscard={vi.fn()} onSave={vi.fn()} />
      </ProjectSettingsUnsavedChangesProvider>,
    )

    expect(guard.props?.isChanged).toBe(false)
    fireEvent.click(screen.getByRole('button', {name: 'Change setting'}))

    await waitFor(() => expect(guard.props?.isChanged).toBe(true))
  })

  it('uses the active subpage discard handler', async () => {
    const onDiscard = vi.fn()
    render(
      <ProjectSettingsUnsavedChangesProvider>
        <SettingsForm onDiscard={onDiscard} onSave={vi.fn()} />
      </ProjectSettingsUnsavedChangesProvider>,
    )

    fireEvent.click(screen.getByRole('button', {name: 'Change setting'}))
    await waitFor(() => expect(guard.props?.isChanged).toBe(true))
    act(() => guard.props?.onDiscard())

    expect(onDiscard).toHaveBeenCalledOnce()
    await waitFor(() => expect(guard.props?.isChanged).toBe(false))
  })

  it('only clears dirty state after a successful save', async () => {
    const onSave = vi
      .fn<() => Promise<boolean>>()
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true)
    render(
      <ProjectSettingsUnsavedChangesProvider>
        <SettingsForm onDiscard={vi.fn()} onSave={onSave} />
      </ProjectSettingsUnsavedChangesProvider>,
    )

    fireEvent.click(screen.getByRole('button', {name: 'Change setting'}))
    await waitFor(() => expect(guard.props?.isChanged).toBe(true))

    await act(async () => {
      expect(await guard.props?.onSave()).toBe(false)
    })
    expect(guard.props?.isChanged).toBe(true)

    await act(async () => {
      expect(await guard.props?.onSave()).toBe(true)
    })
    await waitFor(() => expect(guard.props?.isChanged).toBe(false))
  })
})
