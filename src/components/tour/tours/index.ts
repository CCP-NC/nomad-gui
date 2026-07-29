import type {TourDefinition} from '../types'
import {appsTour} from './appsTour'
import {homeTour} from './homeTour'

export const tourRegistry: Record<string, TourDefinition> = {
  [homeTour.id]: homeTour,
  [appsTour.id]: appsTour,
}
