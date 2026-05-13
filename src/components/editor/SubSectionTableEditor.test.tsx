import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import * as metainfoUtils from '../../utils/metainfo'
import {addDefinitions, mockArchive} from '../archive/archive.helper'
import {Layout} from '../layout/Layout'
import {cell} from '../richTable/RichTableEditor.helper'
import {SubSectionTable} from './SubSectionTableEditor'

describe('SubSectionTableEditor', async () => {
  const layout = {
    editable: true,
    type: 'table',
    property: 'test_subsection',
    columns: [
      {
        property: 'quantity',
        editable: false,
      },
      {
        property: 'editable_quantity',
      },
    ],
  } as SubSectionTable

  function mockData(args?: {withLoading?: boolean}) {
    const {withLoading = false} = args || {}

    const defaultSubSectionData = {
      quantity: 'value',
      editable_quantity: 'editable_value',
    }

    const subSectionData = [defaultSubSectionData]
    const data = addDefinitions({
      ...(subSectionData
        ? {
            test_subsection: subSectionData,
          }
        : {}),
    })
    return mockArchive({
      data: withLoading ? undefined : data,
    })
  }

  function mockEmptyData() {
    return mockArchive({
      data: {
        test_subsection: [],
        m_def: {
          name: 'Root',
          m_def: 'root',
          m_raw: {},
          m_annotations: {},
          m_resolved: true,
          base_sections: [],
          all_base_sections: [],
          quantities: [],
          all_quantities: {},
          sub_sections: [
            {
              m_def: 'nomad.metainfo.metainfo.SubSection',
              name: 'test_subsection',
              repeats: true,
              sub_section: {
                name: 'TestSubSection',
                m_def: 'subsection',
                m_raw: {},
                m_annotations: {},
                m_resolved: true,
                base_sections: [],
                all_base_sections: [],
                quantities: [
                  {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                  {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'editable_quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                ],
                all_quantities: {
                  quantity: {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                  editable_quantity: {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'editable_quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                },
                sub_sections: [],
                all_sub_sections: {},
                all_properties: {
                  quantity: {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                  editable_quantity: {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'editable_quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                },
              },
            },
          ],
          all_sub_sections: {
            test_subsection: {
              m_def: 'nomad.metainfo.metainfo.SubSection',
              name: 'test_subsection',
              repeats: true,
              sub_section: {
                name: 'TestSubSection',
                m_def: 'subsection',
                m_raw: {},
                m_annotations: {},
                m_resolved: true,
                base_sections: [],
                all_base_sections: [],
                quantities: [
                  {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                  {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'editable_quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                ],
                all_quantities: {
                  quantity: {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                  editable_quantity: {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'editable_quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                },
                sub_sections: [],
                all_sub_sections: {},
                all_properties: {
                  quantity: {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                  editable_quantity: {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'editable_quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                },
              },
            },
          },
          all_properties: {
            test_subsection: {
              m_def: 'nomad.metainfo.metainfo.SubSection',
              name: 'test_subsection',
              repeats: true,
              sub_section: {
                name: 'TestSubSection',
                m_def: 'subsection',
                m_raw: {},
                m_annotations: {},
                m_resolved: true,
                base_sections: [],
                all_base_sections: [],
                quantities: [
                  {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                  {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'editable_quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                ],
                all_quantities: {
                  quantity: {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                  editable_quantity: {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'editable_quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                },
                sub_sections: [],
                all_sub_sections: {},
                all_properties: {
                  quantity: {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                  editable_quantity: {
                    m_def: 'nomad.metainfo.metainfo.Quantity',
                    name: 'editable_quantity',
                    type: {type_data: 'str', type_kind: 'python'},
                    shape: [],
                  },
                },
              },
            },
          },
        },
      } as never,
    })
  }

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('initially renders with loading indicator', async () => {
    mockData({withLoading: true})
    render(<Layout layout={layout} />)
    expect(screen.queryByText('value')).not.toBeInTheDocument()
  })

  it('renders with data', async () => {
    mockData()
    render(<Layout layout={layout} />)
    expect(screen.getByText('Quantity')).toBeInTheDocument()
    expect(screen.getByText('value')).toBeInTheDocument()
    expect(screen.getByText('Editable quantity')).toBeInTheDocument()
    expect(screen.getByDisplayValue('editable_value')).toBeInTheDocument()
  })

  it('supports nested column property paths', async () => {
    const nestedLayout = {
      ...layout,
      columns: [
        ...layout.columns,
        {
          property: 'provenance/label',
          label: 'Provenance label',
        },
      ],
    } as SubSectionTable

    const data = addDefinitions({
      test_subsection: [
        {
          quantity: 'value',
          editable_quantity: 'editable_value',
          provenance: {
            label: 'dft',
          },
        },
      ],
    })
    mockArchive({data})

    render(<Layout layout={nestedLayout} />)

    expect(screen.getByText('Provenance label')).toBeInTheDocument()
    const hasTextValue = !!screen.queryByText('dft')
    const hasInputValue = !!screen.queryByDisplayValue('dft')
    expect(hasTextValue || hasInputValue).toBe(true)
  })

  it('allows to edit cells', async () => {
    const archive = mockData()
    render(<Layout layout={layout} />)
    await userEvent.click(cell('editable_value'))
    await userEvent.keyboard('{enter}new_value{enter}')

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      new_value: 'new_value',
      path: 'test_subsection/0/editable_quantity',
    })
  })

  it('allows to remove sub section', async () => {
    const archive = mockData()
    render(<Layout layout={layout} />)
    await userEvent.click(screen.getByTestId('DeleteIcon'))

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'remove',
      new_value: {},
      path: 'test_subsection/0',
    })
  })

  it('allows to add sub section', async () => {
    const archive = mockData()
    render(<Layout layout={layout} />)
    const addButton = screen.getByRole('button', {name: 'Add Test subsection'})
    expect(addButton).toBeInTheDocument()
    await userEvent.click(addButton)

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      new_value: expect.objectContaining({}),
      path: 'test_subsection/1',
    })
  })

  it('allows to add the first repeated sub section when empty', async () => {
    const archive = mockEmptyData()
    render(<Layout layout={layout} />)

    const addButton = screen.getByRole('button', {name: 'Add Test subsection'})
    expect(addButton).toBeInTheDocument()
    await userEvent.click(addButton)

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      new_value: expect.objectContaining({
        m_def: expect.objectContaining({name: 'TestSubSection'}),
      }),
      path: 'test_subsection/0',
    })
  })

  it('prompts for subtype when adding a polymorphic repeated subsection row', async () => {
    const archive = mockData()
    const baseDefinition = {
      m_def: '/definitions/base',
      name: 'BaseSection',
      all_properties: {
        quantity: {
          m_def: 'nomad.metainfo.metainfo.Quantity',
          name: 'quantity',
          type: {type_data: 'str', type_kind: 'python'},
          shape: [],
        },
        editable_quantity: {
          m_def: 'nomad.metainfo.metainfo.Quantity',
          name: 'editable_quantity',
          type: {type_data: 'str', type_kind: 'python'},
          shape: [],
        },
      },
    }
    const subtypeDefinition = {
      ...baseDefinition,
      m_def: '/definitions/subtype',
      name: 'SubtypeSection',
      more: {label: 'Subtype section'},
    }
    vi.spyOn(metainfoUtils, 'getSectionDefinition').mockReturnValue(
      baseDefinition as never,
    )
    vi.spyOn(metainfoUtils, 'getInheritingSections').mockReturnValue([
      subtypeDefinition,
    ] as never)

    render(<Layout layout={layout} />)
    await userEvent.click(
      screen.getByRole('button', {name: 'Add Test subsection'}),
    )

    await screen.findByRole('dialog', {name: 'Add row'})
    await userEvent.click(screen.getByRole('combobox', {name: 'Type'}))
    await userEvent.click(screen.getByRole('option', {name: 'Subtype section'}))
    await userEvent.click(screen.getByRole('button', {name: 'Add'}))

    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      path: 'test_subsection/1',
      new_value: expect.objectContaining({
        m_def: expect.objectContaining({m_def: '/definitions/subtype'}),
      }),
    })
  })
})
