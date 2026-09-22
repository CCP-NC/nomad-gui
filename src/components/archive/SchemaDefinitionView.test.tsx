import {fireEvent, render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import {
  type Quantity,
  type Section,
  type SubSection,
  quantityMDef,
  subSectionMDef,
} from '../../utils/metainfo'
import SchemaDefinitionView from './SchemaDefinitionView'

const mockSection: Section = {
  m_raw: {} as never,
  m_resolved: true,
  m_def: 'metainfo/runschema.method/section_definitions/Method',
  name: 'Method',
  base_sections: [],
  quantities: [],
  sub_sections: [],
  all_base_sections: [],
  all_quantities: {},
  all_sub_sections: {},
  all_properties: {},
}

const mockQuantity = {
  m_def: quantityMDef,
  name: 'run_type',
  type: {type_kind: 'python', type_data: 'str'},
  shape: [],
  description: 'The type of computational run.',
} as unknown as Quantity

const mockSubSection = {
  m_def: subSectionMDef,
  name: 'dft',
  repeats: true,
  sub_section: {...mockSection, name: 'DFT'},
  description: 'DFT method parameters.',
} as unknown as SubSection

const mockSectionWithChildren: Section = {
  ...mockSection,
  quantities: [mockQuantity],
  sub_sections: [mockSubSection],
}

describe('SchemaDefinitionView', () => {
  it('renders section compartments and navigates on click', () => {
    const onNavigate = vi.fn()
    render(
      <SchemaDefinitionView
        definition={mockSectionWithChildren}
        onNavigate={onNavigate}
        density='comfortable'
      />,
    )

    expect(screen.getByText('Quantities')).toBeInTheDocument()
    expect(screen.getByText('Subsections')).toBeInTheDocument()
    expect(screen.getByText('run_type')).toBeInTheDocument()
    expect(screen.getByText('dft')).toBeInTheDocument()
    expect(screen.getByText('repeats')).toBeInTheDocument()

    fireEvent.click(screen.getByText('dft'))
    expect(onNavigate).toHaveBeenCalledWith(mockSubSection)
  })

  it('renders quantity details', () => {
    render(<SchemaDefinitionView definition={mockQuantity} />)
    expect(screen.getByText('run_type')).toBeInTheDocument()
    expect(
      screen.getByText('The type of computational run.'),
    ).toBeInTheDocument()
  })

  it('badges a base section that has no browsable location', () => {
    const unresolvableBase = {...mockSection, name: 'ArchiveSection'}
    const sectionWithBase: Section = {
      ...mockSection,
      base_sections: [unresolvableBase],
    }
    const onNavigate = vi.fn()
    render(
      <SchemaDefinitionView
        definition={sectionWithBase}
        onNavigate={onNavigate}
        resolveHref={() => null}
        density='comfortable'
      />,
    )

    expect(screen.getByText('Not resolvable')).toBeInTheDocument()
    fireEvent.click(screen.getByText('ArchiveSection'))
    expect(onNavigate).not.toHaveBeenCalled()
  })
})
