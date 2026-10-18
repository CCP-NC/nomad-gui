import type {LinkProps} from '@tanstack/react-router'
import {act, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {
  SubSection as SubSectionDefinition,
  quantityMDef,
} from '../../utils/metainfo'
import {ArchiveProperty} from '../archive/useArchive'
import SubsectionList from './SubSectionListEditor'
import {SubSectionData} from './SubSectionNavEditor'

const mockNavigate = vi.fn()

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...(actual as object),
    useNavigate: () => mockNavigate,
    Link: ({children, to, ...rest}: LinkProps) => (
      <a href={to} {...rest}>
        {children as React.ReactNode}
      </a>
    ),
  }
})

type Property = ArchiveProperty<SubSectionData, SubSectionDefinition>
const makeProperty = (count: number, withLabels = false): Property => {
  return {
    path: 'data/samples',
    value: Array.from({length: count}, (_, i) => ({
      label: withLabels ? `Sample ${i}` : undefined,
    })),
    change: vi.fn(),
    loading: false,
    getDefinition: vi.fn().mockReturnValue(
      withLabels
        ? {
            sub_section: {
              more: {label_quantity: 'label'},
            },
          }
        : undefined,
    ),
    resolveRef: vi.fn(),
    source: undefined,
  }
}
const emptyProperty = makeProperty(0)
const undefinedProperty: Property = {...makeProperty(0), value: undefined}

const BASE_URL = '/projects/proj1/entries/entry1/archive'

const defaultProps = {
  label: 'samples',
  sectionPath: 'data/samples',
  getArchiveRoute: (archivePath: string) => `${BASE_URL}/${archivePath}`,
  schemaButton: <button>Schema</button>,
  handleAdd: vi.fn(),
  handleRemove: vi.fn(),
  expanded: true,
  setHovered: vi.fn(),
  handleExpand: vi.fn(),
  editable: false,
  forceExpand: false,
  cancelArchivePrefetch: vi.fn(),
  prefetchArchive: vi.fn(),
}

