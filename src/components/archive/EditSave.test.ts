import {
  fireEvent,
  render as renderComponent,
  screen,
  waitFor,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {ReactElement, createElement} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {ApiError} from '../../api/ApiProvider'
import {MSectionResponse} from '../../models/graphResponseModels'
import {ACTIONS, registerAction} from '../../shortcuts'
import {
  Quantity,
  Section,
  SubSection,
  quantityMDef,
  subSectionMDef,
} from '../../utils/metainfo'
import {EditProvider, getMissingRequiredQuantities} from './EditProvider'
import EditSave from './EditSave'

function render(component: ReactElement) {
  return renderComponent(component, {wrapper: EditProvider})
}

const mocks = vi.hoisted(() => ({
  currentSection: undefined as MSectionResponse | undefined,
  saveChanges: vi.fn(),
  showSnackbar: vi.fn(),
  showError: vi.fn(),
}))

vi.mock('@tanstack/react-router', () => ({
  useParams: () => ({entryId: 'entry-id'}),
}))
vi.mock('../../api/mutations', () => ({
  useArchiveEdit: () => ({mutateAsync: mocks.saveChanges, isPending: false}),
}))
vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showSnackbar: mocks.showSnackbar,
    showError: mocks.showError,
  }),
}))
vi.mock('./useArchive', () => ({
  default: () => ({changeStack: [{path: 'data/measurement/method'}]}),
  useArchiveProperty: () => ({
    value: mocks.currentSection,
    getDefinition: () => undefined,
  }),
  useArchiveChanges: () => ({
    changeStack: [{path: 'data/measurement/method'}],
    clearChangeStack: vi.fn(),
    redoStack: [],
    undo: vi.fn(),
    redo: vi.fn(),
  }),
}))

afterEach(() => {
  registerAction(ACTIONS.SAVE)
})

function createRequiredQuantity(name = 'method'): Quantity {
  return {
    m_def: quantityMDef,
    name,
    type: {type_kind: 'python', type_data: 'str'},
    shape: [],
    more: {label: name, required: true},
  }
}

function createSection(
  name: string,
  quantities: Quantity[],
  subSections: SubSection[] = [],
): Section {
  return {
    m_def: `test.${name}`,
    name,
    m_raw: {},
    m_resolved: true,
    base_sections: [],
    quantities,
    sub_sections: subSections,
    all_base_sections: [],
    all_quantities: Object.fromEntries(
      quantities.map((quantity) => [quantity.name, quantity]),
    ),
    all_sub_sections: Object.fromEntries(
      subSections.map((subSection) => [subSection.name, subSection]),
    ),
    all_properties: Object.fromEntries(
      [...quantities, ...subSections].map((property) => [
        property.name,
        {
          ...property,
          m_type: quantities.includes(property as Quantity)
            ? 'quantity'
            : 'sub_section',
        },
      ]),
    ),
  }
}

