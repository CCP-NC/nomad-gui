import {alpha, useTheme} from '@mui/material/styles'
import {useEffect, useRef} from 'react'

type AudioWaveformProps = {
  stream: MediaStream | null
}

export default function AudioWaveform({stream}: AudioWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const theme = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const waveColor = theme.palette.text.primary || '#222222'
    const idleColor = alpha(theme.palette.text.primary || '#222222', 0.78)
    const barWidth = 3
    const barGap = 7
    const paddingX = 2
    const dotRadius = 1.5
    const minBarHeight = 4
    const sampleIntervalMs = 85
    const noiseFloor = 0.015
    const voiceCeiling = 0.18
    let cssWidth = 240
    let cssHeight = 36
    let totalBars = 1
    let history = new Float32Array(totalBars)
    let smoothedAmplitude = 0
    let lastSampleTime = 0

    const drawRoundedRect = (
      x: number,
      y: number,
      width: number,
      height: number,
      radius: number,
    ) => {
      ctx.beginPath()
      if (ctx.roundRect) {
        ctx.roundRect(x, y, width, height, radius)
      } else {
        ctx.rect(x, y, width, height)
      }
      ctx.fill()
    }

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect()
      const nextCssWidth = Math.max(1, Math.floor(rect.width || 240))
      const nextCssHeight = Math.max(1, Math.floor(rect.height || 36))
      const dpr = Math.max(1, window.devicePixelRatio || 1)
      cssWidth = nextCssWidth
      cssHeight = nextCssHeight
      canvas.width = Math.floor(nextCssWidth * dpr)
      canvas.height = Math.floor(nextCssHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const nextTotalBars = Math.max(
        1,
        Math.floor((cssWidth - paddingX * 2 + barGap) / (barWidth + barGap)),
      )
      if (nextTotalBars !== totalBars) {
        const nextHistory = new Float32Array(nextTotalBars)
        const copyLength = Math.min(totalBars, nextTotalBars)
        nextHistory.set(
          history.subarray(totalBars - copyLength),
          nextTotalBars - copyLength,
        )
        history = nextHistory
        totalBars = nextTotalBars
      }
    }

    const drawWave = () => {
      ctx.clearRect(0, 0, cssWidth, cssHeight)
      const centerY = cssHeight / 2
      const maxBarHeight = Math.max(minBarHeight, cssHeight - 8)

      for (let i = 0; i < totalBars; i++) {
        const amplitude = history[i]
        const x = paddingX + i * (barWidth + barGap)

        if (amplitude < 0.04) {
          ctx.fillStyle = idleColor
          ctx.beginPath()
          ctx.arc(x + barWidth / 2, centerY, dotRadius, 0, Math.PI * 2)
          ctx.fill()
        } else {
          const barHeight =
            minBarHeight + amplitude * (maxBarHeight - minBarHeight)
          ctx.fillStyle = waveColor
          drawRoundedRect(
            x,
            centerY - barHeight / 2,
            barWidth,
            barHeight,
            barWidth / 2,
          )
        }
      }
    }

    resizeCanvas()
    drawWave()

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            resizeCanvas()
            drawWave()
          })
        : null

    if (resizeObserver) {
      resizeObserver.observe(canvas)
    } else {
      window.addEventListener('resize', resizeCanvas)
    }

    if (!stream) {
      return () => {
        resizeObserver?.disconnect()
        window.removeEventListener('resize', resizeCanvas)
      }
    }

    let audioContext: AudioContext | null = null
    let source: MediaStreamAudioSourceNode | null = null
    let analyser: AnalyserNode | null = null
    let silentSink: GainNode | null = null
    let animationId: number | null = null

    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as Window & {webkitAudioContext?: typeof AudioContext})
          .webkitAudioContext
      if (!AudioContextClass) {
        return () => {
          resizeObserver?.disconnect()
          window.removeEventListener('resize', resizeCanvas)
        }
      }

      audioContext = new AudioContextClass()
      if (audioContext.state === 'suspended') {
        void audioContext.resume()
      }

      analyser = audioContext.createAnalyser()
      analyser.fftSize = 1024

      const bufferLength = analyser.fftSize
      const dataArray = new Uint8Array(bufferLength)

      source = audioContext.createMediaStreamSource(stream)
      silentSink = audioContext.createGain()
      silentSink.gain.value = 0

      source.connect(analyser)
      analyser.connect(silentSink)
      silentSink.connect(audioContext.destination)

      const readAmplitude = () => {
        analyser?.getByteTimeDomainData(dataArray)
        let sumSquares = 0

        for (let i = 0; i < bufferLength; i++) {
          const value = (dataArray[i] - 128) / 128
          sumSquares += value * value
        }

        const rms = Math.sqrt(sumSquares / bufferLength)
        const gated = Math.max(0, rms - noiseFloor)
        const normalized = Math.min(1, gated / (voiceCeiling - noiseFloor))
        return Math.pow(normalized, 0.7)
      }

      const appendAmplitude = (amplitude: number) => {
        history.copyWithin(0, 1)
        history[totalBars - 1] = amplitude
      }

      const draw = (timestamp: number) => {
        if (!canvas || !ctx || !analyser) return
        animationId = requestAnimationFrame(draw)

        if (audioContext && audioContext.state === 'suspended') {
          void audioContext.resume()
        }

        const amplitude = readAmplitude()
        if (amplitude > smoothedAmplitude) {
          smoothedAmplitude = smoothedAmplitude * 0.35 + amplitude * 0.65
        } else {
          smoothedAmplitude = smoothedAmplitude * 0.82 + amplitude * 0.18
        }

        if (timestamp - lastSampleTime > sampleIntervalMs) {
          appendAmplitude(smoothedAmplitude)
          lastSampleTime = timestamp
        }

        drawWave()
      }

      animationId = requestAnimationFrame(draw)
    } catch {
      drawWave()
    }

    return () => {
      resizeObserver?.disconnect()
      window.removeEventListener('resize', resizeCanvas)
      if (animationId !== null) {
        cancelAnimationFrame(animationId)
      }
      if (source) {
        source.disconnect()
      }
      if (analyser) {
        analyser.disconnect()
      }
      if (silentSink) {
        silentSink.disconnect()
      }
      if (audioContext && audioContext.state !== 'closed') {
        void audioContext.close()
      }
    }
  }, [stream, theme.palette.text.primary])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden='true'
      style={{
        display: 'block',
        flex: '1 1 280px',
        width: '100%',
        minWidth: '160px',
        height: '36px',
      }}
    />
  )
}
