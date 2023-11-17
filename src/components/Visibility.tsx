import {Chip} from '@mui/material'

interface VisbililtyProps {
  status: 'only you' | 'shared' | 'everyone'
}

export default function Visibility({status}: VisbililtyProps) {
  return <Chip size='small' label={status} />
}
