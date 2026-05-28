import type {TourDefinition} from '../types'
import {homeTour} from './homeTour'

export const tourRegistry: Record<string, TourDefinition> = {
  [homeTour.id]: homeTour,
}
