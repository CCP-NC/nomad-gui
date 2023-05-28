import {Typography} from '@mui/material'
import {useRouteError} from '../hooks/useRoute'

export default function ErrorMessage() {
  const error = useRouteError()
  switch (error.name) {
    case 'RouteError':
      return <Typography color='error'>Ops, this does not exist!</Typography>
    default:
      return <Typography color='error'>{error.message}</Typography>
  }
}
