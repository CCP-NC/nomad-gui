import {screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, vi} from 'vitest'

import {TEST_STORAGE_KEY} from '../../components/userStorage/testUtils'
import {renderWithRouter} from '../../utils/test.helper'
import ProjectFilesDeleteDialog from './ProjectFilesDeleteDialog'

const deleteAPICall = vi.fn()
const deletedFn = vi.fn()
const cancelFn = vi.fn()

beforeEach(() => {
  deleteAPICall.mockReset()
  deletedFn.mockReset()
  cancelFn.mockReset()
  // reset all mocks
  vi.resetAllMocks()
  localStorage.clear()
})
vi.mock('../../api/useApi', () => ({
  default: () => {
    return {
      get: vi.fn(),
    }
  },
}))
vi.mock('../../api/mutations', () => ({
  useDeleteFile: () => ({
    mutateAsync: deleteAPICall,
  }),
}))
vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showError: vi.fn(),
  }),
}))
vi.mock('../../hooks/useEntryReferences', () => ({
  default: (entryIds: string[]) => {
    if (entryIds.length === 0) return []
    return [
      {
        main_author: {name: 'user', user_id: 'abc'},
        mainfile: 'reference0.yaml',
        upload_id: '123',
        upload_name: 'ref0',
      },
      {
        main_author: {name: 'user', user_id: 'abc'},
        mainfile: 'reference1.yaml',
        upload_id: '123',
        upload_name: 'ref0',
      },
    ]
  },
}))

