import {fireEvent, render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import {
  type Quantity,
  type Section,
  type SubSection,
  quantityMDef,
  subSectionMDef,
} from '../../utils/metainfo'
import SchemaDrawer from './SchemaDrawer'

// Minimal Section fixture
const mockSection: Section = {
  m_raw: {} as never,
  m_resolved: true,
  m_def: 'nomad.datamodel.Run',
  name: 'Run',
  base_sections: [],
  quantities: [],
  sub_sections: [],
  all_base_sections: [],
  all_quantities: {},
  all_sub_sections: {},
  all_properties: {},
}

// Quantity with a description (rawField accesses it at runtime)
const mockQuantity = {
  m_def: quantityMDef,
  name: 'run_type',
  type: {type_kind: 'python', type_data: 'str'},
  shape: [],
  description: 'The type of computational run.',
} as unknown as Quantity

// SubSection pointing to the section above
const mockSubSection = {
  m_def: subSectionMDef,
  name: 'run',
  repeats: false,
  sub_section: mockSection,
} as unknown as SubSection

// Section that contains a quantity and a subsection
const mockSectionWithChildren: Section = {
  ...mockSection,
  name: 'Calculation',
  quantities: [mockQuantity],
  sub_sections: [mockSubSection],
}

const defaultProps = {
  open: true,
  onClose: vi.fn(),
  onNavigate: vi.fn(),
  onGoToIndex: vi.fn(),
}

describe('SchemaDrawer', () => {
  describe('title breadcrumb', () => {
    it('shows the definition name as the breadcrumb title when history has one item', () => {
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={mockQuantity}
          history={[mockQuantity]}
          historyIndex={0}
        />,
      )
      expect(screen.getAllByText('run_type').length).toBeGreaterThanOrEqual(1)
    })

    it('shows full breadcrumb trail when navigated deeper', () => {
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={mockSection}
          history={[mockQuantity, mockSection]}
          historyIndex={1}
        />,
      )
      expect(screen.getByRole('button', {name: 'run_type'})).toBeInTheDocument()
      expect(screen.getAllByText('Run').length).toBeGreaterThanOrEqual(1)
    })

    it('calls onGoToIndex with the correct index when an ancestor breadcrumb item is clicked', () => {
      const onGoToIndex = vi.fn()
      render(
        <SchemaDrawer
          {...defaultProps}
          onGoToIndex={onGoToIndex}
          definition={mockSection}
          history={[mockQuantity, mockSection]}
          historyIndex={1}
        />,
      )
      fireEvent.click(screen.getByRole('button', {name: 'run_type'}))
      expect(onGoToIndex).toHaveBeenCalledWith(0)
    })
  })

  describe('Quantity content', () => {
    it('shows the external declaration reference when available', () => {
      const quantity = {
        ...mockQuantity,
        definition_reference: 'entry_id:custom-schema.Element.order_number',
      } as unknown as Quantity

      render(
        <SchemaDrawer
          {...defaultProps}
          definition={quantity}
          history={[quantity]}
          historyIndex={0}
        />,
      )

      expect(
        screen.getByText('entry_id:custom-schema.Element.order_number'),
      ).toBeInTheDocument()
      expect(screen.queryByText(quantityMDef)).not.toBeInTheDocument()
    })

    it('renders the description when present', () => {
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={mockQuantity}
          history={[mockQuantity]}
          historyIndex={0}
        />,
      )
      expect(
        screen.getByText('The type of computational run.'),
      ).toBeInTheDocument()
    })

    it('always renders the Description section header', () => {
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={mockQuantity}
          history={[mockQuantity]}
          historyIndex={0}
        />,
      )
      expect(screen.getByText('Schema')).toBeInTheDocument()
    })

    it('shows placeholder when description is missing', () => {
      const noDescQuantity = {
        ...mockQuantity,
        description: undefined,
      } as unknown as Quantity
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={noDescQuantity}
          history={[noDescQuantity]}
          historyIndex={0}
        />,
      )
      expect(screen.getByText('No description available.')).toBeInTheDocument()
    })

    it('renders the quantity name in the Definition compartment', () => {
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={mockQuantity}
          history={[mockQuantity]}
          historyIndex={0}
        />,
      )
      // The name appears both in the breadcrumb and inside the Definition row
      const nameEls = screen.getAllByText('run_type')
      expect(nameEls.length).toBeGreaterThanOrEqual(2)
    })

    it('renders the type chip', () => {
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={mockQuantity}
          history={[mockQuantity]}
          historyIndex={0}
        />,
      )
      expect(screen.getByText('str')).toBeInTheDocument()
    })
  })

  describe('Section content', () => {
    it('renders quantities listed under Quantities', () => {
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={mockSectionWithChildren}
          history={[mockSectionWithChildren]}
          historyIndex={0}
        />,
      )
      expect(screen.getByText('Quantities')).toBeInTheDocument()
      expect(screen.getByText('run_type')).toBeInTheDocument()
    })

    it('renders subsections listed under Sub sections', () => {
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={mockSectionWithChildren}
          history={[mockSectionWithChildren]}
          historyIndex={0}
        />,
      )
      expect(screen.getByText('Sub Sections')).toBeInTheDocument()
      expect(screen.getByText('run')).toBeInTheDocument()
    })

    it('calls onNavigate when a quantity item is clicked', () => {
      const onNavigate = vi.fn()
      render(
        <SchemaDrawer
          {...defaultProps}
          onNavigate={onNavigate}
          definition={mockSectionWithChildren}
          history={[mockSectionWithChildren]}
          historyIndex={0}
        />,
      )
      fireEvent.click(screen.getByText('run_type'))
      expect(onNavigate).toHaveBeenCalledWith(mockQuantity)
    })

    it('calls onNavigate when a subsection item is clicked', () => {
      const onNavigate = vi.fn()
      render(
        <SchemaDrawer
          {...defaultProps}
          onNavigate={onNavigate}
          definition={mockSectionWithChildren}
          history={[mockSectionWithChildren]}
          historyIndex={0}
        />,
      )
      fireEvent.click(screen.getByText('run'))
      expect(onNavigate).toHaveBeenCalledWith(mockSubSection)
    })
  })

  describe('SubSection content', () => {
    it('renders the subsection name', () => {
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={mockSubSection}
          history={[mockSubSection]}
          historyIndex={0}
        />,
      )
      // Name appears in breadcrumb and Definition row
      expect(screen.getAllByText('run').length).toBeGreaterThanOrEqual(1)
    })

    it('renders the section type as a navigable link', () => {
      const onNavigate = vi.fn()
      render(
        <SchemaDrawer
          {...defaultProps}
          onNavigate={onNavigate}
          definition={mockSubSection}
          history={[mockSubSection]}
          historyIndex={0}
        />,
      )
      fireEvent.click(screen.getByText('Run'))
      expect(onNavigate).toHaveBeenCalledWith(mockSection)
    })
  })

  describe('m_def fallback warning', () => {
    it('shows a warning when m_def_requested differs from m_def', () => {
      const fallbackSection: Section = {
        ...mockSection,
        m_def: 'nomad.datamodel.Run@abc123',
        m_def_requested: 'nomad.datamodel.Run@stale_tag',
      }
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={fallbackSection}
          history={[fallbackSection]}
          historyIndex={0}
        />,
      )
      expect(screen.getByRole('alert')).toBeInTheDocument()
      expect(
        screen.getByText(/schema used by this section was not found/i),
      ).toBeInTheDocument()
      expect(
        screen.getByText(/nomad\.datamodel\.Run@stale_tag/),
      ).toBeInTheDocument()
      expect(
        screen.getByText(/nomad\.datamodel\.Run@abc123/),
      ).toBeInTheDocument()
    })

    it('does not show a warning when m_def_requested matches m_def', () => {
      const exactSection: Section = {
        ...mockSection,
        m_def: 'nomad.datamodel.Run@abc123',
        m_def_requested: 'nomad.datamodel.Run@abc123',
      }
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={exactSection}
          history={[exactSection]}
          historyIndex={0}
        />,
      )
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('does not show a warning for an entry local schema found by its definition id', () => {
      // Entry local schemas are requested as `entry_id:<entry id>.<name>@<definition
      // id>` but resolve to their location in the fetched metainfo, so the two
      // identifiers never match even though the definition is an exact hit.
      const definitionId = 'ee3247c3561560d31a0af93952db02a5688fa2b2'
      const customSection: Section = {
        ...mockSection,
        m_raw: {definition_id: definitionId} as never,
        name: 'CampaignStep',
        m_def: `__fetched_metainfo__/${definitionId}/section_definitions/0`,
        m_def_requested: `entry_id:uAL7Rw0HHqa2UNyMtrkhTWXI3ihs.CampaignStep@${definitionId}`,
      }
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={customSection}
          history={[customSection]}
          historyIndex={0}
        />,
      )
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('shows a warning when the requested definition id was not the one found', () => {
      const staleSection: Section = {
        ...mockSection,
        m_raw: {
          definition_id: 'ee3247c3561560d31a0af93952db02a5688fa2b2',
        } as never,
        m_def: 'nomad.datamodel.Run@abc123',
        m_def_requested: 'nomad.datamodel.Run@stale_tag',
      }
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={staleSection}
          history={[staleSection]}
          historyIndex={0}
        />,
      )
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })

    it('does not show a warning when m_def_requested is absent', () => {
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={mockSection}
          history={[mockSection]}
          historyIndex={0}
        />,
      )
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('does not show a warning for a Quantity definition', () => {
      render(
        <SchemaDrawer
          {...defaultProps}
          definition={mockQuantity}
          history={[mockQuantity]}
          historyIndex={0}
        />,
      )
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('drawer shell', () => {
    it('calls onClose when the close button is clicked', () => {
      const onClose = vi.fn()
      render(
        <SchemaDrawer
          {...defaultProps}
          onClose={onClose}
          definition={mockQuantity}
          history={[mockQuantity]}
          historyIndex={0}
        />,
      )
      fireEvent.click(screen.getByRole('button', {name: 'Close drawer'}))
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('does not render content when closed', () => {
      render(
        <SchemaDrawer
          {...defaultProps}
          open={false}
          definition={mockQuantity}
          history={[mockQuantity]}
          historyIndex={0}
        />,
      )
      expect(screen.queryByText('run_type')).not.toBeInTheDocument()
    })
  })
})
