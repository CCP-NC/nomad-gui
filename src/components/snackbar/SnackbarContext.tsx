import {Alert} from '@mui/material'
import {ComponentProps, createContext} from 'react'

// Get props of Alert component
export type SnackbarVariant = ComponentProps<typeof Alert>['severity']

export type ShowMessageOptions = {
  variant?: SnackbarVariant
  duration?: number
}

export type SnackbarItem = {
  id: string
  message: string
  variant: SnackbarVariant
  duration: number
}

export type ShowSnackbarFunc = (
  message: string,
  options?: ShowMessageOptions,
) => string

export type DismissSnackbarFunc = (id: string) => void

type ContextType = {
  showSnackbar: ShowSnackbarFunc
  dismissSnackbar: DismissSnackbarFunc
  snackbars: SnackbarItem[]
}
const SnackbarContext = createContext<ContextType | null>(null)
export default SnackbarContext
