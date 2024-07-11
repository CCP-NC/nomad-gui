import {Card} from '@mui/material'
import {PropsWithChildren} from 'react'
import {ErrorBoundary as ReactErrorBoundary} from 'react-error-boundary'

export default function ErrorBoundary({children}: PropsWithChildren) {
  return (
    <ReactErrorBoundary
      fallbackRender={({error, resetErrorBoundary}) => (
        <Card
          onClick={() => resetErrorBoundary()}
          sx={{borderColor: (theme) => theme.palette.error.main, padding: 1}}
        >
          {error.message}
        </Card>
      )}
    >
      {children}
    </ReactErrorBoundary>
  )
}
