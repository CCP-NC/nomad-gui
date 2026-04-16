import {Button, ButtonProps} from '@mui/material'
import React from 'react'

interface LoadingButtonProps extends ButtonProps {
  loading?: boolean
  children?: React.ReactNode
}

/**
 * Button that has a loading status and cannot be used while loading.
 */
export default function LoadingButton({
  loading,
  children,
  ...buttonProps
}: LoadingButtonProps) {
  const disabled = buttonProps.disabled || loading
  return (
    <Button {...buttonProps} disabled={disabled}>
      {children}
    </Button>
  )
}
