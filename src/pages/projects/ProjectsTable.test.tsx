import {screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {ProjectsResponse} from '../../api/queries'
import {renderWithRouter} from '../../utils/test.helper'
import ProjectsTable from './ProjectsTable'

const mockSetPagination = vi.fn()
const mockTogglePinnedProject = vi.fn()
const mockSetProjectNameSearch = vi.fn()

vi.mock('./DeleteMultipleProjectsDialog', () => {
  return {
    default: () => null,
  }
})

vi.mock('../../hooks/useUserGroups', () => ({
  useUserGroups: () => [],
}))

vi.mock('../../components/routing/usePagination', () => ({
  default: () => [
    {
      page: 1,
      per_page: 5,
      page_size: 50,
      total: 100,
    },
    mockSetPagination,
  ],
}))

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ProjectsTable Component', () => {
  const mockData: ProjectsResponse = {
    data: Array.from({length: 12}, (_, index) => ({
      upload_id: `${index + 1}`,
      upload_name: `Project ${index + 1}`,
      published: true,
      with_embargo: false,
      main_author: {user_id: 'loggedInUserId'},
      authors: [],
      viewers: [],
      viewer_groups: [],
      writer_groups: [],
    })),
    pagination: {
      page: 1,
      page_size: 50,
      total: 12,
    },
  }

  const defaultProps = {
    data: mockData,
    projectNameSearch: '',
    onProjectNameSearchChange: mockSetProjectNameSearch,
    pinnedProjectIds: [] as string[],
    togglePinnedProject: mockTogglePinnedProject,
  }

  const setup = async (props = defaultProps) => {
    const user = userEvent.setup()
    const result = await renderWithRouter(<ProjectsTable {...props} />)
    return {user, ...result}
  }

  it('should render the table with data', async () => {
    await setup()
    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()
  })

  it('should render rows beyond the default 10-row table page size', async () => {
    await setup()

    expect(screen.getByText('Project 11')).toBeInTheDocument()
    expect(screen.getByText('Project 12')).toBeInTheDocument()
  })

  it('go to next page should trigger navigation', async () => {
    const {user} = await setup()

    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()

    const nextPageButton = screen.getByText('Load More')
    await user.click(nextPageButton)
    expect(mockSetPagination).toHaveBeenCalledWith({page_size: 100})
  })
  it('sorting change should trigger navigation', async () => {
    const {user} = await setup()

    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()

    const elements = screen.getAllByRole('button', {
      name: 'Sort by Name descending',
    })

    await user.click(elements[0])
    expect(mockSetPagination).toHaveBeenCalledWith({
      order: 'desc',
      order_by: 'upload_name',
    })
  })

  it('should render pin buttons for each row', async () => {
    await setup()

    const pinButtons = screen.getAllByRole('button', {name: 'Pin'})
    expect(pinButtons.length).toBeGreaterThan(0)
  })

  it('should call togglePinnedProject when pin button is clicked', async () => {
    const {user} = await setup()

    const pinButtons = screen.getAllByRole('button', {name: 'Pin'})
    await user.click(pinButtons[0])

    expect(mockTogglePinnedProject).toHaveBeenCalledWith({
      id: '1',
      title: 'Project 1',
      path: '/projects/1',
    })
  })

  it('should show pinned state for pinned projects', async () => {
    await setup({...defaultProps, pinnedProjectIds: ['1', '3']})

    const pinButtons = screen.getAllByRole('button', {name: 'Pin'})
    // First and third buttons should have primary color (pinned state)
    expect(pinButtons[0]).toHaveClass('MuiIconButton-colorPrimary')
    expect(pinButtons[2]).toHaveClass('MuiIconButton-colorPrimary')
    // Second button should have default color (unpinned state)
    expect(pinButtons[1]).not.toHaveClass('MuiIconButton-colorPrimary')
  })

  it('should toggle the Unpublished filter chip on and off without leaking a published-only filter', async () => {
    const {user} = await setup()

    const unpublishedChip = screen.getByRole('button', {name: 'Unpublished'})

    // Initially unselected: no filter applied, i.e. both published and
    // unpublished projects are shown.
    expect(unpublishedChip).not.toHaveClass('MuiChip-colorPrimary')
    expect(window.location.search).not.toContain('is_published')

    // Selecting the chip filters down to unpublished projects only, mirroring
    // the API's is_published=false ("only include unpublished uploads").
    await user.click(unpublishedChip)
    await waitFor(() =>
      expect(unpublishedChip).toHaveClass('MuiChip-colorPrimary'),
    )
    expect(window.location.search).toContain('is_published=false')

    // Clicking again must clear the filter entirely (is_published unset, so
    // everything is shown again), rather than flipping it to
    // is_published=true, which would mean "published only".
    await user.click(unpublishedChip)
    await waitFor(() =>
      expect(unpublishedChip).not.toHaveClass('MuiChip-colorPrimary'),
    )
    expect(window.location.search).not.toContain('is_published')
  })

  it('should toggle the Owned and Unpublished filter chips independently', async () => {
    const {user} = await setup()

    const ownedChip = screen.getByRole('button', {name: 'Owned'})
    const unpublishedChip = screen.getByRole('button', {name: 'Unpublished'})

    await user.click(ownedChip)
    await waitFor(() => expect(ownedChip).toHaveClass('MuiChip-colorPrimary'))
    expect(unpublishedChip).not.toHaveClass('MuiChip-colorPrimary')

    await user.click(unpublishedChip)
    await waitFor(() =>
      expect(unpublishedChip).toHaveClass('MuiChip-colorPrimary'),
    )
    expect(ownedChip).toHaveClass('MuiChip-colorPrimary')
  })
})
