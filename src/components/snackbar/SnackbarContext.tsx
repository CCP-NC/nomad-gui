import {Alert} from '@mui/material'
import {ComponentProps, createContext, ReactNode} from 'react'

// Get props of Alert component
export type SnackbarVariant = ComponentProps<typeof Alert>['severity']

export type ShowMessageOptions = {
  variant?: SnackbarVariant
  duration?: number
}

export type SnackbarItem = {
  id: string
  message: ReactNode
  variant: SnackbarVariant
  duration: number
}

export type ShowSnackbarFunc = (
  message: ReactNode,
  options?: ShowMessageOptions,
) => string

export type DismissSnackbarFunc = (id: string) => void

type ContextType = {
  showSnackbar: ShowSnackbarFunc
  dismissSnackbar: DismissSnackbarFunc
  snackbars: SnackbarItem[]
  /**
   * Displays an error message in a snackbar.
   * If the error is an instance of Error, its message is used.
   * If it's a string, the string itself is used.
   * Otherwise, a generic unknown error message is shown.
   * @example
   * try {
   *   // some code that may throw
   * } catch (error) {
   *   showError(error)
   * }
   */
  showError: (error: unknown) => string
}
const SnackbarContext = createContext<ContextType | null>(null)
export default SnackbarContext
