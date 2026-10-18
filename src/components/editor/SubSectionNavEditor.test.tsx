import {act, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {Api, ApiContext} from '../../api/ApiContext'
import * as queries from '../../api/queries'
import {MSectionRequest} from '../../models/graphRequestModels'
import {MSectionResponse} from '../../models/graphResponseModels'
import useEntry, {EntryContextProps} from '../../pages/entry/EntryContext'
import {Section} from '../../utils/metainfo'
import {renderWithRouter} from '../../utils/test.helper'
import {addDefinitions, mockArchive} from '../archive/archive.helper'
import {Layout} from '../layout/Layout'
import {SubSectionNav} from './SubSectionNavEditor'

const queryClientMocks = vi.hoisted(() => ({
  ensureQueryData: vi.fn(),
  getQueryState: vi.fn(() => undefined),
  prefetchQuery: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('@tanstack/react-query', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-query')>()),
  useQueryClient: () => queryClientMocks,
}))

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
    queryClientMocks.ensureQueryData.mockReset()
    queryClientMocks.getQueryState.mockReset().mockReturnValue(undefined)
    queryClientMocks.prefetchQuery.mockReset()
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

  it('uses the referenced entry for subsection navigation in a preview', async () => {
    mockArchive({
      entryId: 'referenced-entry',
      data: addDefinitions({
        test_subsection: {test_quantity: 'test_value'},
      }),
    })
    vi.mocked(useEntry).mockReturnValue({
      index: {
        entry_id: 'referenced-entry',
        upload_id: 'referenced-project',
      },
    } as unknown as EntryContextProps)

    await renderWithRouter(<Layout layout={layout} />)

    expect(screen.getByRole('link', {name: 'Test subsection'})).toHaveAttribute(
      'href',
      '/projects/referenced-project/entries/referenced-entry/archive/test_subsection',
    )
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
    queryClientMocks.ensureQueryData.mockResolvedValue({})
    const mockApi = {} as Api

    await renderWithRouter(
      <ApiContext.Provider value={mockApi}>
        <Layout layout={layout} />
      </ApiContext.Provider>,
    )
    await userEvent.click(screen.getByTestId('ExpandMoreIcon'))

    expect(queryClientMocks.ensureQueryData).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: ['archive', 'entryId', 'test_subsection'],
      }),
    )
    expect(queryClientMocks.ensureQueryData).toHaveBeenCalledTimes(1)
  })

  it('does not fetch subsection archive data when request is already loaded', async () => {
    const archive = mockData({repeats: true})
    vi.spyOn(archive, 'hasRequestBeenMade').mockReturnValue(true)
    const mockApi = {} as Api

    await renderWithRouter(
      <ApiContext.Provider value={mockApi}>
        <Layout layout={layout} />
      </ApiContext.Provider>,
    )
    await userEvent.click(screen.getByTestId('ExpandMoreIcon'))

    expect(queryClientMocks.ensureQueryData).not.toHaveBeenCalled()
  })

  it('fetches subsection archive data when only a parent request was completed', async () => {
    const archive = mockData({repeats: true})
    vi.spyOn(archive, 'hasRequestBeenMade').mockReturnValue(false)
    queryClientMocks.ensureQueryData.mockResolvedValue({})
    const mockApi = {} as Api

    await renderWithRouter(
      <ApiContext.Provider value={mockApi}>
        <Layout layout={layout} />
      </ApiContext.Provider>,
    )
    await userEvent.click(screen.getByTestId('ExpandMoreIcon'))

    expect(queryClientMocks.ensureQueryData).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: ['archive', 'entryId', 'test_subsection'],
      }),
    )
    expect(queryClientMocks.ensureQueryData).toHaveBeenCalledTimes(1)
  })

  it('renders labels after a shallow repeated-section response is hydrated', async () => {
    const hydratedData = addDefinitions({
      test_subsection: [{label: 'H'}, {label: 'O'}],
    })
    const items = hydratedData.test_subsection as MSectionResponse[]
    items.forEach((item) => {
      const definition = item.m_def as Section
      definition.more = {label_quantity: 'label'}
    })
    const shallowData = {
      ...hydratedData,
      test_subsection: (hydratedData.test_subsection as MSectionResponse[]).map(
        (item) => ({m_def: item.m_def}),
      ),
    }
    const archive = mockArchive({data: shallowData})
    let resolveArchiveResponse: (() => void) | undefined
    const archiveResponse = new Promise<void>((resolve) => {
      resolveArchiveResponse = resolve
    })
    queryClientMocks.ensureQueryData.mockImplementation(async () => {
      await archiveResponse
      const request = queries.createArchiveRequest('test_subsection')
      archive.startUpdate(request.archive as MSectionRequest)
      archive.commitUpdate(hydratedData, {})
    })
    const mockApi = {} as Api

    await renderWithRouter(
      <ApiContext.Provider value={mockApi}>
        <Layout layout={layout} />
      </ApiContext.Provider>,
    )
    await userEvent.click(screen.getByText('Test subsection'))

    expect(queryClientMocks.ensureQueryData).toHaveBeenCalledTimes(1)
    // without their label quantities, the items show their index
    expect(screen.getByRole('link', {name: '0'})).toBeInTheDocument()
    expect(screen.getByRole('link', {name: '1'})).toBeInTheDocument()

    resolveArchiveResponse?.()

    expect(await screen.findByRole('link', {name: 'H'})).toBeInTheDocument()
    expect(await screen.findByRole('link', {name: 'O'})).toBeInTheDocument()
  })

  it('does not duplicate a pending fetch when rapidly re-expanding', async () => {
    mockData({repeats: true})
    let resolveArchiveResponse: (() => void) | undefined
    const archiveResponse = new Promise<void>((resolve) => {
      resolveArchiveResponse = resolve
    })
    queryClientMocks.ensureQueryData.mockReturnValue(archiveResponse)
    const mockApi = {} as Api

    await renderWithRouter(
      <ApiContext.Provider value={mockApi}>
        <Layout layout={layout} />
      </ApiContext.Provider>,
    )
    const toggle = screen.getByTestId('toggle')
    await userEvent.click(toggle)
    await userEvent.click(toggle)
    await userEvent.click(toggle)

    expect(queryClientMocks.ensureQueryData).toHaveBeenCalledTimes(1)
    resolveArchiveResponse?.()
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

  it('allows keyboard activation for remove button with accessible name', async () => {
    const archive = mockData()
    await renderWithRouter(<Layout layout={layout} />)
    const removeButton = screen.getByRole('button', {
      name: 'Remove Test subsection subsection',
    })
    expect(removeButton).toHaveAttribute('tabindex', '0')
    removeButton.focus()
    await act(async () => {
      await userEvent.keyboard('{Enter}')
    })
    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'remove',
      path: 'test_subsection',
    })
  })

  it('allows keyboard activation for add button with accessible name', async () => {
    const archive = mockData({
      empty: true,
      definitionsExtra: {test_subsection: {test_quantity: 'test_value'}},
    })
    await renderWithRouter(<Layout layout={layout} />)
    const addButton = screen.getByRole('button', {
      name: 'Add Test subsection subsection',
    })
    expect(addButton).toHaveAttribute('tabindex', '0')
    addButton.focus()
    await act(async () => {
      await userEvent.keyboard('{Enter}')
    })
    expect(archive.changeStack.length).toBe(1)
    expect(archive.changeStack[0]).toMatchObject({
      action: 'upsert',
      path: 'test_subsection',
    })
  })
})
