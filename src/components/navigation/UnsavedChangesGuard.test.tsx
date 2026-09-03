import {useBlocker} from '@tanstack/react-router'
import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import UnsavedChangesGuard from './UnsavedChangesGuard'

const blocker = vi.hoisted(() => ({
  status: 'blocked' as 'blocked' | 'unblocked',
  proceed: vi.fn(),
  reset: vi.fn(),
}))

vi.mock('@tanstack/react-router', () => ({
  useBlocker: vi.fn(() => blocker),
}))

describe('UnsavedChangesGuard', () => {
  beforeEach(() => {
    blocker.status = 'blocked'
    blocker.proceed.mockReset()
    blocker.reset.mockReset()
    vi.mocked(useBlocker).mockClear()
  })

  it('blocks route navigation and browser unload only when changed', () => {
    const props = {
      onDiscard: vi.fn(),
      onSave: vi.fn().mockResolvedValue(true),
    }
    const {rerender} = render(
      <UnsavedChangesGuard isChanged={false} {...props}>
        <div>Guarded content</div>
      </UnsavedChangesGuard>,
    )

    type BlockerOptions = {
      shouldBlockFn: () => boolean
      enableBeforeUnload: () => boolean
    }
    let options = vi.mocked(useBlocker).mock.calls.at(-1)?.[0] as
      | BlockerOptions
      | undefined
    expect(options?.shouldBlockFn).toBe(options?.enableBeforeUnload)
    expect(options?.shouldBlockFn()).toBe(false)
    expect(options?.enableBeforeUnload()).toBe(false)

    rerender(
      <UnsavedChangesGuard isChanged {...props}>
        <div>Guarded content</div>
      </UnsavedChangesGuard>,
    )

    options = vi.mocked(useBlocker).mock.calls.at(-1)?.[0] as
      | BlockerOptions
      | undefined
    expect(options?.shouldBlockFn).toBe(options?.enableBeforeUnload)
    expect(options?.shouldBlockFn()).toBe(true)
    expect(options?.enableBeforeUnload()).toBe(true)
  })

  it('stays on the current page when cancelled', () => {
    render(
      <UnsavedChangesGuard isChanged onDiscard={vi.fn()} onSave={vi.fn()}>
        <div>Guarded content</div>
      </UnsavedChangesGuard>,
    )

    fireEvent.click(screen.getByRole('button', {name: 'Cancel'}))

    expect(blocker.reset).toHaveBeenCalledOnce()
    expect(blocker.proceed).not.toHaveBeenCalled()
  })

  it('discards changes before proceeding', () => {
    const onDiscard = vi.fn()
    render(
      <UnsavedChangesGuard isChanged onDiscard={onDiscard} onSave={vi.fn()}>
        <div>Guarded content</div>
      </UnsavedChangesGuard>,
    )

    fireEvent.click(screen.getByRole('button', {name: 'Discard & leave'}))

    expect(onDiscard).toHaveBeenCalledOnce()
    expect(blocker.proceed).toHaveBeenCalledOnce()
  })

  it('only proceeds after changes are saved successfully', async () => {
    const onSave = vi.fn().mockResolvedValue(true)
    render(
      <UnsavedChangesGuard isChanged onDiscard={vi.fn()} onSave={onSave}>
        <div>Guarded content</div>
      </UnsavedChangesGuard>,
    )

    fireEvent.click(screen.getByRole('button', {name: 'Save & leave'}))

    await waitFor(() => expect(blocker.proceed).toHaveBeenCalledOnce())
    expect(onSave).toHaveBeenCalledOnce()
  })

  it('does not proceed when saving fails', async () => {
    const onSave = vi.fn().mockResolvedValue(false)
    render(
      <UnsavedChangesGuard isChanged onDiscard={vi.fn()} onSave={onSave}>
        <div>Guarded content</div>
      </UnsavedChangesGuard>,
    )

    fireEvent.click(screen.getByRole('button', {name: 'Save & leave'}))

    await waitFor(() => expect(onSave).toHaveBeenCalledOnce())
    expect(blocker.proceed).not.toHaveBeenCalled()
  })
})
