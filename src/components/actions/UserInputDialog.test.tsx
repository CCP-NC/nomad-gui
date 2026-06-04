import {RJSFSchema} from '@rjsf/utils'
import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, vi} from 'vitest'

import {ACTION_ASSET_REF_TYPE} from '../../hooks/useActions'
import UserInputDialog from './UserInputDialog'
import {withActionAssetWidget} from './actionAssetSchema'

const mockMutate = vi.fn()
const mockUploadMutateAsync = vi.fn()
const mockShowSnackbar = vi.fn()
const mockShowError = vi.fn()

vi.mock('../../api/mutations', () => ({
  useActionUserInput: () => ({
    mutate: mockMutate,
    isPending: false,
    isError: false,
    error: null,
  }),
  useActionAssetUpload: () => ({
    mutateAsync: mockUploadMutateAsync,
    isPending: false,
  }),
}))

vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showSnackbar: mockShowSnackbar,
    showError: mockShowError,
  }),
}))

vi.mock('../../components/markdown/Markdown', () => ({
  default: ({content}: {content: string}) => <div>{content}</div>,
}))

vi.mock('@rjsf/validator-ajv8', () => ({
  default: {
    validateFormData: () => ({errors: []}),
  },
}))

describe('UserInputDialog', () => {
  beforeEach(() => {
    mockMutate.mockReset()
    mockUploadMutateAsync.mockReset()
    mockShowSnackbar.mockReset()
    mockShowError.mockReset()
  })

  it('uploads signal asset and submits action asset ref payload', async () => {
    const attachmentSchema = withActionAssetWidget(
      {
        type: 'object',
        required: ['filename', 'media_type', 'size'],
        properties: {
          filename: {type: 'string'},
          media_type: {type: 'string'},
          size: {type: 'number'},
        },
      },
      'file-upload',
      ['application/pdf'],
    )

    const schema: RJSFSchema = {
      type: 'object',
      properties: {
        attachment: attachmentSchema,
      },
    }

    mockUploadMutateAsync.mockResolvedValueOnce({
      _nomad_type: ACTION_ASSET_REF_TYPE,
      media_type: 'application/pdf',
      size: 22,
      filename: 'doc.pdf',
      sha256: 'def',
    })

    render(
      <UserInputDialog
        open
        actionInstanceId='workflow-1'
        signalName='answer_signal'
        title='Answer'
        schema={schema}
        onClose={vi.fn()}
      />,
    )

    const input = screen.getByLabelText('attachment file') as HTMLInputElement
    const file = new File(['pdf'], 'doc.pdf', {type: 'application/pdf'})
    fireEvent.change(input, {target: {files: [file]}})
    await waitFor(() => expect(mockUploadMutateAsync).toHaveBeenCalled())
    await userEvent.click(screen.getByRole('button', {name: /send response/i}))

    expect(mockMutate).toHaveBeenCalledWith(
      {
        actionInstanceId: 'workflow-1',
        signalName: 'answer_signal',
        payload: {
          attachment: {
            _nomad_type: ACTION_ASSET_REF_TYPE,
            media_type: 'application/pdf',
            size: 22,
            filename: 'doc.pdf',
            sha256: 'def',
          },
        },
      },
      expect.any(Object),
    )
  })

  it('supports ActionAssetRef fields defined via $ref', async () => {
    const schema: RJSFSchema = {
      type: 'object',
      $defs: {
        ActionAssetRef: {
          type: 'object',
          required: ['_nomad_type', 'filename', 'media_type', 'size'],
          properties: {
            _nomad_type: {type: 'string', const: ACTION_ASSET_REF_TYPE},
            filename: {type: 'string'},
            media_type: {type: 'string'},
            size: {type: 'number'},
          },
        },
      },
      properties: {
        image_file: {
          $ref: '#/$defs/ActionAssetRef',
        },
      },
      required: ['image_file'],
    }

    mockUploadMutateAsync.mockResolvedValueOnce({
      _nomad_type: ACTION_ASSET_REF_TYPE,
      media_type: 'image/png',
      size: 11,
      filename: 'image.png',
      sha256: 'xyz',
    })

    render(
      <UserInputDialog
        open
        actionInstanceId='workflow-1'
        signalName='answer_signal'
        title='Answer'
        schema={schema}
        onClose={vi.fn()}
      />,
    )

    const input = screen.getByLabelText('image_file file') as HTMLInputElement
    const file = new File(['png'], 'image.png', {type: 'image/png'})
    fireEvent.change(input, {target: {files: [file]}})
    await waitFor(() => expect(mockUploadMutateAsync).toHaveBeenCalled())
    await userEvent.click(screen.getByRole('button', {name: /send response/i}))

    expect(mockMutate).toHaveBeenCalledWith(
      {
        actionInstanceId: 'workflow-1',
        signalName: 'answer_signal',
        payload: {
          image_file: {
            _nomad_type: ACTION_ASSET_REF_TYPE,
            media_type: 'image/png',
            size: 11,
            filename: 'image.png',
            sha256: 'xyz',
          },
        },
      },
      expect.any(Object),
    )
  })
})
