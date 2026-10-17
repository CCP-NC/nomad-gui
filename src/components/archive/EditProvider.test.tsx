import {ThemeProvider, createTheme} from '@mui/material/styles'
import {fireEvent, render, screen} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {PageActions} from '../page/PageActions'
import {EditProvider} from './EditProvider'
import EditRedo from './EditRedo'
import EditUndo from './EditUndo'

const mocks = vi.hoisted(() => ({
  undo: vi.fn(),
  redo: vi.fn(),
  changeStack: [] as Array<{path: string}>,
  redoStack: [] as Array<{path: string}>,
}))

vi.mock('./useArchive', () => ({
  default: () => ({changeStack: mocks.changeStack}),
  useArchiveChanges: () => ({...mocks, clearChangeStack: vi.fn()}),
  useArchiveProperty: () => ({
    value: undefined,
    getDefinition: () => undefined,
  }),
}))

vi.mock('@tanstack/react-router', () => ({
  useParams: () => ({entryId: 'entry-id'}),
}))
vi.mock('../../api/mutations', () => ({
  useArchiveEdit: () => ({mutateAsync: vi.fn(), isPending: false}),
}))
vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showSnackbar: vi.fn(), showError: vi.fn()}),
}))

function Toolbar({enabled = true}: {enabled?: boolean}) {
  const buttons = (
    <>
      <EditUndo />
      <EditRedo />
    </>
  )
  return (
    <ThemeProvider theme={createTheme()}>
      <EditProvider enabled={enabled}>
        <PageActions xs={{right: buttons}} md={{right: buttons}} />
      </EditProvider>
      <input aria-label='Field' />
      <div contentEditable aria-label='Rich text' />
    </ThemeProvider>
  )
}

function press(key: string, shiftKey = false, target: Element = document.body) {
  fireEvent.keyDown(target, {
    key,
    code: `Key${key.toUpperCase()}`,
    ctrlKey: true,
    shiftKey,
  })
  fireEvent.keyUp(target, {key, code: `Key${key.toUpperCase()}`})
}

describe('EditProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.changeStack = [{path: 'data/name'}, {path: 'data/location'}]
    mocks.redoStack = [{path: 'data/name'}, {path: 'data/location'}]
  })

  it('undoes and redoes once per keypress with multiple responsive button layouts mounted', () => {
    render(<Toolbar />)
    expect(
      screen.getAllByRole('button', {name: /Undo \(/, hidden: true}),
    ).toHaveLength(2)
    expect(
      screen.getAllByRole('button', {name: /Redo \(/, hidden: true}),
    ).toHaveLength(2)

    press('z')
    expect(mocks.undo).toHaveBeenCalledTimes(1)
    expect(mocks.redo).not.toHaveBeenCalled()

    press('z', true)
    expect(mocks.redo).toHaveBeenCalledTimes(1)
    expect(mocks.undo).toHaveBeenCalledTimes(1)

    press('y')
    expect(mocks.redo).toHaveBeenCalledTimes(2)
  })

  it('does not register shortcuts when editing is disabled', () => {
    render(<Toolbar enabled={false} />)
    press('z')
    press('z', true)
    press('y')
    expect(mocks.undo).not.toHaveBeenCalled()
    expect(mocks.redo).not.toHaveBeenCalled()
  })

  it('updates availability when history changes', () => {
    mocks.changeStack = []
    mocks.redoStack = []
    const {rerender} = render(<Toolbar />)
    press('z')
    press('z', true)
    expect(mocks.undo).not.toHaveBeenCalled()
    expect(mocks.redo).not.toHaveBeenCalled()

    mocks.changeStack = [{path: 'data/name'}]
    mocks.redoStack = [{path: 'data/location'}]
    rerender(<Toolbar />)
    press('z')
    press('z', true)
    expect(mocks.undo).toHaveBeenCalledTimes(1)
    expect(mocks.redo).toHaveBeenCalledTimes(1)
  })

  it('preserves local undo and redo in inputs and rich text editors', () => {
    render(<Toolbar />)
    // jsdom does not implement HTMLElement.isContentEditable.
    Object.defineProperty(
      screen.getByLabelText('Rich text'),
      'isContentEditable',
      {
        value: true,
      },
    )
    for (const target of [
      screen.getByLabelText('Field'),
      screen.getByLabelText('Rich text'),
    ]) {
      press('z', false, target)
      press('z', true, target)
      press('y', false, target)
    }
    expect(mocks.undo).not.toHaveBeenCalled()
    expect(mocks.redo).not.toHaveBeenCalled()
  })
})
