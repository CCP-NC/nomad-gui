import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import * as metainfoUtils from '../../utils/metainfo'
import {renderWithRouter} from '../../utils/test.helper'
import {addDefinitions, mockArchive} from '../archive/archive.helper'
import {Layout} from '../layout/Layout'
import {SubSection} from './SubSectionEditor'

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
    const archive = mockArchive({
      data: addDefinitions(
        {
          test_subsection: [{}],
        },
        {test_subsection: [{test_quantity: 'test_value'}]},
      ),
    })
    const baseDefinition = {
      m_ref: '/definitions/base',
      name: 'BaseSection',
      more: {label: 'Base section'},
    }
    const subtypeDefinition = {
      m_ref: '/definitions/subtype',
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
      <Layout
        layout={{
          ...layout,
          property: 'test_subsection/0',
        }}
      />,
    )

    expect(
      screen.getByText('Multiple specific sections are available'),
    ).toBeInTheDocument()
    await userEvent.click(
      screen.getByRole('combobox', {name: 'Select a section'}),
    )
    await userEvent.click(screen.getByRole('option', {name: 'Subtype section'}))

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      path: 'test_subsection/0',
      new_value: expect.objectContaining({
        m_def: expect.objectContaining({m_ref: '/definitions/subtype'}),
      }),
    })
  })

  it('renders base-section quantities for an empty repeated subsection item', async () => {
    mockArchive({
      data: addDefinitions(
        {
          test_subsection: [{}],
        },
        {test_subsection: [{test_quantity: 'test_value'}]},
      ),
    })

    await renderWithRouter(
      <Layout
        layout={{
          ...layout,
          property: 'test_subsection/0',
        }}
      />,
    )

    expect(screen.queryByText('Empty section')).not.toBeInTheDocument()
    expect(screen.getByText('Quantities')).toBeInTheDocument()
    expect(screen.getByText('no data')).toBeInTheDocument()
  })

  it('keeps selected subtype after reload when runtime definition is stored as m_def_id', async () => {
    const data = addDefinitions(
      {
        test_subsection: [{}],
      },
      {test_subsection: [{test_quantity: 'test_value'}]},
    )
    ;(data.test_subsection as {m_def?: {m_def_id?: string}}[])[0].m_def = {
      m_def_id: '/definitions/subtype',
    }

    mockArchive({
      data,
    })
    const baseDefinition = {
      m_ref: '/definitions/base',
      name: 'ElementalComposition',
      more: {label: 'ElementalComposition'},
    }
    const subtypeDefinition = {
      m_ref: '/definitions/subtype',
      name: 'Dopant',
      more: {label: 'Dopant'},
    }
    vi.spyOn(metainfoUtils, 'getSectionDefinition').mockImplementation(
      ((identifier: string) => {
        if (identifier === '/definitions/subtype') {
          return subtypeDefinition
        }
        return baseDefinition
      }) as never,
    )
    vi.spyOn(metainfoUtils, 'getInheritingSections').mockReturnValue([
      subtypeDefinition,
    ] as never)

    await renderWithRouter(
      <Layout
        layout={{
          ...layout,
          property: 'test_subsection/0',
        }}
      />,
    )

    expect(screen.getByRole('combobox', {name: 'Select a section'})).toHaveTextContent(
      'Dopant',
    )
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
})
