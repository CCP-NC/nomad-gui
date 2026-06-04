import {Alert, Stack, Typography} from '@mui/material'
import {FieldProps} from '@rjsf/utils'
import {ChangeEvent, useEffect, useRef, useState} from 'react'

import {
  ActionAssetUploadParams,
  useActionAssetUpload,
} from '../../../api/mutations'
import config from '../../../config'
import {ActionAssetRef, isActionAssetRef} from '../../../hooks/useActions'
import {ActionAssetFormContext} from '../actionFormContext'
import {toFieldPathKey} from '../fieldPathKey'
import ActionAssetUploadActions from './actionAssetUpload/ActionAssetUploadActions'
import ActionAssetUploadHeader from './actionAssetUpload/ActionAssetUploadHeader'
import ActionAssetUploadSummary from './actionAssetUpload/ActionAssetUploadSummary'
import {
  ActionAssetWidgetUiOptions,
  firstNonEmptyString,
  formatBytes,
  getAcceptList,
  humanizeFieldName,
  isImageUploadField,
} from './actionAssetUpload/actionAssetUploadUtils'
import useAudioRecordingUpload from './useAudioRecordingUpload'

const MAX_UPLOAD_SIZE_BYTES =
  config.actions?.action_assets?.max_file_size_bytes || 100 * 1024 * 1024

export default function ActionAssetUploadWidget(props: FieldProps) {
  const {
    name,
    fieldPathId,
    formData,
    schema,
    uiSchema,
    required,
    disabled,
    readonly,
    onChange,
  } = props
  const uiOptions = uiSchema?.['ui:options'] as
    | ActionAssetWidgetUiOptions
    | undefined
  const marker =
    typeof uiOptions?.marker === 'string' ? uiOptions.marker : undefined
  const isAudioUpload = marker === 'audio-upload'
  const fieldPathKey = toFieldPathKey(fieldPathId.path)

  // RJSF passes formContext both as a direct prop and via registry.formContext.
  // The fallback is necessary because sometimes one is undefined depending on the widget depth/context.
  const mergedContext =
    ((props.formContext ||
      props.registry.formContext) as ActionAssetFormContext) || {}
  const {actionAssetScope, actionAssetUploadQueue} = mergedContext

  const uploadMutation = useActionAssetUpload()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const cameraInputRef = useRef<HTMLInputElement | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const accept = getAcceptList(uiOptions)
  const assetRef = isActionAssetRef(formData) ? formData : null
  const isImageUpload = isImageUploadField(marker, accept)
  const resolvedSchema = props.registry.schemaUtils.retrieveSchema(
    schema,
    formData,
  )
  const uiDescription = uiSchema?.['ui:description']
  const fieldLabel =
    firstNonEmptyString(schema.title, resolvedSchema.title) ||
    humanizeFieldName(name)
  const description = firstNonEmptyString(
    uiDescription,
    schema.description,
    resolvedSchema.description,
  )
  const isControlDisabled =
    readonly || disabled || uploadMutation.isPending || !actionAssetScope

  const fileInputId = `asset-${fieldPathKey || name}`

  const openPicker = () => {
    inputRef.current?.click()
  }

  const openCameraCapture = () => {
    cameraInputRef.current?.click()
  }

  const uploadFile = async (file: File) => {
    if (!actionAssetScope) return

    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      setUploadError(
        `File is too large (max ${formatBytes(MAX_UPLOAD_SIZE_BYTES)})`,
      )
      return
    }

    setUploadError(null)
    actionAssetUploadQueue?.startUpload()

    try {
      const payload: ActionAssetUploadParams = {
        file,
        purpose: actionAssetScope.purpose,
        actionId: actionAssetScope.actionId,
        actionInstanceId: actionAssetScope.actionInstanceId,
        signalFnName: actionAssetScope.signalFnName,
      }
      const uploaded: ActionAssetRef = await uploadMutation.mutateAsync(payload)
      actionAssetUploadQueue?.setAssetRef(fieldPathKey, uploaded)
      onChange(uploaded, fieldPathId.path)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed'
      setUploadError(message)
    } finally {
      actionAssetUploadQueue?.finishUpload()
    }
  }

  const onFileInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    await uploadFile(file)
    event.target.value = ''
  }

  const clearAsset = () => {
    actionAssetUploadQueue?.clearAssetRef(fieldPathKey)
    onChange(undefined, fieldPathId.path)
    setUploadError(null)
  }

  const {
    isRecording,
    mediaStream,
    supportsAudioRecording,
    startRecording,
    stopRecording,
    cancelRecording,
  } = useAudioRecordingUpload({
      enabled: Boolean(actionAssetScope),
      onRecordingReady: (recordedFile) => {
        void uploadFile(recordedFile)
      },
      onError: (message) => setUploadError(message),
    })

  // Recording elapsed-time counter
  const [recordingElapsedSeconds, setRecordingElapsedSeconds] = useState(0)
  const recordingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  )

  useEffect(() => {
    if (isRecording) {
      setRecordingElapsedSeconds(0)
      recordingIntervalRef.current = setInterval(() => {
        setRecordingElapsedSeconds((prev) => prev + 1)
      }, 1000)
    } else {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current)
        recordingIntervalRef.current = null
      }
      setRecordingElapsedSeconds(0)
    }
    return () => {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current)
      }
    }
  }, [isRecording])

  return (
    <Stack
      spacing={1.5}
      sx={{
        border: 1,
        borderColor: uploadError ? 'error.main' : 'divider',
        borderRadius: 2,
        p: 2,
        bgcolor: 'background.paper',
      }}
    >
      <ActionAssetUploadHeader
        inputId={fileInputId}
        label={fieldLabel}
        required={Boolean(required)}
        description={description}
      />

      <input
        ref={inputRef}
        id={fileInputId}
        type='file'
        hidden
        accept={accept}
        onChange={onFileInputChange}
        aria-label={`${name} file`}
        disabled={isControlDisabled}
      />
      {isImageUpload && (
        <input
          ref={cameraInputRef}
          id={`asset-camera-${name}`}
          type='file'
          hidden
          accept='image/*'
          capture={uiOptions?.capture === 'user' ? 'user' : 'environment'}
          onChange={onFileInputChange}
          aria-label={`${name} camera`}
          disabled={isControlDisabled}
        />
      )}

      {assetRef ? (
        <ActionAssetUploadSummary
          assetRef={assetRef}
          disabled={isControlDisabled}
          onClear={clearAsset}
        />
      ) : (
        <ActionAssetUploadActions
          hasAsset={false}
          isImageUpload={isImageUpload}
          isAudioUpload={isAudioUpload}
          isRecording={isRecording}
          mediaStream={mediaStream}
          recordingElapsedSeconds={recordingElapsedSeconds}
          supportsAudioRecording={supportsAudioRecording}
          isControlDisabled={isControlDisabled}
          isUploading={uploadMutation.isPending}
          onOpenFilePicker={openPicker}
          onOpenCameraCapture={openCameraCapture}
          onStartRecording={() => void startRecording()}
          onConfirmRecording={stopRecording}
          onCancelRecording={cancelRecording}
          onClearAsset={clearAsset}
        />
      )}
      {isAudioUpload && !supportsAudioRecording && (
        <Typography variant='caption' color='text.secondary'>
          Browser microphone recording is unavailable. Upload an audio file
          instead.
        </Typography>
      )}


      {uploadError && <Alert severity='error'>{uploadError}</Alert>}
    </Stack>
  )
}
