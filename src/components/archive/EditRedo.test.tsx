import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import EditRedo from './EditRedo'

const mocks = vi.hoisted(() => ({
  redo: vi.fn(),
  redoStack: [] as Array<{path: string}>,
}))

vi.mock('./useArchive', () => ({
  useArchiveChanges: () => ({
    redo: mocks.redo,
    redoStack: mocks.redoStack,
  }),
}))

describe('EditRedo', () => {
  it('renders disabled with tooltip when redoStack is empty', async () => {
    mocks.redoStack = []
    mocks.redo.mockClear()

    render(<EditRedo />)

    const button = screen.getByRole('button', {name: /Redo \(/i})
    expect(button).toBeDisabled()

    const wrapper = button.closest('span')!
    await userEvent.hover(wrapper)
    expect(
      await screen.findByRole('tooltip', {name: /Nothing to redo \(/i}),
    ).toBeInTheDocument()
  })

  it('renders enabled and triggers redo on click when changes exist', async () => {
    mocks.redoStack = [{path: 'data/name'}]
    mocks.redo.mockClear()

    render(<EditRedo />)

    const button = screen.getByRole('button', {name: /Redo \(/i})
    expect(button).toBeEnabled()

    await userEvent.hover(button)
    expect(
      await screen.findByRole('tooltip', {name: /^Redo \(/i}),
    ).toBeInTheDocument()

    // Click triggers redo
    await userEvent.click(button)
    expect(mocks.redo).toHaveBeenCalledTimes(1)
  })
})
