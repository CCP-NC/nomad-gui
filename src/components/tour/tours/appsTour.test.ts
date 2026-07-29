import {describe, expect, it} from 'vitest'

import {appsTour} from './appsTour'
import {tourRegistry} from './index'

describe('appsTour', () => {
  it('is registered under its id', () => {
    expect(tourRegistry[appsTour.id]).toBe(appsTour)
    expect(appsTour.id).toBe('apps')
  })

  it('opens with a centered welcome step followed by anchored steps', () => {
    // No targetId on step 0 → TourStepCard renders it as the centered
    // start/skip welcome dialog.
    expect(appsTour.steps[0].targetId).toBeUndefined()
    expect(appsTour.steps.length).toBeGreaterThan(1)
    expect(appsTour.steps.slice(1).every((s) => !!s.targetId)).toBe(true)
  })

  it('covers the main search page areas and each widget button in order', () => {
    expect(appsTour.steps.slice(1).map((s) => s.targetId)).toEqual([
      'search-menu',
      'search-bar',
      'search-widgets',
      'widget-terms',
      'widget-histogram',
      'widget-scatter-plot',
      'widget-box-plot',
      'widget-periodic-table',
      'search-results',
    ])
  })
})
