import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useDeleteProject} from '../../api/mutations'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {UploadResponse} from '../../models/graphResponseModels'
import DeleteMultipleProjectsDialog from './DeleteMultipleProjectsDialog'

vi.mock('../../api/mutations')
vi.mock('../../components/snackbar/useSnackbar')

const mockMutateAsync = vi.fn()
const mockShowSnackbar = vi.fn()

const mockRows: UploadResponse[] = [
  {upload_id: 'id-1', upload_name: 'Project One'} as UploadResponse,
  {upload_id: 'id-2', upload_name: 'Project Two'} as UploadResponse,
]

const singleRow: UploadResponse[] = [
  {upload_id: 'id-1', upload_name: 'Project One'} as UploadResponse,
]

const defaultProps = {
  open: true,
  setRowsToDelete: vi.fn(),
  onDeleted: vi.fn(),
  rowsToDelete: mockRows,
}

const setup = (props: Partial<typeof defaultProps> = {}) => {
  const user = userEvent.setup()
  const mergedProps = {...defaultProps, ...props}

  render(<DeleteMultipleProjectsDialog {...mergedProps} />)

  return {user, props: mergedProps}
}

beforeEach(() => {
  vi.clearAllMocks()

  vi.mocked(useDeleteProject).mockReturnValue({
    mutateAsync: mockMutateAsync,
  } as unknown as ReturnType<typeof useDeleteProject>)

  vi.mocked(useSnackbar).mockReturnValue({
    showSnackbar: mockShowSnackbar,
  } as unknown as ReturnType<typeof useSnackbar>)

  mockMutateAsync.mockResolvedValue({})
})

describe('DeleteMultipleProjectsDialog', () => {
  describe('rendering', () => {
    it('renders nothing when open is false', () => {
      setup({open: false})

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it.each([
      {
        rowsToDelete: mockRows,
        text: /you have selected 2 projects/i,
        button: /delete 2 projects anyway/i,
        description: 'plural label when multiple rows are provided',
      },
      {
        rowsToDelete: singleRow,
        text: /you have selected 1 project/i,
        button: /delete 1 project anyway/i,
        description: 'singular label when a single row is provided',
      },
    ])('uses $description', ({rowsToDelete, text, button}) => {
      setup({rowsToDelete})

      expect(screen.getByText(text)).toBeInTheDocument()
      expect(screen.getByRole('button', {name: button})).toBeInTheDocument()
    })

    it('renders buttons and messages', () => {
      setup()

      expect(
        screen.getByTestId('cancel-delete-elements-button'),
      ).toBeInTheDocument()
      expect(screen.getByTestId('delete-elements-button')).toBeInTheDocument()
      expect(
        screen.getByText(/this action can not be undone/i),
      ).toBeInTheDocument()
      expect(
        screen.getByText(/please confirm deleting projects/i),
      ).toBeInTheDocument()
    })
  })

  describe('cancel behaviour', () => {
    it('reset rows to delete when cancel button is clicked', async () => {
      const setRowsToDelete = vi.fn()
      const {user} = setup({setRowsToDelete})

      await user.click(screen.getByTestId('cancel-delete-elements-button'))

      expect(setRowsToDelete).toHaveBeenCalledOnce()
      expect(setRowsToDelete).toHaveBeenCalledWith([])
    })

    it('reset rows to delete when dialog backdrop is clicked', async () => {
      const setRowsToDelete = vi.fn()
      const {user} = setup({setRowsToDelete})

      // MUI Dialog renders a backdrop element
      const backdrop = document.querySelector(
        '.MuiBackdrop-root',
      ) as HTMLElement
      await user.click(backdrop)

      expect(setRowsToDelete).toHaveBeenCalledOnce()
      expect(setRowsToDelete).toHaveBeenCalledWith([])
    })
  })

  describe('delete behaviour', () => {
    it('calls mutateAsync for each row on delete', async () => {
      const {user} = setup()

      await user.click(screen.getByTestId('delete-elements-button'))

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledTimes(mockRows.length)
      })

      expect(mockMutateAsync).toHaveBeenCalledWith({projectId: 'id-1'})
      expect(mockMutateAsync).toHaveBeenCalledWith({projectId: 'id-2'})
    })

    it('shows success snackbar with correct count after deletion', async () => {
      const {user} = setup()

      await user.click(screen.getByTestId('delete-elements-button'))

      await waitFor(() => {
        expect(mockShowSnackbar).toHaveBeenCalledWith(
          '2 projects successfully deleted',
          {variant: 'success'},
        )
      })
    })

    it('calls onDeleted after deletion completes', async () => {
      const onDeleted = vi.fn()
      const {user} = setup({onDeleted})

      await user.click(screen.getByTestId('delete-elements-button'))

      await waitFor(() => {
        expect(onDeleted).toHaveBeenCalledOnce()
      })
    })

    it('shows the progress dialog while deleting', async () => {
      // Delay resolution so we can assert during deletion
      mockMutateAsync.mockImplementation(
        () => new Promise((resolve) => setTimeout(resolve, 10000)),
      )

      const {user} = setup()
      await user.click(screen.getByTestId('delete-elements-button'))
      screen.debug()

      expect(
        screen.getByText((_, element) => {
          return element?.textContent === 'Please DO NOT close this window'
        }),
      ).toBeInTheDocument()
      expect(screen.getByText(/deleting 2 elements/i)).toBeInTheDocument()
    })

    it('increments the deleted count in the progress dialog', async () => {
      // Create resolvers we control manually
      const resolvers: Array<() => void> = []

      mockMutateAsync.mockImplementation(
        () => new Promise<void>((resolve) => resolvers.push(resolve)),
      )

      const {user} = setup()
      await user.click(screen.getByTestId('delete-elements-button'))

      // 0 of 2 — nothing resolved yet
      expect(
        await screen.findByText(/0 of 2 elements deleted/i),
      ).toBeInTheDocument()

      // Resolve the first deletion and assert intermediate state
      resolvers[0]()
      await waitFor(() =>
        expect(
          screen.getByText(/1 of 2 elements deleted/i),
        ).toBeInTheDocument(),
      )
    })

    it('still calls onDeleted even when all deletions fail', async () => {
      mockMutateAsync.mockRejectedValue(new Error('Network error'))

      const onDeleted = vi.fn()
      const {user} = setup({onDeleted})

      await user.click(screen.getByTestId('delete-elements-button'))

      await waitFor(() => {
        expect(onDeleted).toHaveBeenCalledOnce()
      })
    })

    it('does not show success snackbar when all deletions fail', async () => {
      mockMutateAsync.mockRejectedValue(new Error('Network error'))

      const {user} = setup()

      await user.click(screen.getByTestId('delete-elements-button'))

      await waitFor(() => {
        expect(defaultProps.onDeleted).toHaveBeenCalled()
      })

      expect(mockShowSnackbar).not.toHaveBeenCalledWith(
        expect.stringContaining('successfully deleted'),
        expect.anything(),
      )
    })

    it('shows success snackbar with count of only successful deletions on partial failure', async () => {
      mockMutateAsync
        .mockResolvedValueOnce({}) // id-1 succeeds
        .mockRejectedValueOnce(new Error('fail')) // id-2 fails

      const {user} = setup()

      await user.click(screen.getByTestId('delete-elements-button'))

      await waitFor(() => {
        expect(mockShowSnackbar).toHaveBeenCalledWith(
          '1 projects successfully deleted',
          {variant: 'success'},
        )
      })
    })
  })
})
