import {act, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {ApiContext, Api} from '../../api/ApiContext'
import * as queries from '../../api/queries'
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
    useParams: () => ({
      projectId: 'projectId',
      entryId: 'entryId',
    }),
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

  afterEach(() => {
    vi.restoreAllMocks()
    navigate.mockClear()
  })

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
      new_value: {},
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
      to: '/projects/projectId/entries/entryId/archive/test_subsection/0',
    })
  })

  it('fetches subsection archive data when expanding', async () => {
    const archive = mockData({repeats: true})
    vi.spyOn(archive, 'hasDataForRequest').mockReturnValue(false)
    const queryFn = vi.fn().mockResolvedValue({})
    vi.spyOn(queries, 'getArchiveQuery').mockReturnValue({
      queryFn,
    } as never)
    const mockApi = {} as Api

    await renderWithRouter(
      <ApiContext.Provider value={mockApi}>
        <Layout layout={layout} />
      </ApiContext.Provider>,
    )
    await userEvent.click(screen.getByTestId('ExpandMoreIcon'))

    expect(queries.getArchiveQuery).toHaveBeenCalledWith(
      expect.any(Object),
      'entryId',
      'test_subsection',
    )
    expect(queryFn).toHaveBeenCalledTimes(1)
  })

  it('does not fetch subsection archive data when request is already loaded', async () => {
    const archive = mockData({repeats: true})
    vi.spyOn(archive, 'hasRequestBeenMade').mockReturnValue(true)
    const queryFn = vi.fn().mockResolvedValue({})
    vi.spyOn(queries, 'getArchiveQuery').mockReturnValue({
      queryFn,
    } as never)
    const mockApi = {} as Api

    await renderWithRouter(
      <ApiContext.Provider value={mockApi}>
        <Layout layout={layout} />
      </ApiContext.Provider>,
    )
    await userEvent.click(screen.getByTestId('ExpandMoreIcon'))

    expect(queryFn).not.toHaveBeenCalled()
  })

  it('does not fetch subsection archive data when request is covered by local data', async () => {
    const archive = mockData({repeats: true})
    vi.spyOn(archive, 'hasRequestBeenMade').mockReturnValue(false)
    vi.spyOn(archive, 'hasDataForRequest').mockReturnValue(true)
    const queryFn = vi.fn().mockResolvedValue({})
    vi.spyOn(queries, 'getArchiveQuery').mockReturnValue({
      queryFn,
    } as never)
    const mockApi = {} as Api

    await renderWithRouter(
      <ApiContext.Provider value={mockApi}>
        <Layout layout={layout} />
      </ApiContext.Provider>,
    )
    await userEvent.click(screen.getByTestId('ExpandMoreIcon'))

    expect(queryFn).not.toHaveBeenCalled()
  })

  it('does not fetch subsection archive data when collapsing', async () => {
    const archive = mockData({repeats: true})
    vi.spyOn(archive, 'hasDataForRequest').mockReturnValue(false)
    const queryFn = vi.fn().mockResolvedValue({})
    vi.spyOn(queries, 'getArchiveQuery').mockReturnValue({
      queryFn,
    } as never)
    const mockApi = {} as Api

    await renderWithRouter(
      <ApiContext.Provider value={mockApi}>
        <Layout layout={layout} />
      </ApiContext.Provider>,
    )
    const toggle = screen.getByTestId('toggle')
    await userEvent.click(toggle)
    await userEvent.click(toggle)

    expect(queryFn).toHaveBeenCalledTimes(1)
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
    expect(navigate).toHaveBeenCalledWith({
      to: '/projects/projectId/entries/entryId/archive/test_subsection/0',
    })
  })

  it('hides add button for repeating sub section if not editable', async () => {
    mockData({empty: true, repeats: true})
    await renderWithRouter(<Layout layout={{...layout, editable: false}} />)
    expect(screen.getByText('Test subsection')).toBeInTheDocument()
    expect(screen.queryByTestId('AddCircleIcon')).not.toBeInTheDocument()
  })

  it('hides unavailable subsection when not editable and disableUnavailable is true', async () => {
    mockData({empty: true})
    await renderWithRouter(
      <Layout
        layout={{
          ...layout,
          editable: false,
          disableUnavailable: true,
        }}
      />,
    )
    expect(screen.queryByText('Test subsection')).not.toBeInTheDocument()
  })

  it('creates a polymorphic non-repeating sub section as the base type', async () => {
    const archive = mockData({
      empty: true,
      definitionsExtra: {test_subsection: {test_quantity: 'test_value'}},
    })

    await renderWithRouter(<Layout layout={layout} />)
    await userEvent.click(screen.getByTestId('AddCircleIcon'))

    expect(
      screen.queryByRole('dialog', {name: 'Create subsection'}),
    ).not.toBeInTheDocument()
    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      path: 'test_subsection',
      new_value: {},
    })
    expect(navigate).toHaveBeenCalledWith({
      to: '/projects/projectId/entries/entryId/archive/test_subsection',
    })
  })

  it('creates a polymorphic repeating sub section as the base type', async () => {
    const archive = mockData({
      empty: true,
      repeats: true,
      definitionsExtra: {test_subsection: [{test_quantity: 'test_value'}]},
    })

    await renderWithRouter(<Layout layout={layout} />)
    await userEvent.click(screen.getByTestId('AddCircleIcon'))

    expect(
      screen.queryByRole('dialog', {name: 'Create subsection'}),
    ).not.toBeInTheDocument()
    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      path: 'test_subsection/0',
      new_value: {},
    })
    expect(navigate).toHaveBeenCalledWith({
      to: '/projects/projectId/entries/entryId/archive/test_subsection/0',
    })
  })
})
