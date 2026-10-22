import {Popper, Portal, useTheme} from '@mui/material'
import {useEffect, useLayoutEffect, useState} from 'react'

import TourStepCard from './TourStepCard'
import {
  CARD_OFFSET,
  type Rect,
  SPOTLIGHT_PADDING,
  VIEWPORT_MARGIN,
  computeCardLayout,
  getTourCardMaxWidth,
} from './cardLayout'
import type {TourStep} from './types'

const SPOTLIGHT_RADIUS = 8

type TourOverlayProps = {
  step: TourStep
  target: HTMLElement | null
}

function readRect(el: HTMLElement): Rect {
  const r = el.getBoundingClientRect()
  return {top: r.top, left: r.left, width: r.width, height: r.height}
}

export default function TourOverlay({step, target}: TourOverlayProps) {
  if (target == null) return <TourCenteredOverlay />
  return <TourSpotlightOverlay step={step} target={target} />
}

/**
 * Full-screen dim layer that also absorbs clicks. Rendered on its own
 * while the next step's target is being resolved, so the screen stays
 * dimmed between steps instead of flashing undimmed.
 */
export function TourBackdrop() {
  const theme = useTheme()
  const dimOpacity = theme.palette.mode === 'dark' ? 0.7 : 0.55
  return (
    <div
      data-testid='tour-click-blocker'
      aria-hidden='true'
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: theme.zIndex.modal,
        pointerEvents: 'auto',
        background: `rgba(0, 0, 0, ${dimOpacity})`,
      }}
    />
  )
}

function TourCenteredOverlay() {
  const theme = useTheme()
  return (
    <Portal>
      <TourBackdrop />
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: theme.zIndex.modal + 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          padding: VIEWPORT_MARGIN,
        }}
      >
        <TourStepCard maxHeight='100%' />
      </div>
    </Portal>
  )
}

type TourSpotlightOverlayProps = {
  step: TourStep
  target: HTMLElement
}

function TourSpotlightOverlay({step, target}: TourSpotlightOverlayProps) {
  const theme = useTheme()
  const [rect, setRect] = useState<Rect>(() => readRect(target))
  const [viewport, setViewport] = useState({
    width: typeof window === 'undefined' ? 0 : window.innerWidth,
    height: typeof window === 'undefined' ? 0 : window.innerHeight,
  })

  useLayoutEffect(() => {
    setRect(readRect(target))
  }, [target])

  useEffect(() => {
    // Coalesce updates into a single frame to avoid thrashing when many
    // observers fire on the same layout change.
    let rafId: number | null = null
    const update = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(() => {
        rafId = null
        setRect(readRect(target))
        setViewport({width: window.innerWidth, height: window.innerHeight})
      })
    }
    update()

    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null
    ro?.observe(target)
    // Also watch document body, which catches layout-shifting siblings
    // (e.g. async data loads above the target).
    if (document.body && ro) ro.observe(document.body)

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
      ro?.disconnect()
    }
  }, [target])

  // Scroll the target into view if it is outside the viewport.
  useEffect(() => {
    const r = target.getBoundingClientRect()
    const outOfView =
      r.bottom < 0 ||
      r.top > window.innerHeight ||
      r.right < 0 ||
      r.left > window.innerWidth
    if (outOfView) {
      target.scrollIntoView({block: 'center', behavior: 'smooth'})
    }
  }, [target])

  const holeX = rect.left - SPOTLIGHT_PADDING
  const holeY = rect.top - SPOTLIGHT_PADDING
  const holeW = rect.width + SPOTLIGHT_PADDING * 2
  const holeH = rect.height + SPOTLIGHT_PADDING * 2

  const dimOpacity = theme.palette.mode === 'dark' ? 0.7 : 0.55

  const layout = computeCardLayout({
    rect,
    viewport,
    cardWidth: getTourCardMaxWidth(step, theme),
    placement: step.placement,
  })

  return (
    <Portal>
      {/* Click absorber: blocks all interaction with elements behind the
          tour. The popper (tour card) is rendered later at a higher
          zIndex, so its buttons remain clickable. */}
      <div
        data-testid='tour-click-blocker'
        aria-hidden='true'
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: theme.zIndex.modal,
          pointerEvents: 'auto',
          background: 'transparent',
        }}
      />
      <svg
        data-testid='tour-spotlight'
        aria-hidden='true'
        width={viewport.width}
        height={viewport.height}
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: theme.zIndex.modal + 1,
        }}
      >
        <defs>
          <mask id='tour-spotlight-mask'>
            <rect
              x={0}
              y={0}
              width={viewport.width}
              height={viewport.height}
              fill='white'
            />
            <rect
              x={holeX}
              y={holeY}
              width={holeW}
              height={holeH}
              rx={SPOTLIGHT_RADIUS}
              ry={SPOTLIGHT_RADIUS}
              fill='black'
            />
          </mask>
        </defs>
        <rect
          x={0}
          y={0}
          width={viewport.width}
          height={viewport.height}
          fill={`rgba(0, 0, 0, ${dimOpacity})`}
          mask='url(#tour-spotlight-mask)'
        />
        <rect
          x={holeX}
          y={holeY}
          width={holeW}
          height={holeH}
          rx={SPOTLIGHT_RADIUS}
          ry={SPOTLIGHT_RADIUS}
          fill='none'
        />
      </svg>
      <Popper
        open
        anchorEl={target}
        placement={layout.placement}
        modifiers={[
          {name: 'offset', options: {offset: [0, CARD_OFFSET]}},
          // Clamp on both axes, even if the card then covers the target:
          // its buttons must stay reachable.
          {
            name: 'preventOverflow',
            options: {padding: VIEWPORT_MARGIN, altAxis: true, tether: false},
          },
          {
            name: 'flip',
            enabled: !layout.compact,
            options: {padding: VIEWPORT_MARGIN},
          },
        ]}
        sx={{
          zIndex: theme.zIndex.modal + 2,
        }}
      >
        <TourStepCard maxHeight={layout.maxHeight} />
      </Popper>
    </Portal>
  )
}
