import {createContext} from 'react'

import type {TourStatus, TourStep} from './types'

export type TourContextValue = {
  status: TourStatus
  activeTourId: string | null
  stepIndex: number
  totalSteps: number
  currentStep: TourStep | null
  currentTarget: HTMLElement | null
  start: (tourId: string) => void
  next: () => void
  prev: () => void
  goTo: (index: number) => void
  skip: () => void
  finish: () => void
  /** Returns true if the tour has been completed or skipped at its current version. */
  hasSeen: (tourId: string) => boolean
  /** Mark a tour as seen (true) or clear its seen state (false). */
  setHasSeen: (tourId: string, seen: boolean) => void
  /**
   * Returns true if the tour finished or was skipped during this session,
   * regardless of whether the seen state was persisted.
   */
  hasRun: (tourId: string) => boolean
}

export const TourContext = createContext<TourContextValue | null>(null)
