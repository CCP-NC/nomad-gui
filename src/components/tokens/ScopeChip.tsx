import {Typography} from '@mui/material'

/**
 * Renders a scope value as inline table text.
 */
export default function ScopeChip({scope}: {scope: string}) {
  return (
    <Typography component='span' color='text.primary' variant='body2'>
      {scope}
    </Typography>
  )
}