describe('getMissingRequiredQuantities', () => {
  it('does not inspect required quantities in a non-repeating subsection', () => {
    const measurement = createSection('MeasurementEln', [
      createRequiredQuantity(),
    ])
    const data = createSection(
      'Data',
      [],
      [
        {
          m_def: subSectionMDef,
          name: 'measurement',
          repeats: false,
          sub_section: measurement,
        },
      ],
    )
    const root = createSection(
      'EntryArchive',
      [],
      [
        {
          m_def: subSectionMDef,
          name: 'data',
          repeats: false,
          sub_section: data,
        },
      ],
    )

    const archive = {
      m_def: root,
      data: {measurement: {}},
    } as MSectionResponse

    expect(getMissingRequiredQuantities(archive)).toHaveLength(0)
  })

  it('does not inspect required quantities in repeated subsections', () => {
    const measurement = createSection('MeasurementEln', [
      createRequiredQuantity(),
    ])
    const root = createSection(
      'EntryArchive',
      [],
      [
        {
          m_def: subSectionMDef,
          name: 'measurements',
          repeats: true,
          sub_section: measurement,
        },
      ],
    )

    const archive = {
      m_def: root,
      measurements: [{}, {method: 'provided'}],
    } as MSectionResponse

    expect(getMissingRequiredQuantities(archive)).toHaveLength(0)
  })

  it('warns and does not save when current section quantities are missing', async () => {
    const measurement = createSection('MeasurementEln', [
      createRequiredQuantity(),
    ])
    const root = createSection(
      'EntryArchive',
      [createRequiredQuantity('rootMethod')],
      [
        {
          m_def: subSectionMDef,
          name: 'data',
          repeats: false,
          sub_section: measurement,
        },
      ],
    )
    mocks.currentSection = {
      m_def: root,
      rootMethod: undefined,
    } as MSectionResponse

    render(createElement(EditSave))
    await userEvent.click(screen.getByRole('button', {name: 'Save'}))

    expect(mocks.showSnackbar).toHaveBeenCalledWith(
      'Changes cannot be saved. 1 required quantity is missing.',
      {variant: 'error'},
    )
    expect(mocks.saveChanges).not.toHaveBeenCalled()
  })

  it('shows the server error as a toast when saving fails', async () => {
    mocks.currentSection = undefined
    mocks.saveChanges.mockClear()
    mocks.showError.mockClear()
    const serverError = new ApiError(
      'You are not allowed to edit this entry.',
      403,
    )
    mocks.saveChanges.mockRejectedValueOnce(serverError)

    render(createElement(EditSave))
    await userEvent.click(screen.getByRole('button', {name: 'Save'}))

    await waitFor(() =>
      expect(mocks.showError).toHaveBeenCalledWith(serverError),
    )
    expect(mocks.saveChanges).toHaveBeenCalledTimes(1)
  })

  it('shows shortcut hint in tooltip and triggers save on Mod+S', async () => {
    mocks.currentSection = undefined
    mocks.saveChanges.mockClear()

    render(createElement(EditSave))

    const button = screen.getByRole('button', {name: 'Save'})
    expect(button).toBeInTheDocument()

    // Hover to view tooltip
    await userEvent.hover(button)
    expect(
      await screen.findByRole('tooltip', {name: /Save changes to archive \(/i}),
    ).toBeInTheDocument()

    // Press Mod+S hotkey
    fireEvent.keyDown(document.body, {key: 's', code: 'KeyS', ctrlKey: true})
    expect(mocks.saveChanges).toHaveBeenCalledTimes(1)
  })

  it('captures Mod+S in contenteditable and prevents browser Save Page As', async () => {
    mocks.currentSection = undefined
    mocks.saveChanges.mockClear()
    render(
      createElement(
        'div',
        null,
        createElement(EditSave),
        createElement('div', {
          contentEditable: true,
          'data-testid': 'editor',
        }),
      ),
    )

    const editor = screen.getByTestId('editor')
    editor.focus()
    const event = new KeyboardEvent('keydown', {
      key: 's',
      code: 'KeyS',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    })
    editor.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(true)
    await waitFor(() => expect(mocks.saveChanges).toHaveBeenCalledTimes(1))
  })

  it('uses the registered Save shortcut for the contenteditable capture and hint', async () => {
    registerAction({...ACTIONS.SAVE, defaultKeys: 'mod+shift+s'})
    mocks.currentSection = undefined
    mocks.saveChanges.mockClear()
    render(
      createElement(
        'div',
        null,
        createElement(EditSave),
        createElement('div', {
          contentEditable: true,
          'data-testid': 'editor',
        }),
      ),
    )

    const editor = screen.getByTestId('editor')
    await userEvent.hover(screen.getByRole('button', {name: 'Save'}))
    expect(
      await screen.findByRole('tooltip', {name: /Ctrl\+Shift\+S/i}),
    ).toBeInTheDocument()

    editor.focus()
    const oldShortcut = new KeyboardEvent('keydown', {
      key: 's',
      code: 'KeyS',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    })
    editor.dispatchEvent(oldShortcut)
    expect(oldShortcut.defaultPrevented).toBe(false)
    expect(mocks.saveChanges).not.toHaveBeenCalled()

    const registeredShortcut = new KeyboardEvent('keydown', {
      key: 's',
      code: 'KeyS',
      ctrlKey: true,
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    })
    editor.dispatchEvent(registeredShortcut)
    expect(registeredShortcut.defaultPrevented).toBe(true)
    await waitFor(() => expect(mocks.saveChanges).toHaveBeenCalledTimes(1))
  })

  it('respects the registered preventDefault setting in contenteditable', async () => {
    registerAction({...ACTIONS.SAVE, preventDefault: false})
    mocks.currentSection = undefined
    mocks.saveChanges.mockClear()
    render(
      createElement(
        'div',
        null,
        createElement(EditSave),
        createElement('div', {
          contentEditable: true,
          'data-testid': 'editor',
        }),
      ),
    )

    const editor = screen.getByTestId('editor')
    editor.focus()
    const event = new KeyboardEvent('keydown', {
      key: 's',
      code: 'KeyS',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    })
    editor.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(false)
    await waitFor(() => expect(mocks.saveChanges).toHaveBeenCalledTimes(1))
  })
})
