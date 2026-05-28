import {useContext} from 'react'

import {TourContext, TourContextValue} from './TourContext'

/**
 * Access the tour engine. Throws if used outside of `<TourProvider>`.
 */
export function useTour(): TourContextValue {
  const ctx = useContext(TourContext)
  if (!ctx) throw new Error('useTour must be used within a TourProvider')
  return ctx
}
