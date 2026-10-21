import type {PopperPlacementType, Theme} from '@mui/material'

import type {TourStep} from './types'

/** Padding between the target and the edge of the spotlight hole. */
export const SPOTLIGHT_PADDING = 8
/** Gap between the target and the card. */
export const CARD_OFFSET = 16
/** Minimum distance between the card and the viewport edges. */
export const VIEWPORT_MARGIN = 16
/**
 * Below this height the card is too cramped to sit next to the target,
 * and it is allowed to cover the target instead.
 */
export const MIN_CARD_HEIGHT = 200

export type Rect = {top: number; left: number; width: number; height: number}
export type Viewport = {width: number; height: number}

export type CardLayout = {
  placement: PopperPlacementType
  maxHeight: number
  /** True when the placement was forced to top/bottom to fit the card. */
  compact: boolean
}

/**
 * Upper bound of the card width in pixels: mirrors the CSS
 * `min(<maxWidth>px, 90vw)` cap used by `TourStepCard`.
 */
export function getTourCardMaxWidth(step: TourStep, theme: Theme): number {
  const maxWidth = step.maxWidth ?? 'xs'
  // The breakpoint for xs is 0, so fall back to the 444 pixels that the
  // MUI Dialog component uses.
  return maxWidth ? Math.max(theme.breakpoints.values[maxWidth], 444) : Infinity
}

/**
 * Picks a placement and maximum height for the card so that it always
 * fits in the viewport. If there is room on the side of the target, the
 * requested placement is kept. Otherwise the card goes above or below the
 * target, whichever has more room, and its content scrolls. If even that
 * is too cramped, the card gets the full viewport height and may cover
 * the target.
 */
export function computeCardLayout({
  rect,
  viewport,
  cardWidth,
  placement = 'auto',
}: {
  rect: Rect
  viewport: Viewport
  cardWidth: number
  placement?: PopperPlacementType
}): CardLayout {
  const gap = CARD_OFFSET + VIEWPORT_MARGIN
  const holeTop = rect.top - SPOTLIGHT_PADDING
  const holeLeft = rect.left - SPOTLIGHT_PADDING
  const holeBottom = rect.top + rect.height + SPOTLIGHT_PADDING
  const holeRight = rect.left + rect.width + SPOTLIGHT_PADDING
  const spaceAbove = holeTop - gap
  const spaceBelow = viewport.height - holeBottom - gap
  const spaceLeft = holeLeft - gap
  const spaceRight = viewport.width - holeRight - gap
  const fullHeight = viewport.height - 2 * VIEWPORT_MARGIN
  const width = Math.min(cardWidth, viewport.width * 0.9)

  if (spaceLeft >= width || spaceRight >= width) {
    return {placement, maxHeight: fullHeight, compact: false}
  }

  const below = spaceBelow >= spaceAbove
  const space = below ? spaceBelow : spaceAbove
  if (space < MIN_CARD_HEIGHT) {
    return {placement, maxHeight: fullHeight, compact: false}
  }
  return {
    placement: below ? 'bottom' : 'top',
    maxHeight: Math.min(space, fullHeight),
    compact: true,
  }
}
