import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {createElement} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {MSectionResponse} from '../../models/graphResponseModels'
import {
  Quantity,
  Section,
  SubSection,
  quantityMDef,
  subSectionMDef,
} from '../../utils/metainfo'
import EditSave, {getMissingRequiredQuantities} from './EditSave'

const mocks = vi.hoisted(() => ({
  currentSection: undefined as MSectionResponse | undefined,
  saveChanges: vi.fn(),
  showSnackbar: vi.fn(),
}))

vi.mock('@tanstack/react-router', () => ({
  useParams: () => ({entryId: 'entry-id'}),
}))
vi.mock('../../api/mutations', () => ({
  useArchiveEdit: () => ({mutateAsync: mocks.saveChanges, isPending: false}),
}))
vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showSnackbar: mocks.showSnackbar}),
}))
vi.mock('./useArchive', () => ({
  useArchiveProperty: () => ({
    value: mocks.currentSection,
    getDefinition: () => undefined,
  }),
  useArchiveChanges: () => ({
    changeStack: [{path: 'data/measurement/method'}],
    clearChangeStack: vi.fn(),
  }),
}))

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
})
