import {useEffect, useRef, useState} from 'react'

type UseAudioRecordingUploadOptions = {
  enabled: boolean
  onRecordingReady: (recordedFile: File) => void
  onError: (message: string) => void
}

type UseAudioRecordingUploadResult = {
  isRecording: boolean
  mediaStream: MediaStream | null
  supportsAudioRecording: boolean
  startRecording: () => Promise<void>
  stopRecording: () => void
  cancelRecording: () => void
}

export default function useAudioRecordingUpload({
  enabled,
  onRecordingReady,
  onError,
}: UseAudioRecordingUploadOptions): UseAudioRecordingUploadResult {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const cancelledRef = useRef(false)
  const [isRecording, setIsRecording] = useState(false)
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null)

  const supportsAudioRecording =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'

  const stopStreamTracks = () => {
    mediaStreamRef.current?.getTracks().forEach((track) => track.stop())
    mediaStreamRef.current = null
    setMediaStream(null)
  }

  const stopRecording = () => {
    if (
      !mediaRecorderRef.current ||
      mediaRecorderRef.current.state === 'inactive'
    ) {
      return
    }
    cancelledRef.current = false
    mediaRecorderRef.current.stop()
  }

  const cancelRecording = () => {
    if (
      !mediaRecorderRef.current ||
      mediaRecorderRef.current.state === 'inactive'
    ) {
      return
    }
    cancelledRef.current = true
    mediaRecorderRef.current.stop()
    stopStreamTracks()
    setIsRecording(false)
  }

  const startRecording = async () => {
    if (!enabled || !supportsAudioRecording) {
      onError('Audio recording is not supported in this browser.')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio: true})
      mediaStreamRef.current = stream
      setMediaStream(stream)

      const preferredMimeType = MediaRecorder.isTypeSupported(
        'audio/webm;codecs=opus',
      )
        ? 'audio/webm;codecs=opus'
        : 'audio/webm'
      const recorder = new MediaRecorder(stream, {mimeType: preferredMimeType})
      chunksRef.current = []
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      recorder.onstop = () => {
        if (cancelledRef.current) {
          cancelledRef.current = false
          return
        }
        const mimeType = recorder.mimeType || 'audio/webm'
        const extension = mimeType.includes('ogg') ? 'ogg' : 'webm'
        const blob = new Blob(chunksRef.current, {type: mimeType})
        const recordedFile = new File(
          [blob],
          `recording-${Date.now().toString()}.${extension}`,
          {
            type: mimeType,
          },
        )
        onRecordingReady(recordedFile)
        stopStreamTracks()
        setIsRecording(false)
      }

      recorder.start()
      setIsRecording(true)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to access microphone.'
      onError(message)
      stopStreamTracks()
      setIsRecording(false)
    }
  }

  useEffect(() => {
    return () => {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        mediaRecorderRef.current.stop()
      }
      stopStreamTracks()
    }
  }, [])

  return {
    isRecording,
    mediaStream,
    supportsAudioRecording,
    startRecording,
    stopRecording,
    cancelRecording,
  }
}
