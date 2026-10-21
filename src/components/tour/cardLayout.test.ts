import {describe, expect, it} from 'vitest'

import {
  CARD_OFFSET,
  SPOTLIGHT_PADDING,
  VIEWPORT_MARGIN,
  computeCardLayout,
} from './cardLayout'

const gap = SPOTLIGHT_PADDING + CARD_OFFSET + VIEWPORT_MARGIN
const phone = {width: 320, height: 568}
const desktop = {width: 1920, height: 1080}

describe('computeCardLayout', () => {
  it('keeps the requested placement when the card fits beside the target', () => {
    const layout = computeCardLayout({
      rect: {top: 50, left: 0, width: 240, height: 60},
      viewport: desktop,
      cardWidth: 444,
      placement: 'right-start',
    })
    expect(layout).toEqual({
      placement: 'right-start',
      maxHeight: desktop.height - 2 * VIEWPORT_MARGIN,
      compact: false,
    })
  })

  it('places the card below a target near the top of a narrow viewport', () => {
    const rect = {top: 50, left: 0, width: 240, height: 60}
    const layout = computeCardLayout({rect, viewport: phone, cardWidth: 444})
    expect(layout).toEqual({
      placement: 'bottom',
      maxHeight: phone.height - (rect.top + rect.height) - gap,
      compact: true,
    })
  })

  it('places the card above a target near the bottom of a narrow viewport', () => {
    const rect = {top: 460, left: 0, width: 240, height: 60}
    const layout = computeCardLayout({rect, viewport: phone, cardWidth: 444})
    expect(layout).toEqual({
      placement: 'top',
      maxHeight: rect.top - gap,
      compact: true,
    })
  })

  it('falls back to the full viewport height when the target leaves no room', () => {
    const layout = computeCardLayout({
      rect: {top: 100, left: 0, width: 320, height: 300},
      viewport: phone,
      cardWidth: 444,
      placement: 'bottom-start',
    })
    expect(layout).toEqual({
      placement: 'bottom-start',
      maxHeight: phone.height - 2 * VIEWPORT_MARGIN,
      compact: false,
    })
  })
})