function setup(props: Partial<typeof defaultProps> & {property: Property}) {
  const user = userEvent.setup()
  const merged = {...defaultProps, ...props}
  const {rerender} = render(<SubsectionList {...merged} />)
  return {user, rerender, merged}
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

beforeEach(() => {
  vi.clearAllMocks()
  sessionStorage.clear()
})

afterEach(() => {
  vi.clearAllMocks()
})

describe('SubsectionList – empty state', () => {
  it('renders the label', () => {
    setup({property: emptyProperty})
    expect(screen.getByText('samples')).toBeInTheDocument()
  })

  it('shows "empty" when value is an empty array', () => {
    setup({property: emptyProperty, expanded: true})
    expect(screen.getByText('empty')).toBeInTheDocument()
  })

  it('shows "empty" when value is undefined', () => {
    setup({property: undefinedProperty, expanded: true})
    expect(screen.getByText('empty')).toBeInTheDocument()
  })

  it('does not render any list items when empty', () => {
    setup({property: emptyProperty, expanded: true})
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})

describe('SubsectionList – list items', () => {
  it('renders all items when count ≤ pageSize', () => {
    const property = makeProperty(3)
    setup({property})
    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('renders item labels when provided', () => {
    const property = makeProperty(3, true)
    setup({property})
    expect(screen.getByText('Sample 0')).toBeInTheDocument()
    expect(screen.getByText('Sample 1')).toBeInTheDocument()
    expect(screen.getByText('Sample 2')).toBeInTheDocument()
  })

  it('renders item names when name property is present on subsection', () => {
    const property: Property = {
      path: 'data/events',
      value: [{name: '2022-03-23 Produced'}, {name: '2022-03-28 Damp Heat'}],
      change: vi.fn(),
      loading: false,
      getDefinition: vi.fn().mockReturnValue({
        sub_section: {
          all_properties: {
            name: {m_def: quantityMDef},
          },
        },
      }),
      resolveRef: vi.fn(),
      source: undefined,
    }
    setup({property, label: 'events', sectionPath: 'data/events'})
    expect(screen.getByText('2022-03-23 Produced')).toBeInTheDocument()
    expect(screen.getByText('2022-03-28 Damp Heat')).toBeInTheDocument()
  })

  it('falls back to the index when its item definition is unavailable', () => {
    const property: Property = {
      ...makeProperty(2),
      value: [{name: 'First step'}, {name: 'Second step'}],
    }
    setup({property, label: 'steps'})
    expect(screen.getByRole('link', {name: '0'})).toBeInTheDocument()
    expect(screen.getByRole('link', {name: '1'})).toBeInTheDocument()
  })

  it('falls back to the index when no label quantity has a value', () => {
    const property: Property = {
      ...makeProperty(2),
      value: [{title: ''}, {m_def: {name: 'SpecialStep', m_resolved: true}}],
      getDefinition: vi.fn().mockReturnValue({
        sub_section: {
          name: 'Step',
          more: {label_quantity: 'title'},
          all_properties: {},
        },
      }),
    }
    setup({property, label: 'steps'})
    expect(screen.getByRole('link', {name: '0'})).toBeInTheDocument()
    expect(screen.getByRole('link', {name: '1'})).toBeInTheDocument()
    expect(screen.queryByText('Step')).not.toBeInTheDocument()
    expect(screen.queryByText('SpecialStep')).not.toBeInTheDocument()
  })

  it('renders label quantity when specified on section definition', () => {
    const property: Property = {
      path: 'data/items',
      value: [
        {
          label: 'Generic Label',
          custom_title: 'Configured Item Label',
        },
      ],
      change: vi.fn(),
      loading: false,
      getDefinition: vi.fn().mockReturnValue({
        sub_section: {
          more: {label_quantity: 'custom_title'},
        },
      }),
      resolveRef: vi.fn(),
      source: undefined,
    }
    setup({property, label: 'items', sectionPath: 'data/items'})
    expect(screen.getByText('Configured Item Label')).toBeInTheDocument()
    expect(screen.queryByText('Generic Label')).not.toBeInTheDocument()
  })

  it('labels each item with its own resolved m_def when it overrides the declared type', () => {
    // A repeating subsection can be polymorphic: item 0 uses a subtype with its own
    // label quantity, item 1 uses the type declared by the parent.
    const campaignStep = {
      m_raw: {},
      m_resolved: true,
      m_def: '__fetched_metainfo__/ee3247/section_definitions/0',
      name: 'CampaignStep',
      base_sections: [],
      quantities: [],
      sub_sections: [],
      all_base_sections: [],
      all_quantities: {},
      all_sub_sections: {},
      all_properties: {},
      more: {label_quantity: 'mass'},
    }
    const property: Property = {
      path: 'data/steps',
      value: [
        {m_def: campaignStep, mass: '12.5 mg', name: 'Step A'},
        {mass: '9.0 mg', name: 'Step B'},
      ],
      change: vi.fn(),
      loading: false,
      getDefinition: vi.fn().mockReturnValue({
        sub_section: {
          all_properties: {
            name: {m_def: quantityMDef},
          },
        },
      }),
      resolveRef: vi.fn(),
      source: undefined,
    }
    setup({property, label: 'steps', sectionPath: 'data/steps'})
    // Before the fix both rows were labelled from the declared type's `name`.
    expect(screen.getByText('12.5 mg')).toBeInTheDocument()
    expect(screen.queryByText('Step A')).not.toBeInTheDocument()
    expect(screen.getByText('Step B')).toBeInTheDocument()
  })

  it('each item links to the correct archive route', () => {
    const property = makeProperty(3)
    setup({property})
    const links = screen.getAllByRole('link')
    expect(links[0]).toHaveAttribute('href', `${BASE_URL}/data/samples/0`)
    expect(links[1]).toHaveAttribute('href', `${BASE_URL}/data/samples/1`)
    expect(links[2]).toHaveAttribute('href', `${BASE_URL}/data/samples/2`)
  })

  it('does not show items when expanded is false and forceExpand is not set', () => {
    const property = makeProperty(3)
    setup({property, expanded: false})
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })

  it('shows items when forceExpand is true even if expanded is false', () => {
    const property = makeProperty(3)
    setup({property, expanded: false, forceExpand: true})
    expect(screen.getByText('0')).toBeInTheDocument()
  })
})

describe('SubsectionList – navigation', () => {
  it('navigates to index 0 when there is exactly one item and the header is clicked', async () => {
    const property = makeProperty(1)
    const {user} = setup({property})
    await user.click(screen.getByText('samples'))
    expect(mockNavigate).toHaveBeenCalledWith({
      to: `${BASE_URL}/data/samples/0`,
    })
  })

  it('calls handleExpand instead of navigating when there are multiple items', async () => {
    const property = makeProperty(3)
    const handleExpand = vi.fn()
    const {user} = setup({property, handleExpand})
    await user.click(screen.getByText('samples'))
    expect(handleExpand).toHaveBeenCalled()
    expect(mockNavigate).not.toHaveBeenCalled()
  })
})

describe('SubsectionList – editable controls', () => {
  it('shows the add button when editable=true', () => {
    const property = makeProperty(2)
    setup({property, editable: true})
    expect(
      screen.getByTestId(`${defaultProps.sectionPath}-add-subsection-button`),
    ).toBeInTheDocument()
  })

  it('does not show the add button when editable=false', () => {
    const property = makeProperty(2)
    setup({property, editable: false})
    expect(
      screen.queryByTestId(`${defaultProps.sectionPath}-add-subsection-button`),
    ).not.toBeInTheDocument()
  })

  it('calls handleAdd with the next path when add is clicked', async () => {
    const property = makeProperty(2)
    const handleAdd = vi.fn()
    const {user} = setup({property, editable: true, handleAdd})
    await user.click(
      screen.getByTestId(`${defaultProps.sectionPath}-add-subsection-button`),
    )
    // newSectionPath = sectionPath + '/' + subSections.length => 'data/samples/2'
    expect(handleAdd).toHaveBeenCalledWith(expect.any(Object), 'data/samples/2')
  })

  it('shows a remove button for each item when editable=true', () => {
    const property = makeProperty(3)
    setup({property, editable: true})
    expect(screen.getAllByTestId(/-remove-subsection-button$/)).toHaveLength(3)
  })

  it('calls handleRemove with the correct index when remove is clicked', async () => {
    const property = makeProperty(3)
    const handleRemove = vi.fn()
    const {user} = setup({property, editable: true, handleRemove})
    const removeButtons = screen.getAllByTestId(/-remove-subsection-button$/)
    await user.click(removeButtons[1])
    expect(handleRemove).toHaveBeenCalledWith(expect.any(Object), 1)
  })

  it('does not show remove buttons when editable=false', () => {
    const property = makeProperty(3)
    setup({property, editable: false})
    for (const button of screen.queryAllByTestId(
      /-remove-subsection-button$/,
    )) {
      expect(button).not.toBeInTheDocument()
    }
  })

  it('supports keyboard activation for add and remove buttons', async () => {
    const property = makeProperty(2, true)
    const handleAdd = vi.fn()
    const handleRemove = vi.fn()
    const {user} = setup({property, editable: true, handleAdd, handleRemove})

    const addButton = screen.getByRole('button', {
      name: 'Add samples subsection',
    })
    expect(addButton).toHaveAttribute('tabindex', '0')
    addButton.focus()
    await act(async () => {
      await user.keyboard('{Enter}')
    })
    expect(handleAdd).toHaveBeenCalled()

    const removeButton = screen.getByRole('button', {
      name: 'Remove Sample 0 subsection',
    })
    expect(removeButton).toHaveAttribute('tabindex', '0')
    removeButton.focus()
    await act(async () => {
      await user.keyboard('{Enter}')
    })
    expect(handleRemove).toHaveBeenCalledWith(expect.any(Object), 0)
  })
})

describe('SubsectionList – hover', () => {
  it('calls setHovered(true) on mouse enter', async () => {
    const property = makeProperty(2)
    const setHovered = vi.fn()
    const {user} = setup({property, setHovered})
    const container = screen.getByText('samples').closest('[class]')!
    await user.hover(container)
    expect(setHovered).toHaveBeenCalledWith(true)
  })

  it('calls setHovered(false) on mouse leave', async () => {
    const property = makeProperty(2)
    const setHovered = vi.fn()
    const {user} = setup({property, setHovered})
    const container = screen.getByText('samples').closest('[class]')!
    await user.hover(container)
    await user.unhover(container)
    expect(setHovered).toHaveBeenLastCalledWith(false)
  })

  it('prefetches the section and subsection on hover', async () => {
    const property = makeProperty(2)
    const prefetchArchive = vi.fn()
    const {user} = setup({property, prefetchArchive})

    await user.hover(screen.getByText('samples'))
    expect(prefetchArchive).toHaveBeenCalledWith('data/samples')

    await user.hover(screen.getByText('0'))
    expect(prefetchArchive).toHaveBeenCalledWith('data/samples/0')
  })
})

describe('SubsectionList – pagination', () => {
  it('hide pagination controls when there are not enough items', () => {
    const property = makeProperty(5)
    setup({property})
    expect(
      screen.queryByTestId('pagination-data/samples-subsection-list-container'),
    ).not.toBeInTheDocument()
  })
  it('renders only the first 10 items on page 1', () => {
    const property = makeProperty(25)
    setup({property})
    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.getByText('9')).toBeInTheDocument()
    expect(screen.queryByText('10')).not.toBeInTheDocument()
  })

  it('shows the pagination container when there are items', () => {
    const property = makeProperty(25)
    setup({property})
    expect(
      screen.getByTestId('pagination-data/samples-subsection-list-container'),
    ).toBeInTheDocument()
  })

  it('navigates to the next page when the next-page button is clicked', async () => {
    const property = makeProperty(25)
    const {user} = setup({property})
    await user.click(screen.getByLabelText('go-to-next-page'))
    expect(screen.getByText('10')).toBeInTheDocument()
    expect(screen.getByText('19')).toBeInTheDocument()
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })

  it('navigates to the last page', async () => {
    const property = makeProperty(25)
    const {user} = setup({property})
    await user.click(screen.getByLabelText('go-to-last-page'))
    expect(screen.getByText('20')).toBeInTheDocument()
    expect(screen.getByText('24')).toBeInTheDocument()
  })

  it('navigates back to the first page', async () => {
    const property = makeProperty(25)
    const {user} = setup({property})
    await user.click(screen.getByLabelText('go-to-last-page'))
    await user.click(screen.getByLabelText('go-to-first-page'))
    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.queryByText('10')).not.toBeInTheDocument()
  })

  it('item links use the global index on page 2', async () => {
    const property = makeProperty(25)
    const {user} = setup({property})
    await user.click(screen.getByLabelText('go-to-next-page'))
    const links = screen.getAllByRole('link')
    expect(links[0]).toHaveAttribute('href', `${BASE_URL}/data/samples/10`)
  })

  it('remove button on page 2 calls handleRemove with the global index', async () => {
    const property = makeProperty(25)
    const handleRemove = vi.fn()
    const {user} = setup({property, editable: true, handleRemove})
    await user.click(screen.getByLabelText('go-to-next-page'))
    const removeButtons = screen.getAllByTestId(/-remove-subsection-button$/)
    await user.click(removeButtons[0])
    expect(handleRemove).toHaveBeenCalledWith(expect.any(Object), 10)
  })

  it('first and prev buttons are disabled on page 1', () => {
    const property = makeProperty(25)
    setup({property})
    expect(screen.getByLabelText('go-to-first-page')).toBeDisabled()
    expect(screen.getByLabelText('go-to-previous-page')).toBeDisabled()
  })

  it('last and next buttons are disabled on the last page', async () => {
    const property = makeProperty(25)
    const {user} = setup({property})
    await user.click(screen.getByLabelText('go-to-last-page'))
    expect(screen.getByLabelText('go-to-last-page')).toBeDisabled()
    expect(screen.getByLabelText('go-to-next-page')).toBeDisabled()
  })
})
