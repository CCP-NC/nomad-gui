import {act, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import {addDefinitions, mockArchive} from '../archive/archive.helper'
import {Layout} from '../layout/Layout'
import {SubSectionNav} from './SubSectionNavEditor'

const navigate = vi.fn()
vi.mock('@tanstack/react-router', async () => {
  const actual = await vi.importActual('@tanstack/react-router')
  return {
    ...actual,
    useNavigate: () => navigate,
  }
})

describe('SubSectionNavEditor', async () => {
  const layout = {
    type: 'subSectionNav',
    property: 'test_subsection',
    editable: true,
    disableUnavailable: false,
  } as SubSectionNav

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

  it('initially renders with loading indicator', async () => {
    mockData({withLoading: true})
    renderWithRouter(<Layout layout={layout} />)
    expect(screen.queryByText('Test subsection')).not.toBeInTheDocument()
  })

  it('renders sub section', async () => {
    mockData()
    await renderWithRouter(<Layout layout={layout} />)
    expect(screen.getByText('Test subsection')).toBeInTheDocument()
  })

  it('allows to remove non repeating sub section', async () => {
    const archive = mockData()
    await renderWithRouter(<Layout layout={layout} />)
    expect(screen.getByText('Test subsection')).toBeInTheDocument()
    await userEvent.click(screen.getByTestId('DeleteIcon'))

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'remove',
      new_value: undefined,
      path: 'test_subsection',
    })
  })

  it('hides remove button for non repeating sub section if not editable', async () => {
    mockData()
    await renderWithRouter(<Layout layout={{...layout, editable: false}} />)
    expect(screen.getByText('Test subsection')).toBeInTheDocument()
    expect(screen.queryByTestId('DeleteIcon')).not.toBeInTheDocument()
  })

  it('allows to add non repeating sub section', async () => {
    const archive = mockData({
      empty: true,
      definitionsExtra: {test_subsection: {test_quantity: 'test_value'}},
    })
    await renderWithRouter(<Layout layout={layout} />)
    const addButton = screen.getByTestId('AddCircleIcon')
    expect(addButton).toBeInTheDocument()
    await userEvent.click(addButton)

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      new_value: expect.objectContaining({m_def: expect.objectContaining({})}),
      path: 'test_subsection',
    })
  })

  it('hides add button for non repeating sub section if not editable', async () => {
    mockData({
      empty: true,
      definitionsExtra: {test_subsection: {test_quantity: 'test_value'}},
    })
    await renderWithRouter(<Layout layout={{...layout, editable: false}} />)
    expect(screen.getByText('Test subsection')).toBeInTheDocument()
    expect(screen.queryByTestId('AddCircleIcon')).not.toBeInTheDocument()
  })

  it('renders repeating sub section', async () => {
    mockData({repeats: true})
    await renderWithRouter(<Layout layout={layout} />)
    expect(screen.getByText('Test subsection')).toBeInTheDocument()
  })

  it('clicking on a repeating sub section with single item navigates directly to it', async () => {
    mockData({repeats: true})
    await renderWithRouter(<Layout layout={layout} />)
    expect(screen.getByText('Test subsection')).toBeInTheDocument()
    await act(async () => {
      await userEvent.click(screen.getByText('Test subsection'))
    })

    expect(navigate).toHaveBeenCalledWith({
      to: '../test_subsection/0',
    })
  })

  it('allows to remove repeating sub section', async () => {
    const archive = mockData({repeats: true})
    await renderWithRouter(<Layout layout={layout} />)

    // First expand the subsection item to reveal the delete button
    await userEvent.click(screen.getByTestId('ExpandMoreIcon'))

    const removeButton = screen.getByTestId('DeleteIcon')
    await userEvent.click(removeButton)

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'remove',
      new_value: {},
      path: 'test_subsection/0',
    })
  })

  it('hides remove button for repeating sub section if not editable', async () => {
    mockData({repeats: true})
    renderWithRouter(<Layout layout={{...layout, editable: false}} />)
    expect(screen.queryByTestId('DeleteIcon')).not.toBeInTheDocument()
  })

  it('allows to add repeating sub section', async () => {
    const archive = mockData({
      empty: true,
      repeats: true,
      definitionsExtra: {test_subsection: [{test_quantity: 'test_value'}]},
    })
    await renderWithRouter(<Layout layout={layout} />)
    const addButton = screen.getByTestId('AddCircleIcon')
    await userEvent.click(addButton)

    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      new_value: expect.objectContaining({}),
      path: 'test_subsection/0',
    })
  })

  it('hides add button for repeating sub section if not editable', async () => {
    mockData({empty: true, repeats: true})
    await renderWithRouter(<Layout layout={{...layout, editable: false}} />)
    expect(screen.getByText('Test subsection')).toBeInTheDocument()
    expect(screen.queryByTestId('AddCircleIcon')).not.toBeInTheDocument()
  })
})