async function renderDialog(
  props: Partial<React.ComponentProps<typeof ProjectFilesDeleteDialog>>,
) {
  await renderWithRouter(
    <ProjectFilesDeleteDialog
      {...props}
      rowsToDelete={props.rowsToDelete ?? []}
      onDeleted={props.onDeleted ?? deletedFn}
      onCancel={props.onCancel ?? cancelFn}
      open={props.open ?? true}
      uploadId={props.uploadId ?? 'upload_id_123'}
    />,
  )
}
describe('TestDeleteFilesDialog', () => {
  it('Show alert when folder is selected', async () => {
    await renderDialog({
      rowsToDelete: [
        {name: 'hey', size: 123, m_is: 'Directory' as unknown as undefined},
      ],
    })
    expect(
      screen.getByText(
        'The selected folder(s) may contain entries referenced by other projects. Because the system cannot determine cross-project dependencies inside folders, any broken or affected entries won’t appear in the list below. Proceed with caution.',
      ),
    ).toBeVisible()
  })

  it('Show a list of entries when selected', async () => {
    await renderDialog({
      rowsToDelete: [
        {name: 'hey', size: 123, m_is: 'File' as unknown as undefined},
        {
          name: 'file0',
          size: 123,
        },
        {
          name: 'entry1.yaml',
          size: 123,
          entry: {entry_id: 'entry1', upload_id: 'upload_1'},
          path: 'entry1.yaml',
        },
      ],
    })
    expect(screen.getByText('Entries being deleted')).toBeVisible()
    expect(screen.getByText('entry1.yaml')).toBeVisible()
    expect(screen.getByText('upload_1')).toBeVisible()
  })
  it('Show the list of references', async () => {
    await renderDialog({
      rowsToDelete: [
        {
          name: 'file1',
          size: 123,
          entry: {entry_id: 'entry1', upload_id: 'upload_123'},
          path: 'entry1.yaml',
        },
      ],
    })

    expect(await screen.findByText('reference0.yaml')).toBeVisible()
    expect(await screen.findByText('reference1.yaml')).toBeVisible()
  })
  it('Delete action', async () => {
    await renderDialog({
      rowsToDelete: [
        {
          name: 'file1_entry',
          size: 123,
          entry: {entry_id: 'entry1_id', upload_id: 'upload_123'},
          path: 'entry1.yaml',
        },
      ],
    })
    const deleteButton = await screen.findByTestId('delete-elements-button')
    expect(deleteButton).toBeVisible()
    await userEvent.click(deleteButton)
    expect(deletedFn).toHaveBeenCalledTimes(1)
    expect(deleteAPICall).toHaveBeenCalledTimes(1)
    expect(deleteAPICall).toHaveBeenCalledWith({
      filePath: 'raw/file1_entry',
      triggerProcessing: true,
    })
  })

  it('Deletes multiple files without waiting between items', async () => {
    await renderDialog({
      rowsToDelete: [
        {
          name: 'file1_entry',
          size: 123,
          entry: {entry_id: 'entry1_id', upload_id: 'upload_123'},
          path: 'entry1.yaml',
        },
        {
          name: 'file2_entry',
          size: 123,
          entry: {entry_id: 'entry2_id', upload_id: 'upload_123'},
          path: 'entry2.yaml',
        },
      ],
    })
    const deleteButton = await screen.findByTestId('delete-elements-button')
    await userEvent.click(deleteButton)

    expect(deleteAPICall).toHaveBeenCalledTimes(2)
    expect(deleteAPICall).toHaveBeenNthCalledWith(1, {
      filePath: 'raw/file1_entry',
      triggerProcessing: false,
    })
    expect(deleteAPICall).toHaveBeenNthCalledWith(2, {
      filePath: 'raw/file2_entry',
      triggerProcessing: true,
    })
  })

  it('triggers processing on the final delete when auto reprocessing is enabled', async () => {
    localStorage.setItem(
      TEST_STORAGE_KEY,
      JSON.stringify({
        projects: {
          upload_id_123: {
            autoReprocessEnabled: true,
          },
        },
      }),
    )

    await renderDialog({
      rowsToDelete: [
        {
          name: 'file1_entry',
          size: 123,
          entry: {entry_id: 'entry1_id', upload_id: 'upload_123'},
          path: 'entry1.yaml',
        },
        {
          name: 'file2_entry',
          size: 123,
          entry: {entry_id: 'entry2_id', upload_id: 'upload_123'},
          path: 'entry2.yaml',
        },
      ],
      uploadId: 'upload_id_123',
    })

    const deleteButton = await screen.findByTestId('delete-elements-button')
    await userEvent.click(deleteButton)

    expect(deleteAPICall).toHaveBeenCalledTimes(2)
    expect(deleteAPICall).toHaveBeenNthCalledWith(1, {
      filePath: 'raw/file1_entry',
      triggerProcessing: false,
    })
    expect(deleteAPICall).toHaveBeenNthCalledWith(2, {
      filePath: 'raw/file2_entry',
      triggerProcessing: true,
    })
  })

  it('Retries transient upload-busy errors and completes deletion', async () => {
    deleteAPICall
      .mockRejectedValueOnce(
        new Error('The upload is currently blocked by another process.'),
      )
      .mockResolvedValueOnce(undefined)

    await renderDialog({
      rowsToDelete: [
        {
          name: 'file1',
          size: 123,
        },
      ],
    })

    await userEvent.click(await screen.findByTestId('delete-elements-button'))

    await waitFor(() => {
      expect(deleteAPICall).toHaveBeenCalledTimes(2)
      expect(deletedFn).toHaveBeenCalledTimes(1)
    })
  })

  it('Does not call onDeleted when deletion fails', async () => {
    deleteAPICall.mockRejectedValue(new Error('fatal error'))

    await renderDialog({
      rowsToDelete: [
        {
          name: 'file1',
          size: 123,
        },
      ],
    })

    await userEvent.click(await screen.findByTestId('delete-elements-button'))

    await waitFor(() => {
      expect(deletedFn).toHaveBeenCalledTimes(0)
    })
  })

  it('Cancel action', async () => {
    await renderDialog({
      rowsToDelete: [
        {
          name: 'file1',
          size: 123,
          entry: {entry_id: 'entry1_id', upload_id: 'upload_123'},
        },
      ],
    })
    const cancelButton = await screen.findByTestId(
      'cancel-delete-elements-button',
    )
    expect(cancelButton).toBeVisible()
    await userEvent.click(cancelButton)
    expect(cancelFn).toHaveBeenCalledTimes(1)
    expect(deleteAPICall).toHaveBeenCalledTimes(0)
    expect(deletedFn).toHaveBeenCalledTimes(0)
  })
})
