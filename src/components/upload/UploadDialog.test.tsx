import {render, screen, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import UploadDialog from './UploadDialog'

describe('UploadDialog', () => {
  it('renders nothing when batchProgress and dirProgress are both null/unset and no overwrite', () => {
    const {container} = render(
      <UploadDialog batchProgress={null} dirProgress={null} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  describe('file upload progress', () => {
    it('shows "Uploading data" title, a single progress bar, the correct percentage, and no batch labels', () => {
      render(<UploadDialog batchProgress={null} dirProgress={75} />)
      expect(screen.getByText('Uploading data')).toBeInTheDocument()
      expect(screen.getByRole('progressbar')).toBeInTheDocument()
      expect(screen.getByText('75%')).toBeInTheDocument()
      expect(screen.queryByText('Batches completed')).not.toBeInTheDocument()
      expect(
        screen.queryByText('Current batch progress'),
      ).not.toBeInTheDocument()
    })
  })

  describe('directory upload progress', () => {
    it('shows "Uploading data" title, two progress bars, batch labels, and correct percentages', () => {
      render(<UploadDialog batchProgress={40} dirProgress={60} />)
      expect(screen.getByText('Uploading data')).toBeInTheDocument()
      expect(screen.getAllByRole('progressbar')).toHaveLength(2)
      const batchSection = screen.getByText('Batches completed').closest('div')!
      expect(within(batchSection).getByText('40%')).toBeInTheDocument()
      const currentBatchSection = screen
        .getByText('Current batch progress')
        .closest('div')!
      expect(within(currentBatchSection).getByText('60%')).toBeInTheDocument()
    })
  })

  describe('overwrite confirmation', () => {
    const user = userEvent.setup()

    it('shows "Overwrite file" title and the file count', () => {
      render(
        <UploadDialog
          batchProgress={null}
          overwriteFileNames={['a.txt', 'b.txt', 'c.txt']}
        />,
      )
      expect(screen.getByText('Overwrite file')).toBeInTheDocument()
      expect(
        screen.getByText(
          'At least one of the 3 files already exists. Do you want to overwrite them?',
        ),
      ).toBeInTheDocument()
    })

    it('shows Cancel and Overwrite buttons and no upload progress elements', () => {
      render(
        <UploadDialog batchProgress={null} overwriteFileNames={['file.txt']} />,
      )
      expect(screen.getByRole('button', {name: 'Cancel'})).toBeInTheDocument()
      expect(
        screen.getByRole('button', {name: 'Overwrite'}),
      ).toBeInTheDocument()
      expect(screen.queryByText('Uploading data')).not.toBeInTheDocument()
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    })

    it('calls onCancelOverwrite when Cancel is clicked', async () => {
      const onCancel = vi.fn()
      render(
        <UploadDialog
          batchProgress={null}
          overwriteFileNames={['file.txt']}
          onCancelOverwrite={onCancel}
        />,
      )
      await user.click(screen.getByRole('button', {name: 'Cancel'}))
      expect(onCancel).toHaveBeenCalledOnce()
    })

    it('calls onConfirmOverwrite when Overwrite is clicked', async () => {
      const onConfirm = vi.fn()
      render(
        <UploadDialog
          batchProgress={null}
          overwriteFileNames={['file.txt']}
          onConfirmOverwrite={onConfirm}
        />,
      )
      await user.click(screen.getByRole('button', {name: 'Overwrite'}))
      expect(onConfirm).toHaveBeenCalledOnce()
    })
  })
})
