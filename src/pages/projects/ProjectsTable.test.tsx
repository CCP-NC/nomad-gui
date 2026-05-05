import {act, fireEvent, screen} from '@testing-library/react'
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

  it('should render the table with data', async () => {
    await renderWithRouter(<ProjectsTable {...defaultProps} />)
    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()
  })

  it('should render rows beyond the default 10-row table page size', async () => {
    await renderWithRouter(<ProjectsTable {...defaultProps} />)

    expect(screen.getByText('Project 11')).toBeInTheDocument()
    expect(screen.getByText('Project 12')).toBeInTheDocument()
  })

  it('go to next page should trigger navigation', async () => {
    await renderWithRouter(<ProjectsTable {...defaultProps} />)

    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()

    const nextPageButton = screen.getByText('Load More')
    act(() => fireEvent.click(nextPageButton))
    expect(mockSetPagination).toHaveBeenCalledWith({page_size: 100})
  })
  it('sorting change should trigger navigation', async () => {
    await renderWithRouter(<ProjectsTable {...defaultProps} />)

    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()

    const elements = screen.getAllByRole('button', {
      name: 'Sort by Name descending',
    })

    fireEvent.click(elements[0])
    expect(mockSetPagination).toHaveBeenCalledWith({
      order: 'desc',
      order_by: 'upload_name',
    })
  })

  it('should render pin buttons for each row', async () => {
    await renderWithRouter(<ProjectsTable {...defaultProps} />)

    const pinButtons = screen.getAllByRole('button', {name: 'Pin'})
    expect(pinButtons.length).toBeGreaterThan(0)
  })

  it('should call togglePinnedProject when pin button is clicked', async () => {
    await renderWithRouter(<ProjectsTable {...defaultProps} />)

    const pinButtons = screen.getAllByRole('button', {name: 'Pin'})
    fireEvent.click(pinButtons[0])

    expect(mockTogglePinnedProject).toHaveBeenCalledWith({
      id: '1',
      title: 'Project 1',
      path: '/projects/1',
    })
  })

  it('should show pinned state for pinned projects', async () => {
    await renderWithRouter(
      <ProjectsTable {...defaultProps} pinnedProjectIds={['1', '3']} />,
    )

    const pinButtons = screen.getAllByRole('button', {name: 'Pin'})
    // First and third buttons should have primary color (pinned state)
    expect(pinButtons[0]).toHaveClass('MuiIconButton-colorPrimary')
    expect(pinButtons[2]).toHaveClass('MuiIconButton-colorPrimary')
    // Second button should have default color (unpinned state)
    expect(pinButtons[1]).not.toHaveClass('MuiIconButton-colorPrimary')
  })
})
