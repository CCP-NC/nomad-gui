import {RJSFSchema} from '@rjsf/utils'
import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, vi} from 'vitest'

import {ACTION_ASSET_REF_TYPE} from '../../hooks/useActions'
import ActionForm from './ActionForm'
import {withActionAssetWidget} from './actionAssetSchema'

const mockMutate = vi.fn()
const mockUploadMutateAsync = vi.fn()
const mockApiPost = vi.fn()

vi.mock('../../api/mutations', () => ({
  useActionSubmit: () => ({
    mutate: mockMutate,
    isPending: false,
    isError: false,
    error: null,
    isSuccess: false,
    data: null,
  }),
  useActionAssetUpload: () => ({
    mutateAsync: mockUploadMutateAsync,
    isPending: false,
  }),
}))

vi.mock('../../api/useApi', () => ({
  default: () => ({
    post: mockApiPost,
  }),
}))

vi.mock('@rjsf/validator-ajv8', () => ({
  default: {
    isValid: () => true,
    validateFormData: () => ({errors: []}),
  },
}))

describe('ActionForm', () => {
  beforeEach(() => {
    mockMutate.mockReset()
    mockUploadMutateAsync.mockReset()
    mockApiPost.mockReset()
  })

  const schema: RJSFSchema = {
    type: 'object',
    properties: {
      name: {
        type: 'string',
      },
    },
  }

  it('should render the form', () => {
    render(<ActionForm schema={schema} actionId='test_action' />)
    expect(screen.getByLabelText('name')).toBeInTheDocument()
  })

  it('should call mutate on submit', async () => {
    mockApiPost.mockResolvedValue({})
    render(<ActionForm schema={schema} actionId='test_action' />)
    await userEvent.type(screen.getByLabelText('name'), 'test name')
    await userEvent.click(screen.getByRole('button', {name: /submit/i}))
    expect(mockMutate).toHaveBeenCalledWith(
      {
        actionId: 'test_action',
        payload: {data: {name: 'test name'}},
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
      }),
    )
  })

  it('should call onCancel when cancel button is clicked', async () => {
    const onCancel = vi.fn()
    render(
      <ActionForm schema={schema} actionId='test_action' onCancel={onCancel} />,
    )
    await userEvent.click(screen.getByRole('button', {name: /cancel/i}))
    expect(onCancel).toHaveBeenCalled()
  })

  it('should not render cancel button when onCancel is not provided', () => {
    render(<ActionForm schema={schema} actionId='test_action' />)
    expect(
      screen.queryByRole('button', {name: /cancel/i}),
    ).not.toBeInTheDocument()
  })

  it('should upload action asset and submit asset ref payload', async () => {
    const recordingSchema = withActionAssetWidget(
      {
        type: 'object',
        required: ['filename', 'media_type', 'size'],
        properties: {
          filename: {type: 'string'},
          media_type: {type: 'string'},
          size: {type: 'number'},
        },
      },
      'audio-upload',
      ['audio/*'],
    )

    const schemaWithAsset: RJSFSchema = {
      type: 'object',
      properties: {
        recording: recordingSchema,
      },
    }

    mockUploadMutateAsync.mockResolvedValueOnce({
      _nomad_type: ACTION_ASSET_REF_TYPE,
      media_type: 'audio/webm',
      size: 12,
      filename: 'recording.webm',
      sha256: 'abc',
    })
    mockApiPost.mockResolvedValue({
      _nomad_type: ACTION_ASSET_REF_TYPE,
      media_type: 'audio/webm',
      size: 12,
      filename: 'recording.webm',
      sha256: 'abc',
    })

    render(<ActionForm schema={schemaWithAsset} actionId='test_action' />)
    const input = screen.getByLabelText('recording file') as HTMLInputElement
    const file = new File(['audio'], 'recording.webm', {type: 'audio/webm'})
    fireEvent.change(input, {target: {files: [file]}})
    await waitFor(() => expect(mockUploadMutateAsync).toHaveBeenCalled())
    await userEvent.click(screen.getByRole('button', {name: /submit/i}))

    expect(mockMutate).toHaveBeenCalledWith(
      {
        actionId: 'test_action',
        payload: {
          data: {
            recording: {
              _nomad_type: ACTION_ASSET_REF_TYPE,
              media_type: 'audio/webm',
              size: 12,
              filename: 'recording.webm',
              sha256: 'abc',
            },
          },
        },
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      }),
    )
    expect(mockApiPost).not.toHaveBeenCalled()
  })

  it('supports ActionAssetRef fields defined via $ref in action forms', async () => {
    const schemaWithRefAsset: RJSFSchema = {
      type: 'object',
      $defs: {
        ActionAssetRef: {
          type: 'object',
          title: 'Image file',
          description: 'Upload the source image for processing.',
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
        image_file: withActionAssetWidget(
          {
            $ref: '#/$defs/ActionAssetRef',
          },
          'image-upload',
          ['image/*'],
        ),
      },
      required: ['image_file'],
    }

    mockUploadMutateAsync.mockResolvedValueOnce({
      _nomad_type: ACTION_ASSET_REF_TYPE,
      media_type: 'image/png',
      size: 14,
      filename: 'asset.png',
      sha256: 'sha',
    })
    mockApiPost.mockResolvedValue({
      _nomad_type: ACTION_ASSET_REF_TYPE,
      media_type: 'image/png',
      size: 14,
      filename: 'asset.png',
      sha256: 'sha',
    })

    render(<ActionForm schema={schemaWithRefAsset} actionId='test_action' />)
    expect(screen.getByText(/Image file \*/i)).toBeInTheDocument()
    expect(
      screen.getByText('Upload the source image for processing.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: /take photo/i}),
    ).toBeInTheDocument()
    const input = screen.getByLabelText('image_file file') as HTMLInputElement
    const file = new File(['img'], 'asset.png', {type: 'image/png'})
    fireEvent.change(input, {target: {files: [file]}})
    await waitFor(() => expect(mockUploadMutateAsync).toHaveBeenCalled())
    await userEvent.click(screen.getByRole('button', {name: /submit/i}))

    expect(mockMutate).toHaveBeenCalledWith(
      {
        actionId: 'test_action',
        payload: {
          data: {
            image_file: {
              _nomad_type: ACTION_ASSET_REF_TYPE,
              media_type: 'image/png',
              size: 14,
              filename: 'asset.png',
              sha256: 'sha',
            },
          },
        },
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      }),
    )
    expect(mockApiPost).not.toHaveBeenCalled()
  })

  it('does not render an anyOf selector for nullable ActionAssetRef fields', () => {
    const schemaWithNullableAsset: RJSFSchema = {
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
        audio_prompt: {
          anyOf: [
            {$ref: '#/$defs/ActionAssetRef'},
            {type: 'null'},
          ],
          default: null,
          title: 'Audio prompt',
          'x-nomad-widget': 'audio-upload',
        } as RJSFSchema,
      },
    }

    render(<ActionForm schema={schemaWithNullableAsset} actionId='test_action' />)

    expect(screen.getByLabelText('audio_prompt file')).toBeInTheDocument()
    expect(screen.getByText('Record audio')).toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(
      screen.queryByText(/Audio prompt option/i),
    ).not.toBeInTheDocument()
  })

  it('clones prefilled asset refs before submit', async () => {
    const schemaWithAsset: RJSFSchema = {
      type: 'object',
      properties: {
        image_file: withActionAssetWidget(
          {
            type: 'object',
            required: ['filename', 'media_type', 'size'],
            properties: {
              filename: {type: 'string'},
              media_type: {type: 'string'},
              size: {type: 'number'},
            },
          },
          'image-upload',
          ['image/*'],
        ),
      },
      required: ['image_file'],
    }
    mockApiPost.mockResolvedValue({
      _nomad_type: ACTION_ASSET_REF_TYPE,
      media_type: 'image/jpeg',
      size: 11,
      filename: 'prefilled.jpg',
      sha256: 'sha-prefilled',
    })

    render(
      <ActionForm
        schema={schemaWithAsset}
        actionId='test_action'
        sourceActionInstanceId='source-workflow-1'
        formData={{
          image_file: {
            _nomad_type: ACTION_ASSET_REF_TYPE,
            media_type: 'image/jpeg',
            size: 11,
            filename: 'prefilled.jpg',
          },
        }}
      />,
    )

    await userEvent.click(screen.getByRole('button', {name: /submit/i}))

    expect(mockApiPost).toHaveBeenCalledWith(
      'actions/assets/prefilled.jpg/clone',
      {
        purpose: 'action_start',
        action_id: 'test_action',
        source_action_instance_id: 'source-workflow-1',
      },
    )
    expect(mockMutate).toHaveBeenCalledWith(
      {
        actionId: 'test_action',
        payload: {
          data: {
            image_file: {
              _nomad_type: ACTION_ASSET_REF_TYPE,
              media_type: 'image/jpeg',
              size: 11,
              filename: 'prefilled.jpg',
              sha256: 'sha-prefilled',
            },
          },
        },
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      }),
    )
  })
})
