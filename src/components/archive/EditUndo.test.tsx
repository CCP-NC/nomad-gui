import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import EditUndo from './EditUndo'

const mocks = vi.hoisted(() => ({
  undo: vi.fn(),
  changeStack: [] as Array<{path: string}>,
}))

vi.mock('./useArchive', () => ({
  useArchiveChanges: () => ({
    undo: mocks.undo,
    changeStack: mocks.changeStack,
  }),
}))

describe('EditUndo', () => {
  it('renders disabled with tooltip when changeStack is empty', async () => {
    mocks.changeStack = []
    mocks.undo.mockClear()

    render(<EditUndo />)

    const button = screen.getByRole('button', {name: /Undo \(/i})
    expect(button).toBeDisabled()

    const wrapper = button.closest('span')!
    await userEvent.hover(wrapper)
    expect(
      await screen.findByRole('tooltip', {name: /Nothing to undo \(/i}),
    ).toBeInTheDocument()
  })

  it('renders enabled and triggers undo on click when changes exist', async () => {
    mocks.changeStack = [{path: 'data/name'}]
    mocks.undo.mockClear()

    render(<EditUndo />)

    const button = screen.getByRole('button', {name: /Undo \(/i})
    expect(button).toBeEnabled()

    await userEvent.hover(button)
    expect(
      await screen.findByRole('tooltip', {name: /^Undo \(/i}),
    ).toBeInTheDocument()

    // Click triggers undo
    await userEvent.click(button)
    expect(mocks.undo).toHaveBeenCalledTimes(1)
  })
})
