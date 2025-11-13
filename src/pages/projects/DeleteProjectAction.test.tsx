import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {EntryResponse} from '../../models/graphResponseModels'
import DeleteProjectAction from './DeleteProjectAction'
import {useDeleteProjectWithReferenceCheck} from './useDeleteProjectWithReferenceCheck'

vi.mock('./useDeleteProjectWithReferenceCheck')
vi.mock('./DeletingReferencesTable', () => ({
  __esModule: true,
  default: () => <div data-testid='deleting-references-table' />,
}))

const mockMutate = vi.fn()
const mockCheckReferences = vi.fn()

const mockProject = {
  upload_id: '1',
  upload_name: 'Test Project',
}

const mockBrokenEntries: EntryResponse[] = [
  {
    entry_id: '2',
    mainfile_path: 'path/to/file',
    upload_id: '2',
  },
]

const mockUseDeleteProjectReturnValue = {
  mutate: mockMutate,
  isPending: false,
  error: null,
  entryReferences: [],
  brokenEntries: [],
  checkReferences: mockCheckReferences,
  data: undefined,
  variables: undefined,
  isError: false,
  isIdle: false,
  isSuccess: false,
  status: 'idle' as const,
  isPaused: false,
  mutateAsync: vi.fn(),
  reset: vi.fn(),
  context: undefined,
  failureCount: 0,
  failureReason: null,
  submittedAt: 0,
}

describe('DeleteProjectAction', () => {
  it('should open dialog and call checkReferences on click', () => {
    vi.mocked(useDeleteProjectWithReferenceCheck).mockReturnValue(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockUseDeleteProjectReturnValue as any,
    )

    render(<DeleteProjectAction project={mockProject} />)

    fireEvent.click(screen.getByText('Delete'))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(mockCheckReferences).toHaveBeenCalledWith('1')
  })

  it('should render DeletingReferencesTable when there are broken entries', () => {
    vi.mocked(useDeleteProjectWithReferenceCheck).mockReturnValue({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(mockUseDeleteProjectReturnValue as any),
      brokenEntries: mockBrokenEntries,
    })

    render(<DeleteProjectAction project={mockProject} />)

    fireEvent.click(screen.getByText('Delete'))

    expect(screen.getByTestId('deleting-references-table')).toBeInTheDocument()
  })

  it('should call mutate on delete button click', () => {
    vi.mocked(useDeleteProjectWithReferenceCheck).mockReturnValue(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockUseDeleteProjectReturnValue as any,
    )

    render(<DeleteProjectAction project={mockProject} />)

    fireEvent.click(screen.getByText('Delete'))
    fireEvent.click(screen.getByRole('button', {name: 'Delete'}))

    expect(mockMutate).toHaveBeenCalledWith('1')
  })

  it('should close dialog on cancel button click', async () => {
    vi.mocked(useDeleteProjectWithReferenceCheck).mockReturnValue(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockUseDeleteProjectReturnValue as any,
    )

    render(<DeleteProjectAction project={mockProject} />)

    fireEvent.click(screen.getByText('Delete'))
    fireEvent.click(screen.getByRole('button', {name: 'Cancel'}))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })
})
