import {
  Box,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  Typography,
} from '@mui/material'
import {screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {MSectionResponse} from '../../models/graphResponseModels'
import * as metainfoUtils from '../../utils/metainfo'
import {Section, SubSection as SubSectionDefinition} from '../../utils/metainfo'
import {renderWithRouter} from '../../utils/test.helper'
import {addDefinitions, mockArchive} from '../archive/archive.helper'
import {useArchiveProperty} from '../archive/useArchive'
import {CardHeader} from '../cards/CardHeader'
import {Layout} from '../layout/Layout'
import {ArrowDropDownIcon, DoneIcon} from '../misc/icons'
import SubSectionEditor, {SubSection} from './SubSectionEditor'
import {SubSectionSchemaSwitcher} from './SubSectionSchemaSwitcher'
import {useSubSectionSchema} from './useSubSectionSchema'

function SubSectionEditorTestWrapper({
  layout,
  writable = true,
}: {
  layout: SubSection
  writable?: boolean
}) {
  const {property} = layout
  const propertyPath = property.split('/')[0]
  const {getDefinition: getPropertyDefinition} = useArchiveProperty<
    unknown,
    SubSectionDefinition
  >(propertyPath)
  const {value, change} = useArchiveProperty<
    MSectionResponse | MSectionResponse[] | undefined,
    SubSectionDefinition
  >(property)

  const singleRepeatedValue =
    Array.isArray(value) && value.length === 1 ? value[0] : undefined
  const sectionValue = Array.isArray(value) ? singleRepeatedValue : value

  const editable = layout.editable !== false
  const {
    isBrowsingSubtype,
    setIsBrowsingSubtype,
    schemaMenuAnchor,
    pendingDefinition,
    setPendingDefinition,
    isPendingBrowsing,
    setIsPendingBrowsing,
    inheritingSectionChoices,
    selectedDefinitionRef,
    canSwitchSubtype,
    handleSchemaMenuOpen,
    handleSchemaMenuClose,
    handleSubtypeChoice,
    applySubtypeChange,
    confirmPendingBrowsing,
  } = useSubSectionSchema({
    value: sectionValue,
    getDefinition: getPropertyDefinition,
    change,
    canEditSchema: editable && writable,
    archivePath: property,
  })

  return (
    <Card>
      <CardHeader
        title={
          <Typography variant='h2'>
            {layout.title || layout.property}
          </Typography>
        }
        actions={
          <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
            {canSwitchSubtype && (
              <ButtonGroup size='small' variant='outlined'>
                <Button
                  endIcon={<ArrowDropDownIcon />}
                  onClick={handleSchemaMenuOpen}
                >
                  Change schema
                </Button>
                {isBrowsingSubtype && (
                  <Button
                    color='primary'
                    aria-label='Confirm schema'
                    onClick={() => setIsBrowsingSubtype(false)}
                  >
                    <DoneIcon fontSize='small' />
                  </Button>
                )}
              </ButtonGroup>
            )}
          </Box>
        }
      />
      <CardContent>
        <SubSectionEditor
          layout={layout}
          writable={writable}
          isBrowsing={isBrowsingSubtype}
          onIsBrowsingChange={setIsBrowsingSubtype}
        />
      </CardContent>
      <SubSectionSchemaSwitcher
        schemaMenuAnchor={schemaMenuAnchor}
        onSchemaMenuClose={handleSchemaMenuClose}
        inheritingSectionChoices={inheritingSectionChoices}
        selectedDefinitionRef={selectedDefinitionRef}
        onSubtypeChoice={handleSubtypeChoice}
        pendingDefinition={pendingDefinition}
        isPendingBrowsing={isPendingBrowsing}
        onCloseDialog={() => {
          setPendingDefinition(null)
          setIsPendingBrowsing(false)
        }}
        onConfirmBrowsing={confirmPendingBrowsing}
        onApplyChange={applySubtypeChange}
      />
    </Card>
  )
}

describe('SubSectionEditor', async () => {
  const layout = {
    type: 'sub_section',
    property: 'test_subsection',
  } as SubSection

  function mockData(args?: {
    repeats?: boolean
    withLoading?: boolean
    empty?: boolean
    definitionsExtra?: Record<string, unknown>
  }) {
    const {
      repeats = false,
      withLoading = false,
      empty = false,
      definitionsExtra,
    } = args || {}
    const defaultSubSectionData = {
      test_quantity: 'test_value',
    }
    let subSectionData
    if (repeats) {
      if (empty) {
        subSectionData = []
      } else {
        subSectionData = [defaultSubSectionData]
      }
    } else {
      if (empty) {
        subSectionData = undefined
      } else {
        subSectionData = defaultSubSectionData
      }
    }
    const data = addDefinitions(
      {
        ...(subSectionData
          ? {
              test_subsection: subSectionData,
            }
          : {}),
      },
      definitionsExtra,
    )
    return mockArchive({
      data: withLoading ? undefined : data,
    })
  }

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('initially renders with loading indicator', async () => {
    mockData({withLoading: true})
    await renderWithRouter(<Layout layout={layout} />)
    expect(screen.queryByText('test_value')).not.toBeInTheDocument()
  })

  it('does not render remove action for non repeating sub section', async () => {
    mockData()
    await renderWithRouter(<Layout layout={layout} />)
    expect(screen.getByText('test_value')).toBeInTheDocument()
    expect(screen.queryByTestId('DeleteIcon')).not.toBeInTheDocument()
  })

  it('does not render remove action for repeating sub section item route', async () => {
    mockData({repeats: true})
    await renderWithRouter(<Layout layout={layout} />)
    expect(screen.getByText('test_value')).toBeInTheDocument()
    expect(screen.queryByTestId('DeleteIcon')).not.toBeInTheDocument()
  })

  it('warns before switching a populated subsection to a different subtype', async () => {
    const user = userEvent.setup()
    const archive = mockArchive({
      data: addDefinitions({
        test_subsection: {
          test_quantity: 'test_value',
        },
      }),
    })
    const sectionDefinition = addDefinitions({
      test_quantity: 'test_value',
    }).m_def as Section
    sectionDefinition.all_properties.test_quantity.m_annotations = {
      eln: [{component: 'StringEditQuantity'}],
    }
    const baseDefinition = {
      ...sectionDefinition,
      m_def: 'base@123',
      name: 'BaseSection',
      more: {label: 'Base section'},
    }
    const subtypeDefinition = {
      ...sectionDefinition,
      m_def: 'subtype@123',
      name: 'SubtypeSection',
      more: {label: 'Subtype section'},
    }
    vi.spyOn(metainfoUtils, 'getSectionDefinition').mockReturnValue(
      baseDefinition as never,
    )
    vi.spyOn(metainfoUtils, 'getInheritingSections').mockReturnValue([
      subtypeDefinition,
    ] as never)

    await renderWithRouter(<SubSectionEditorTestWrapper layout={layout} />)

    expect(screen.getByText('test_value')).toBeInTheDocument()
    expect(
      screen.queryByText(
        'Browse available schemas. Fields are read-only until you confirm your selection.',
      ),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: 'Change schema'}))
    expect(screen.getByText('Change subsection?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', {name: 'Continue'}))
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    expect(
      screen.getAllByText(
        'Browse available schemas. Fields are read-only until you confirm your selection.',
      )[0],
    ).toBeInTheDocument()
    expect(screen.getByText('Test quantity')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: 'Change schema'}))
    await user.click(
      await screen.findByRole('menuitem', {name: 'Subtype section'}),
    )

    expect(screen.getByText('Change subsection?')).toBeInTheDocument()
    expect(archive.changeStack.length).toBe(0)

    await user.click(
      await screen.findByRole('button', {name: /discard & switch/i}),
    )

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      path: 'test_subsection',
      new_value: expect.objectContaining({
        m_def: expect.objectContaining({m_def: 'subtype@123'}),
      }),
    })
  })

  it('renders a repeated subsection item route without rendering subsection nav', async () => {
    mockData({repeats: true})
    await renderWithRouter(
      <Layout
        layout={{
          ...layout,
          property: 'test_subsection/0',
        }}
      />,
    )

    expect(screen.getByText('test_value')).toBeInTheDocument()
    expect(screen.queryByText('Test subsection')).not.toBeInTheDocument()
  })

  it('allows switching an empty subsection to a specific subtype on the section page', async () => {
    const user = userEvent.setup()
    const archive = mockArchive({
      data: addDefinitions(
        {
          test_subsection: [{}],
        },
        {test_subsection: [{test_quantity: 'test_value'}]},
      ),
    })
    const sectionDefinition = addDefinitions({
      test_quantity: 'test_value',
    }).m_def as Section
    sectionDefinition.all_properties.test_quantity.m_annotations = {
      eln: [{component: 'StringEditQuantity'}],
    }
    const baseDefinition = {
      ...sectionDefinition,
      m_def: 'base@123',
      name: 'BaseSection',
      more: {label: 'Base section'},
    }
    const subtypeDefinition = {
      ...sectionDefinition,
      m_def: 'subtype@123',
      name: 'SubtypeSection',
      more: {label: 'Subtype section'},
    }
    vi.spyOn(metainfoUtils, 'getSectionDefinition').mockReturnValue(
      baseDefinition as never,
    )
    vi.spyOn(metainfoUtils, 'getInheritingSections').mockReturnValue([
      subtypeDefinition,
    ] as never)

    await renderWithRouter(
      <SubSectionEditorTestWrapper
        layout={{
          ...layout,
          property: 'test_subsection/0',
        }}
      />,
    )

    expect(
      screen.getByRole('button', {name: 'Change schema'}),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', {name: 'Change schema'}))

    expect(
      screen.getAllByText(
        'Browse available schemas. Fields are read-only until you confirm your selection.',
      )[0],
    ).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()

    await user.click(screen.getByRole('menuitem', {name: 'Subtype section'}))

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      path: 'test_subsection/0',
      new_value: expect.objectContaining({
        m_def: expect.objectContaining({m_def: 'subtype@123'}),
      }),
    })

    await user.click(screen.getByRole('button', {name: 'Confirm schema'}))

    expect(
      screen.getByRole('button', {name: 'Change schema'}),
    ).toBeInTheDocument()
    expect(
      screen.queryByText(
        'Browse available schemas. Fields are read-only until you confirm your selection.',
      ),
    ).not.toBeInTheDocument()
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  it('keeps selected subtype after reload when runtime definition is stored as m_def', async () => {
    const data = addDefinitions(
      {test_subsection: [{}]},
      {test_subsection: [{test_quantity: 'test_value'}]},
    )
    ;(data.test_subsection as {m_def: {m_def: string}}[])[0].m_def.m_def =
      'subtype@123'

    mockArchive({data})

    const baseDefinition = {
      m_def: 'base@123',
      name: 'ElementalComposition',
      more: {label: 'ElementalComposition'},
    }
    const subtypeDefinition = {
      m_def: 'subtype@123',
      name: 'Dopant',
      more: {label: 'Dopant'},
    }
    vi.spyOn(metainfoUtils, 'getSectionDefinition').mockImplementation(((
      identifier: string,
    ) => {
      if (identifier === 'subtype') {
        return subtypeDefinition
      }
      return baseDefinition
    }) as never)
    vi.spyOn(metainfoUtils, 'getInheritingSections').mockReturnValue([
      subtypeDefinition,
    ] as never)

    await renderWithRouter(
      <SubSectionEditorTestWrapper
        layout={{
          ...layout,
          property: 'test_subsection/0',
        }}
      />,
    )

    expect(
      screen.getByRole('button', {name: 'Change schema'}),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', {name: 'Change schema'}))
    const dopantMenuItem = screen.getByRole('menuitem', {name: 'Dopant'})
    expect(dopantMenuItem.className).toContain('Mui-selected')
  })

  it('does not render nested subsection controls for the root data section', async () => {
    mockArchive({
      data: addDefinitions({
        data: {
          name: 'sample',
        },
      }),
    })

    await renderWithRouter(
      <Layout
        layout={{
          ...layout,
          property: 'data',
        }}
      />,
    )

    expect(screen.queryByText('Data')).not.toBeInTheDocument()
    expect(screen.queryByTestId('DeleteIcon')).not.toBeInTheDocument()
  })

  it('does not render schema switching controls when subsection is not writable', async () => {
    const sectionDefinition = addDefinitions({
      test_quantity: 'test_value',
    }).m_def as Section
    sectionDefinition.all_properties.test_quantity.m_annotations = {
      eln: [{component: 'StringEditQuantity'}],
    }
    const baseDefinition = {
      ...sectionDefinition,
      m_def: 'base@123',
      name: 'BaseSection',
      more: {label: 'Base section'},
    }
    const subtypeDefinition = {
      ...sectionDefinition,
      m_def: 'subtype@123',
      name: 'SubtypeSection',
      more: {label: 'Subtype section'},
    }
    vi.spyOn(metainfoUtils, 'getSectionDefinition').mockReturnValue(
      baseDefinition as never,
    )
    vi.spyOn(metainfoUtils, 'getInheritingSections').mockReturnValue([
      subtypeDefinition,
    ] as never)

    mockArchive({
      data: addDefinitions({
        test_subsection: {
          test_quantity: 'test_value',
        },
      }),
    })

    await renderWithRouter(
      <SubSectionEditorTestWrapper layout={layout} writable={false} />,
    )

    expect(
      screen.queryByRole('button', {name: 'Change schema'}),
    ).not.toBeInTheDocument()
  })

  it('allows continuing to browse without mutating subsection data', async () => {
    const user = userEvent.setup()
    const archive = mockArchive({
      data: addDefinitions({
        test_subsection: {
          test_quantity: 'test_value',
        },
      }),
    })
    const sectionDefinition = addDefinitions({
      test_quantity: 'test_value',
    }).m_def as Section
    sectionDefinition.all_properties.test_quantity.m_annotations = {
      eln: [{component: 'StringEditQuantity'}],
    }
    const baseDefinition = {
      ...sectionDefinition,
      m_def: 'base@123',
      name: 'BaseSection',
      more: {label: 'Base section'},
    }
    const subtypeDefinition = {
      ...sectionDefinition,
      m_def: 'subtype@123',
      name: 'SubtypeSection',
      more: {label: 'Subtype section'},
    }
    vi.spyOn(metainfoUtils, 'getSectionDefinition').mockReturnValue(
      baseDefinition as never,
    )
    vi.spyOn(metainfoUtils, 'getInheritingSections').mockReturnValue([
      subtypeDefinition,
    ] as never)

    await renderWithRouter(<SubSectionEditorTestWrapper layout={layout} />)

    expect(screen.getByText('test_value')).toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: 'Change schema'}))
    expect(screen.getByText('Change subsection?')).toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: 'Continue'}))
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )

    expect(
      screen.getAllByText(
        'Browse available schemas. Fields are read-only until you confirm your selection.',
      )[0],
    ).toBeInTheDocument()
    expect(archive.changeStack.length).toBe(0)
  })
})
