import {Typography} from '@mui/material'
import {useRouteError} from '../hooks/useRoute'

export default function ErrorMessage() {
  const {error} = useRouteError()
  return <Typography color='error'>{error.message}</Typography>
}
