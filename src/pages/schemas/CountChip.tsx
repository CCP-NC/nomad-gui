import {Chip} from '@mui/material'

export default function CountChip({label}: {label: string}) {
  return <Chip label={label} size='small' variant='outlined' />
}
