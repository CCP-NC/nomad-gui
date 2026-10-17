import {act} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {ApiError} from '../../../api/ApiProvider'
import {render} from '../../../utils/test.helper'
import {makeTestFile} from '../../../utils/utils'
import DragDropProjectQuickAction from './DragDropProjectQuickAction'

// Capture the onDrop callback passed to useDropzone so we can invoke it
// directly, bypassing jsdom's incomplete DataTransfer support.
let capturedOnDrop: ((files: File[]) => void) | undefined

vi.mock('react-dropzone', () => ({
  useDropzone: ({onDrop}: {onDrop: (files: File[]) => void}) => {
    capturedOnDrop = onDrop
    return {
      getRootProps: () => ({}),
      getInputProps: () => ({}),
      isDragActive: false,
      open: vi.fn(),
    }
  },
}))

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => vi.fn(),
}))

const mockPost = vi.fn()
vi.mock('../../../api/useApi', () => ({
  __esModule: true,
  default: () => ({post: mockPost}),
}))

const mockShowError = vi.fn()
vi.mock('../../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showError: mockShowError}),
}))

vi.mock('../../../hooks/useUploadLimit', () => ({
  useUploadLimit: () => ({isAtLimit: false}),
}))

describe('DragDropProjectQuickAction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('reports a generic upload failure to the snackbar only once', async () => {
    // useCreateProject's own onError (mutations.ts) already calls showError
    // for non-upload-limit errors. The component must not call showError
    // again for the same error.
    mockPost.mockRejectedValue(new Error('Network error'))

    render(<DragDropProjectQuickAction label='Drop' icon={null} />)

    await act(async () => {
      await capturedOnDrop?.([makeTestFile('measurement.txt')])
    })

    expect(mockShowError).toHaveBeenCalledTimes(1)
    expect(mockShowError).toHaveBeenCalledWith(new Error('Network error'))
  })

  it('does not report the upload-limit error to the snackbar at all', async () => {
    mockPost.mockRejectedValue(
      new ApiError('Limit of unpublished uploads exceeded for user.', 400),
    )

    render(<DragDropProjectQuickAction label='Drop' icon={null} />)

    await act(async () => {
      await capturedOnDrop?.([makeTestFile('measurement.txt')])
    })

    expect(mockShowError).not.toHaveBeenCalled()
  })
})
